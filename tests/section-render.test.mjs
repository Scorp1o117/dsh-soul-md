import assert from "node:assert/strict";
import fs, { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Context } from "@deepseek-ai/cordis";
import { createScope } from "@deepseek-ai/dsh-scope";
import { agentEvents, assembleContextFor, installModelSelection } from "@deepseek-ai/dsh-agent";
import * as agentRuntime from "@deepseek-ai/dsh-agent";

const promptModule = await import(process.env.DSH_PROMPT_TEST_MODULE || "@deepseek-ai/dsh-system-prompt");
const { SystemPrompt, renderContextSections, renderContextSnapshot, renderPrompt } = promptModule;

/** DSH 0.3 system-prompt injects sessionProjections; these assembly tests pass no Session. */
function makeRealPromptContext() {
  const realCtx = new Context();
  if (Array.isArray(SystemPrompt.inject) && SystemPrompt.inject.includes("sessionProjections")
    && !realCtx.get("sessionProjections")) {
    realCtx.provide("sessionProjections", {
      register: () => Promise.resolve({
        dispose: async () => {},
        stateOf: () => ({ sections: [], complete: false, needsRebuild: false }),
        readerFor: () => () => ({ sections: [], complete: false, needsRebuild: false }),
      }),
    });
  }
  return realCtx;
}

const CARD_BODY = "persona card body";
const CORE_BODY = "# core\n\nresident memory body.";

/**
 * Minimal host stand-in. Captures the prompt sections and agent tools the plugin
 * registers, and keeps every effect disposer so the test can tear the plugin
 * down without leaving a watcher or retry timer behind.
 */
function makeHost(config, { noRuntimeContext = false, realPrompt, realCtx } = {}) {
  const sections = new Map();
  const contexts = new Map();
  const variables = new Map();
  const agents = new Map();
  const sessions = new Map();
  const tools = new Map();
  const disposers = [];
  const listeners = new Map();
  const track = (result) => {
    if (typeof result === "function") disposers.push(result);
    return () => {};
  };
  const scope = {
    get: () => config,
    watch: () => {},
  };
  const settings = {
    register: () => scope,
    update: async () => {},
  };
  const sctx = { settings, effect: (fn) => track(fn()) };
  const ctx = {
    systemPrompt: realPrompt ?? {
      section(spec) {
        sections.set(spec.name, spec);
        return () => sections.delete(spec.name);
      },
      ...(!noRuntimeContext ? {
        context(spec) {
          contexts.set(spec.name, spec);
          return () => contexts.delete(spec.name);
        },
        variable(name, provider) {
          variables.set(name, provider);
          return () => variables.delete(name);
        },
      } : {}),
    },
    effect: (fn) => track(fn()),
    on: (name, listener) => {
      listeners.set(name, listener);
      const dispose = name === "system-prompt/assemble" && realCtx ? realCtx.on(name, listener) : () => {};
      if (realCtx && name === "system-prompt/assemble") disposers.push(dispose);
      return () => { listeners.delete(name); dispose(); };
    },
    inject: (_deps, cb) => {
      // A real host hands the settings scope over asynchronously; keeping that
      // timing also lets apply finish defining its closures before onChange runs.
      Promise.resolve().then(() => cb(sctx));
    },
    logger: { info: () => {}, warn: () => {}, error: () => {} },
    get(name) {
      if (name === "settings") return settings;
      if (name === "agents") return { get: (id) => agents.get(id) };
      if (name === "sessions") return { get: (id) => sessions.get(id) };
      // A ready registry keeps publishWorkspaces from arming its retry timer.
      if (name === "workspaceRegistry") return { list: () => [] };
      return undefined;
    },
    tools: {
      register(tool) {
        tools.set(tool.name, tool);
      },
    },
  };
  return {
    ctx,
    sections,
    contexts,
    variables,
    agents,
    sessions,
    tools,
    listeners,
    dispose() {
      for (const disposer of disposers.splice(0)) {
        try {
          disposer();
        } catch {
          /* already torn down */
        }
      }
    },
  };
}

function baseConfig(overrides = {}) {
  return {
    cards: { D: CARD_BODY },
    active: "D",
    sessions: {},
    workspaces: {},
    workspaceList: [],
    skipSubagents: false,
    memory: { inject: true, layered: false, injectMaxChars: 8000, maxBytes: 1048576, order: 0.5 },
    ...overrides,
  };
}

/**
 * A parent session's header has no `origin` key at all on a real host, so the
 * field is only written when a test explicitly passes one.
 */
const agent = (origin) => {
  const header = { cwd: "C:\\work" };
  if (origin !== undefined) header.origin = origin;
  return { session: { id: "session-1", header } };
};
const assembly = (origin) => ({ agent: agent(origin) });
/** The parent-session shape a real host writes: no `origin` key whatsoever. */
const parentAssembly = () => assembly(undefined);

/** Boot the plugin against a throwaway DSH home. */
async function boot(t, overrides, hostOptions) {
  const home = await mkdtemp(join(tmpdir(), "dsh-soul-md-render-"));
  const previous = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    return rm(home, { recursive: true, force: true }).catch(() => {});
  });

  await mkdir(join(home, "soul-md", "memory"), { recursive: true });
  await writeFile(join(home, "soul-md", "memory", "D.md"), CORE_BODY, "utf8");

  const config = baseConfig(overrides);
  const { apply } = await import("../index.js");
  const host = makeHost(config, hostOptions);
  apply(host.ctx, config);
  // Let the injected settings scope arrive before touching the registered parts.
  await new Promise((resolve) => setImmediate(resolve));
  t.after(() => host.dispose());

  return { host, home };
}

test("explicitly allowing subagents retains persona and memory", async (t) => {
  const { host } = await boot(t, {});

  assert.equal(host.sections.get("soul:persona").text(assembly("subagent")), CARD_BODY);
  assert.match(host.sections.get("soul:memory").text(assembly("subagent")), /resident memory body/);
});

test("a new session's saved choice is used in its first prompt before workspace and default cards", async (t) => {
  const { host } = await boot(t, {
    cards: { D: "default persona", W: "workspace persona", S: "session persona" },
    active: "D",
    workspaces: { "C:\\work": "W" },
    sessions: { "session-1": "S", "session-2": "none" },
  });
  const persona = host.sections.get("soul:persona");
  const forSession = (id, cwd = "C:\\work") => ({ agent: { session: { id, header: { cwd } } } });
  assert.equal(persona.text(forSession("session-1")), "session persona");
  assert.equal(persona.text(forSession("session-2")), "");
  assert.equal(persona.text(forSession("session-3")), "workspace persona");
  assert.equal(persona.text(forSession("session-4", "C:\\elsewhere")), "default persona");
});

test("memory tools append/read/rewrite core aliases and inject the resulting core", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 8000, maxBytes: 1048576 },
  });
  const exec = { agent: agent() };
  const appended = await host.tools.get("memory_append").execute({ topic: " CORE.md ", section: "identity", content: "old identity retired" }, exec);
  assert.equal(appended.topic, "");
  assert.equal(existsSync(join(home, "soul-md", "memory", "D", "topics", "core.md")), false);
  assert.match((await host.tools.get("memory_read").execute({ topic: "core" }, exec)).content, /old identity retired/);
  assert.match(host.sections.get("soul:memory").text(parentAssembly()), /old identity retired/);
  const rewritten = await host.tools.get("memory_rewrite").execute({ topic: "core.md", content: "replacement identity" }, exec);
  assert.equal(rewritten.topic, "");
  assert.equal((await host.tools.get("memory_read").execute({}, exec)).content, "replacement identity");
});

test("reading, editing and rewriting core keeps the rendered topic index out of the file", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 8000, maxBytes: 1048576 },
  });
  const exec = { agent: agent() };
  const tool = (name) => host.tools.get(name);
  const count = (text, needle) => text.split(needle).length - 1;
  const coreFile = join(home, "soul-md", "memory", "D", "core.md");

  await tool("memory_append").execute({ topic: "project-z", section: "notes", content: "release checklist" }, exec);
  assert.match(tool("memory_read").output.render({}, await tool("memory_read").execute({}, exec))[0].text,
    /主题索引（目录，不属于文件内容，不要写回/);

  // The reported round trip: read the whole memory view, edit one line, write
  // the string back. The index must not become core content.
  const read = await tool("memory_read").execute({}, exec);
  assert.match(read.content, /resident memory body/);
  assert.doesNotMatch(read.content, /主题记忆索引/);
  assert.match(read.index, /`project-z` — .*notes：release checklist/);
  const edited = `${read.content}\n\n- 111`;
  const rewritten = await tool("memory_rewrite").execute({ content: `${edited}\n\n${read.index}` }, exec);
  assert.ok(rewritten.strippedBytes > 0);
  assert.match(rewritten.hint, /topics\/\*\.md/);

  const stored = await readFile(coreFile, "utf8");
  assert.equal(stored, edited);
  assert.doesNotMatch(stored, /主题记忆索引/);

  const again = await tool("memory_read").execute({}, exec);
  assert.equal(again.content, edited);
  assert.equal(count(again.content, "主题记忆索引"), 0);
  assert.equal(count(again.index, "主题记忆索引"), 1);
  // One live index in the prompt, not a stored snapshot beside it.
  assert.equal(count(host.sections.get("soul:memory").text(parentAssembly()), "主题记忆索引"), 1);

  // Writing the body alone keeps the file byte-identical to what was read.
  const plain = await tool("memory_rewrite").execute({ content: again.content }, exec);
  assert.equal(plain.strippedBytes, undefined);
  assert.equal(await readFile(coreFile, "utf8"), edited);
});

test("a single-file memory keeps a heading that looks like an index", async (t) => {
  // Nothing injects an index into single-file memory, so that heading there is
  // user content and must survive a write.
  const { host, home } = await boot(t, { memory: { inject: true, layered: false } });
  const content = "# Core\n\n## 主题记忆索引 / Topic memory index\n\nmy own notes";
  const result = await host.tools.get("memory_rewrite").execute({ content }, { agent: agent() });
  assert.equal(result.strippedBytes, undefined);
  assert.equal(await readFile(join(home, "soul-md", "memory", "D.md"), "utf8"), content);
});

test("a core polluted by an older release injects one index and keeps new appends", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 8000, maxBytes: 1048576 },
  });
  const exec = { agent: agent() };
  const tool = (name) => host.tools.get(name);
  const count = (text, needle) => text.split(needle).length - 1;
  const root = join(home, "soul-md", "memory", "D");
  const coreFile = join(root, "core.md");
  await mkdir(join(root, "topics"), { recursive: true });
  const { renderTopicIndex } = await import("../memory-layout.js");
  await writeFile(join(root, "topics", "project-z.md"), "# Project Z\n\nRelease checklist.", "utf8");
  const index = renderTopicIndex([{ key: "project-z", title: "Project Z", summary: "Release checklist." }]);
  await writeFile(coreFile, `resident memory body.\n\n${index}`, "utf8");

  const read = await tool("memory_read").execute({}, exec);
  assert.equal(read.content, "resident memory body.");
  assert.equal(count(host.sections.get("soul:memory").text(parentAssembly()), "主题记忆索引"), 1);

  // An append must land before any stale snapshot, not inside the stripped
  // region where every reader would hide it.
  await tool("memory_append").execute({ section: "new fact", content: "survives the heal" }, exec);
  const stored = await readFile(coreFile, "utf8");
  assert.doesNotMatch(stored, /主题记忆索引/);
  assert.match(stored, /survives the heal/);
  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.equal(count(injected, "主题记忆索引"), 1);
  assert.match(injected, /survives the heal/);
  assert.match(injected, /`project-z` — Project Z/);
});

test("persona and memory preserve literal prompt references by default", async (t) => {
  const { host, home } = await boot(t, { cards: { D: "card {{demo}}" } });
  await writeFile(join(home, "soul-md", "memory", "D.md"), "memory {{demo}}", "utf8");

  const persona = host.sections.get("soul:persona");
  const memory = host.sections.get("soul:memory");
  assert.equal(persona.interpolate, false);
  assert.equal(memory.interpolate, false);
  const prompt = renderPrompt({
    sections: [persona, memory].map(({ name, text, interpolate }) => ({
      name, text: text(parentAssembly()), interpolate,
    })),
    variables: {},
  });
  assert.equal(prompt, "card {{demo}}\n\nmemory {{demo}}");
});

test("allowTemplates explicitly restores host variable interpolation", async (t) => {
  const { host, home } = await boot(t, {
    allowTemplates: true,
    cards: { D: "card {{cwd}}" },
  });
  await writeFile(join(home, "soul-md", "memory", "D.md"), "memory {{cwd}}", "utf8");

  const sections = ["soul:persona", "soul:memory"].map((name) => {
    const spec = host.sections.get(name);
    assert.equal(spec.interpolate, true);
    return { name, text: spec.text(parentAssembly()), interpolate: spec.interpolate };
  });
  assert.equal(renderPrompt({ sections, variables: { cwd: "C:\\work" } }),
    "card C:\\work\n\nmemory C:\\work");
  assert.throws(() => renderPrompt({ sections, variables: {} }), /unknown prompt variable/);
});

test("skipSubagents: the child gets neither section, the parent keeps both", async (t) => {
  const { host } = await boot(t, { skipSubagents: true });

  assert.equal(host.sections.get("soul:persona").text(assembly("subagent")), "");
  assert.equal(host.sections.get("soul:memory").text(assembly("subagent")), "");

  assert.equal(host.sections.get("soul:persona").text(parentAssembly()), CARD_BODY);
  assert.match(host.sections.get("soul:memory").text(parentAssembly()), /resident memory body/);
});

test("skipSubagents does not redirect a child's write to the global memory", async (t) => {
  const { host, home } = await boot(t, { skipSubagents: true });
  const child = { agent: agent("subagent") };

  const appended = await host.tools
    .get("memory_append")
    .execute({ section: "child note", content: "note from a child" }, child);
  assert.equal(appended.scope, "D");

  const read = await host.tools.get("memory_read").execute({}, child);
  assert.equal(read.source, "D");
  assert.match(read.content, /note from a child/);

  assert.equal(existsSync(join(home, "soul-md", "memory", "global.md")), false);
  assert.equal(existsSync(join(home, "soul-md", "memory", "D.md")), true);
});

test("skipSubagents keeps a child's persona tools aimed at its own card", async (t) => {
  const { host } = await boot(t, { skipSubagents: true });

  const soul = await host.tools.get("soul_read").execute({}, { agent: agent("subagent") });
  assert.equal(soul.exists, true);
  assert.equal(soul.persona, "D");
  assert.equal(soul.content, CARD_BODY);
});

test("layered injection keeps the topic index and both ends of a long core", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 350, maxBytes: 1048576, order: 0.5 },
  });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(join(root, "topics"), { recursive: true });
  await writeFile(join(root, "core.md"), "START " + "x".repeat(500) + " RECENT", "utf8");
  await writeFile(join(root, "topics", "project.md"), "# Project\n\nA useful summary.", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.match(injected, /^START /);
  assert.match(injected, / RECENT\n\n## 主题记忆索引/);
  assert.match(injected, /`project` — Project：A useful summary\./);
  assert.match(injected, /core 部分内容未注入/);
  assert.ok(injected.indexOf(" RECENT") < injected.indexOf("`project`"));
});

test("a topic index larger than the cap is reported as incomplete", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 60, maxBytes: 1048576, order: 0.5 },
  });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(join(root, "topics"), { recursive: true });
  await writeFile(join(root, "core.md"), "Core text", "utf8");
  await writeFile(join(root, "topics", "project.md"), "# Project\n\nA useful summary.", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.doesNotMatch(injected, /Core text/);
  assert.match(injected, /主题索引未完整注入/);
});

test("single-file injection and memory_read retain recent appends", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: false, injectMaxChars: 120, maxBytes: 1048576, order: 0.5 },
  });
  await writeFile(join(home, "soul-md", "memory", "D.md"),
    "EARLY " + "x".repeat(21000) + " RECENT APPEND", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.match(injected, /^EARLY /);
  assert.match(injected, / RECENT APPEND/);
  assert.match(injected, /已保留首尾/);

  const read = await host.tools.get("memory_read").execute({}, { agent: agent() });
  assert.equal(read.truncated, true);
  assert.match(read.content, /^EARLY /);
  assert.match(read.content, / RECENT APPEND/);
  assert.match(read.content, /beginning and end of core retained/);
});

test("layered memory_read keeps a long core's recent tail before the topic index", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, injectMaxChars: 350, maxBytes: 1048576, order: 0.5 },
  });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(join(root, "topics"), { recursive: true });
  await writeFile(join(root, "core.md"), "EARLY " + "x".repeat(21000) + " RECENT APPEND", "utf8");
  await writeFile(join(root, "topics", "project.md"), "# Project\n\nA useful summary.", "utf8");

  const read = await host.tools.get("memory_read").execute({}, { agent: agent() });
  assert.equal(read.truncated, true);
  assert.match(read.content, /^EARLY /);
  assert.match(read.content, / RECENT APPEND/);
  assert.match(read.content, /beginning and end of core retained/);
  assert.match(read.index, /`project` — Project/);
});

test("coreSeparate injects the whole core ahead of a still-capped topic index", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, coreSeparate: true, injectMaxChars: 350, maxBytes: 1048576, order: 0.5 },
  });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(join(root, "topics"), { recursive: true });
  const core = "START " + "x".repeat(500) + " RECENT";
  await writeFile(join(root, "core.md"), core, "utf8");
  await writeFile(join(root, "topics", "project.md"), "# Project\n\nA useful summary.", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.ok(injected.startsWith(core), "the whole core comes first");
  assert.match(injected, / RECENT\n\n## 主题记忆索引/);
  assert.match(injected, /`project` — Project：A useful summary\./);
  assert.doesNotMatch(injected, /core 部分内容未注入|core 未注入|部分记忆未注入/);
});

test("coreSeparate truncates only a topic index that exceeds the cap", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: true, coreSeparate: true, injectMaxChars: 60, maxBytes: 1048576, order: 0.5 },
  });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(join(root, "topics"), { recursive: true });
  await writeFile(join(root, "core.md"), "Core text", "utf8");
  await writeFile(join(root, "topics", "project.md"), "# Project\n\nA useful summary.", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.match(injected, /^Core text/);
  assert.match(injected, /主题索引未完整注入/);
});

test("coreSeparate is ignored outside layered memory", async (t) => {
  const { host, home } = await boot(t, {
    memory: { inject: true, layered: false, coreSeparate: true, injectMaxChars: 120, maxBytes: 1048576, order: 0.5 },
  });
  await writeFile(join(home, "soul-md", "memory", "D.md"),
    "EARLY " + "x".repeat(21000) + " RECENT APPEND", "utf8");

  const injected = host.sections.get("soul:memory").text(parentAssembly());
  assert.match(injected, /已保留首尾/);
});

test("a separate core budget keeps both ends and leaves the index and recall budgets available", async (t) => {
  const { host, home } = await boot(t, { memory: {
    layered: true, inject: true, coreSeparate: true, recall: "keyword", indexMode: "all",
    recallMaxChars: 1600, compactionRecall: false, injectMaxChars: 400, coreInjectMaxChars: 600, order: 0.5,
  } });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(root, { recursive: true });
  const core = "CORE " + "y".repeat(2000) + " RECENT";
  await writeFile(join(root, "core.md"), core, "utf8");
  await topicFixture(home, "D", "build", "# Build\n\nBrief.\n\nElectron");

  const actor = agent();
  await admit(host, actor, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
  const recall = await recallText(host, actor);
  assert.match(recall, /"build"/);
  const injected = host.sections.get("soul:memory").text({ agent: actor });
  const [coreExcerpt] = injected.split("\n\n");
  assert.equal(coreExcerpt.length, 600);
  assert.match(coreExcerpt, /^CORE .*\n…\n.* RECENT$/);
  assert.match(injected, /`build` — Build/);
  assert.match(injected, /core 部分内容未注入/);
  assert.equal((await host.tools.get("memory_read").execute({}, { agent: actor })).content.startsWith(core), true);
});

async function topicFixture(home, scope, key, content) {
  const dir = join(home, "soul-md", "memory", scope, "topics");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${key}.md`), content, "utf8");
}
const humanMessage = (id, text) => ({ id, role: "user", source: { kind: "user" }, content: [{ type: "text", text }] });
const admit = async (host, actor, messages) => {
  if (messages.length) actor.testTurn = (actor.testTurn ?? 0) + 1;
  for (const message of messages) host.listeners.get("agent/inbox/claimed")({ agent: actor, message, turn: actor.testTurn });
};
const recallText = async (host, actor) => {
  const section = host.sections.get("soul:recall");
  if (section) return section.text({ agent: actor });
  const context = host.contexts.get("soul:recall");
  if (!context) return "";
  const assembly = { sections: [],
    contexts: [{ name: context.name, text: context.text({ agent: actor }) }], variables: {} };
  const assembled = await host.listeners.get("system-prompt/assemble")(assembly, { agent: actor }, () => Promise.resolve(assembly));
  return renderContextSections(assembled)[0]?.text ?? "";
};

test("appending refreshes the index and recall summary and hints when a topic grows large", async (t) => {
  const { host, home } = await boot(t, { memory: { inject: true, layered: true, indexMode: "recall" } });
  const actor = agent();
  const exec = { agent: actor };
  const append = host.tools.get("memory_append");
  const read = (args = {}) => host.tools.get("memory_read").execute(args, exec);
  await topicFixture(home, "D", "powershell", "## 2026-10-08 — Initial test\n\nUse PowerShell 5.1.\n");
  assert.match((await read()).index, /2026-10-08 — Initial test：Use PowerShell 5\.1\./);

  const recent = await append.execute({ topic: "powershell", section: "Updated guidance", content: "Default to pwsh 7." }, exec);
  assert.equal(recent.hint, undefined);
  const index = (await read()).index;
  assert.match(index, /`powershell` — \d{4}-\d{2}-\d{2} \d{2}:\d{2} — Updated guidance：Default to pwsh 7\./);
  assert.doesNotMatch(index, /Initial test|PowerShell 5\.1/);
  assert.match((await read({ topic: "powershell" })).content, /Use PowerShell 5\.1\./);

  await admit(host, actor, [humanMessage("first", "Hello")]);
  await admit(host, actor, [humanMessage("second", "What about powershell?")]);
  assert.match(await recallText(host, actor), /Default to pwsh 7\./);

  const large = await append.execute({ topic: "powershell", section: "More details", content: "字".repeat(2800) }, exec);
  assert.ok(large.totalBytes > 8192);
  assert.match(large.hint, /memory_rewrite/);
  assert.match(append.output.render({}, large)[0].text, /memory_rewrite/);
  assert.match((await read({ topic: "powershell" })).content, /More details\n\n字/);
});

test("memory_search finds body-only English and Chinese terms without exposing full bodies", async (t) => {
  const { host, home } = await boot(t, { memory: { layered: true, inject: true, injectMaxChars: 8000 } });
  await topicFixture(home, "D", "build", "# Build\n\nSummary only.\n\nSECRET_BODY: Electron 打包后的安装路径。");
  await topicFixture(home, "global", "fallback", "# Fallback\n\nPublic summary.\n\nnative binding");
  await topicFixture(home, "global", "build", "# Hidden\n\nShould never win.\n\nquasarword");
  const search = (query, limit) => host.tools.get("memory_search").execute({ query, ...(limit === undefined ? {} : { limit }) }, { agent: agent() });
  for (const query of ["electron", "如何处理打包后的路径"]) {
    const found = await search(query);
    assert.equal(found.matches[0].key, "build");
    assert.equal(found.matches[0].source, "D");
    assert.doesNotMatch(JSON.stringify(found), /SECRET_BODY/);
    assert.equal(found.matches[0].summary, "Summary only.");
  }
  assert.equal((await search("native")).matches[0].source, "global");
  assert.deepEqual((await search("quasarword")).matches, []);
  assert.deepEqual((await search("no-match")).matches, []);
  assert.deepEqual((await search("electron", 0)).matches, []);
  await assert.rejects(search("  "), /non-empty/);
  assert.equal(host.sections.has("soul:recall"), false, "default recall must not alter the system prompt");
  assert.equal(host.contexts.has("soul:recall"), true);
});

test("keyword recall starts on the second human message, is stable per step and bounded", async (t) => {
  const { host, home } = await boot(t, { memory: {
    layered: true, inject: true, recall: "keyword", indexMode: "recall",
    injectMaxChars: 700, recallMaxChars: 230, recallMaxTopics: 1,
  } });
  await topicFixture(home, "D", "build", "# Build {{literal}}\n\nBrief.\n\nSECRET_BODY Electron");
  await topicFixture(home, "D", "other", "# Other\n\nDifferent subject.");
  const actor = agent();
  const baseline = host.sections.get("soul:memory").text({ agent: actor });
  assert.doesNotMatch(baseline, /Different subject/);
  assert.match(baseline, /memory_search/);
  await admit(host, actor, [humanMessage("1", "Electron")]);
  assert.equal(await recallText(host, actor), "");
  await admit(host, actor, [humanMessage("2", "ELECTRON")]);
  const recalled = await recallText(host, actor);
  assert.match(recalled, /"build"/);
  assert.match(recalled, /可能相关/);
  assert.doesNotMatch(recalled, /SECRET_BODY|Different subject/);
  assert.ok(recalled.length <= 230);
  assert.ok(baseline.length + recalled.length + 2 <= 700);
  await admit(host, actor, []);
  assert.equal(await recallText(host, actor), recalled);
  assert.equal(host.sections.get("soul:memory").text({ agent: actor }), baseline);
  assert.equal(host.contexts.get("soul:recall").order, 300);
  assert.equal(host.contexts.get("soul:recall").interpolate, false);
  assert.match(recalled, /\{\{literal\}\}/, "memory braces must stay literal");
  const read = await host.tools.get("memory_read").execute({}, { agent: actor });
  assert.match(read.index, /Different subject/);
  await admit(host, actor, [humanMessage("3", "unmatched")]);
  assert.equal(await recallText(host, actor), "");
  assert.equal(await recallText(host, agent()), "", "other session objects must not share recall state");
});

test("a long core reserves stable budget for default keyword recall", async (t) => {
  const { host, home } = await boot(t, { memory: { inject: true } });
  const root = join(home, "soul-md", "memory", "D");
  await mkdir(root, { recursive: true });
  await writeFile(join(root, "core.md"), "EARLY " + "x".repeat(12000) + " RECENT", "utf8");
  await topicFixture(home, "D", "build", "# Build\n\nElectron project summary.\n\nElectron");
  const actor = agent();
  const systemBefore = host.sections.get("soul:memory").text({ agent: actor });
  assert.match(systemBefore, /^EARLY /);
  assert.match(systemBefore, / RECENT/);
  await admit(host, actor, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
  const recalled = await recallText(host, actor);
  assert.match(recalled, /Electron project summary/);
  assert.ok(systemBefore.length + recalled.length + 2 <= 8000);
  assert.equal(host.sections.get("soul:memory").text({ agent: actor }), systemBefore);
  await admit(host, actor, [humanMessage("3", "unmatched")]);
  assert.equal(await recallText(host, actor), "");
  assert.equal(host.sections.get("soul:memory").text({ agent: actor }), systemBefore);
});

test("compaction recovery waits for a new human message and lasts exactly that turn", async (t) => {
  const { host, home } = await boot(t, { memory: {
    layered: true, inject: true, compactionRecall: true, injectMaxChars: 8000, recallMaxTopics: 5,
  } });
  await topicFixture(home, "D", "build", "# Build\n\nBrief.\n\nSECRET_BODY");
  const actor = agent();
  const exec = { agent: actor };
  await host.tools.get("memory_read").execute({ topic: "build" }, exec);
  await host.tools.get("memory_append").execute({ topic: "written", section: "test", content: "New note" }, exec);
  await host.tools.get("memory_rewrite").execute({ topic: "rewritten", content: "# Rewritten\n\nSaved note" }, exec);
  await host.tools.get("memory_read").execute({ topic: "missing" }, exec);
  const emit = (type, data = {}) => host.listeners.get("session/event")(actor.session, { type, data });
  emit("compaction/end", { error: "failed" });
  await admit(host, actor, [humanMessage("1", "hi")]);
  assert.equal(await recallText(host, actor), "");
  emit("compaction/end");
  await admit(host, actor, []);
  assert.equal(await recallText(host, actor), "");
  await admit(host, actor, [{ ...humanMessage("summary", "compressed text"), source: { kind: "compaction" } }]);
  assert.equal(await recallText(host, actor), "");
  await admit(host, actor, [humanMessage("2", "continue")]);
  const recovered = await recallText(host, actor);
  assert.match(recovered, /Topics consulted before compaction/);
  assert.match(recovered, /"build"/);
  assert.match(recovered, /"written"/);
  assert.match(recovered, /"rewritten"/);
  assert.doesNotMatch(recovered, /missing|SECRET_BODY/);
  await admit(host, actor, []);
  assert.equal(await recallText(host, actor), recovered);
  await admit(host, actor, [humanMessage("3", "continue again")]);
  assert.equal(await recallText(host, actor), "");
  emit("compaction/prune");
  await admit(host, actor, [humanMessage("4", "after prune")]);
  assert.equal(await recallText(host, actor), recovered);
  host.listeners.get("session/disposed")(actor.session);
  assert.equal(await recallText(host, actor), "");
});

test("recall respects injection budget, subagent policy and changed persona scope", async (t) => {
  const { host, home } = await boot(t, { skipSubagents: true, memory: {
    layered: true, inject: true, recall: "keyword", compactionRecall: true,
    injectMaxChars: 180, recallMaxChars: 1600,
  } });
  await topicFixture(home, "D", "build", "# Build\n\nBrief.\n\nElectron");
  const actor = agent();
  await admit(host, actor, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
  assert.equal(await recallText(host, actor), "", "full index uses all available budget");
  const child = agent("subagent");
  await admit(host, child, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
  assert.equal(await recallText(host, child), "");
  await host.tools.get("memory_read").execute({ topic: "build" }, { agent: actor });
  host.listeners.get("session/event")(actor.session, { type: "compaction/end", data: {} });
  await admit(host, actor, [humanMessage("3", "continue")]);
  // Settings getter remains live: switch to a new persona without restarting.
  const config = host.ctx.get("settings").register().get();
  config.cards.E = "Other persona";
  config.active = "E";
  config.memory.injectMaxChars = 8000;
  assert.equal(await recallText(host, actor), "");
  config.memory.layered = false;
  await assert.rejects(host.tools.get("memory_search").execute({ query: "Electron" }, { agent: actor }), /layered/);
});

test("new defaults enable useful memory features and retain explicit old choices", async () => {
  const { Config } = await import("../index.js");
  const defaults = Config({}).get();
  assert.equal(defaults.memory.layered, true);
  assert.equal(defaults.memory.scope, "persona");
  assert.equal(defaults.memory.coreSeparate, false);
  assert.equal(defaults.memory.coreInjectMaxChars, 8000);
  assert.equal(defaults.memory.recall, "keyword");
  assert.equal(defaults.memory.recallPlacement, "context");
  assert.equal(defaults.memory.compactionRecall, true);
  assert.equal(defaults.memory.indexMode, "all");
  assert.equal(defaults.skipSubagents, true);
  const explicit = Config({ skipSubagents: false, memory: {
    layered: false, recall: "off", recallPlacement: "system", compactionRecall: false,
  } }).get();
  assert.equal(explicit.skipSubagents, false);
  assert.equal(explicit.memory.layered, false);
  assert.equal(explicit.memory.recall, "off");
  assert.equal(explicit.memory.recallPlacement, "system");
  assert.equal(explicit.memory.compactionRecall, false);
});

test("default layered mode reads existing flat memory and preserves it when appending", async (t) => {
  const { host, home } = await boot(t, { memory: { inject: true } });
  const actor = agent();
  assert.match((await host.tools.get("memory_read").execute({}, { agent: actor })).content, /resident memory body/);
  await host.tools.get("memory_append").execute({ section: "New", content: "new entry" }, { agent: actor });
  const core = await readFile(join(home, "soul-md", "memory", "D", "core.md"), "utf8");
  assert.match(core, /resident memory body/);
  assert.match(core, /new entry/);
  assert.equal(await readFile(join(home, "soul-md", "memory", "D.md"), "utf8"), CORE_BODY);
});

test("disabled card blocks injection and every memory tool before reading or writing files", async (t) => {
  const { host, home } = await boot(t, { cards: { E: "persona E" }, active: "E", skipSubagents: false,
    memory: { inject: true, layered: true, recall: "keyword", indexMode: "recall", disabledCards: ["E"] } });
  const memoryRoot = join(home, "soul-md", "memory");
  const globalFile = join(memoryRoot, "global.md");
  await writeFile(globalFile, "GLOBAL PRIVATE MARKER", "utf8");
  await topicFixture(home, "global", "build", "# Build\n\nPRIVATE SUMMARY\n\nElectron");
  const actor = agent();
  const config = host.ctx.get("settings").register().get();
  const spyNames = ["statSync", "readFileSync", "readdirSync"];
  const originals = Object.fromEntries(spyNames.map((name) => [name, fs[name]]));
  let diskReads = 0;
  for (const name of spyNames) fs[name] = (...args) => {
    if (String(args[0]).toLowerCase().startsWith(memoryRoot.toLowerCase())) diskReads++;
    return originals[name](...args);
  };
  syncBuiltinESMExports();
  try {
    await admit(host, actor, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
    assert.equal(host.sections.get("soul:memory").text({ agent: actor }), "");
    assert.equal(await recallText(host, actor), "");
    for (const [name, args] of [
      ["memory_read", {}], ["memory_search", { query: "Electron" }], ["memory_digest", {}],
      ["memory_append", { section: "test", content: "new" }], ["memory_rewrite", { content: "new" }],
    ]) await assert.rejects(host.tools.get(name).execute(args, { agent: actor }), /Memory is disabled for persona "E"/);
    assert.equal(diskReads, 0, "disabled memory must not inspect the memory directory");
  } finally {
    for (const name of spyNames) fs[name] = originals[name];
    syncBuiltinESMExports();
  }
  assert.equal(await readFile(globalFile, "utf8"), "GLOBAL PRIVATE MARKER");
  assert.equal(existsSync(join(memoryRoot, "E", "core.md")), false);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: actor })).persona, "E");
  host.ctx.get("settings").update = async (_ns, next) => Object.assign(config, next);
  await host.tools.get("soul_update").execute({ content: "updated persona" }, { agent: actor });
  assert.equal(config.cards.E, "updated persona");
  assert.deepEqual(config.memory.disabledCards, ["E"]);

  config.memory.disabledCards = [];
  assert.match((await host.tools.get("memory_read").execute({}, { agent: actor })).content, /GLOBAL PRIVATE MARKER/);
  assert.match(host.sections.get("soul:memory").text({ agent: actor }), /GLOBAL PRIVATE MARKER/);
  await host.tools.get("memory_append").execute({ section: "test", content: "new" }, { agent: actor });
  assert.match(await readFile(join(memoryRoot, "E", "core.md"), "utf8"), /new/);
  config.memory.disabledCards = ["E"];
  config.sessions[actor.session.id] = "none";
  await assert.rejects(host.tools.get("memory_read").execute({}, { agent: actor }), (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_SCOPE");
    assert.equal(error.reason, "none");
    return true;
  });
  assert.equal(host.sections.get("soul:memory").text({ agent: actor }), "");
});

test("switching memory scope selects global files for injection, search, recall, digest and writes", async (t) => {
  const { host, home } = await boot(t, { memory: { inject: true, layered: true } });
  const actor = agent();
  const exec = { agent: actor };
  const config = host.ctx.get("settings").register().get();
  await topicFixture(home, "D", "personal-build", "# Personal Build\n\nPrivate memory.\n\nElectron");
  await topicFixture(home, "global", "shared-build", "# Shared Build\n\nShared memory.\n\nElectron");
  const globalRoot = join(home, "soul-md", "memory", "global");
  await writeFile(join(globalRoot, "core.md"), "Shared resident core.", "utf8");
  const memoryText = () => host.sections.get("soul:memory").text({ agent: actor });
  const read = (topic) => host.tools.get("memory_read").execute({ topic }, exec);
  const search = () => host.tools.get("memory_search").execute({ query: "Electron" }, exec);
  assert.match(memoryText(), /personal-build/);
  assert.deepEqual((await search()).matches.map(({ key }) => key).sort(), ["personal-build", "shared-build"]);
  assert.equal((await read("shared-build")).source, "global", "persona mode retains read fallback");

  config.memory.scope = "global";
  assert.match(memoryText(), /Shared resident core/);
  assert.match(memoryText(), /shared-build/);
  assert.doesNotMatch(memoryText(), /personal-build/);
  assert.equal((await read("personal-build")).exists, false);
  assert.deepEqual((await search()).matches.map(({ key }) => key), ["shared-build"]);
  await admit(host, actor, [humanMessage("1", "Electron"), humanMessage("2", "Electron")]);
  assert.match(await recallText(host, actor), /shared-build/);
  assert.doesNotMatch(await recallText(host, actor), /personal-build/);

  const rewrite = await host.tools.get("memory_rewrite").execute({ content: "New shared core." }, exec);
  assert.equal(rewrite.scope, "global");
  const append = await host.tools.get("memory_append").execute({ section: "Shared", content: "Shared addition." }, exec);
  assert.equal(append.scope, "global");
  assert.match(await readFile(join(globalRoot, "core.md"), "utf8"), /Shared addition\./);
  assert.equal((await host.tools.get("soul_read").execute({}, exec)).persona, "D");

  actor.model = { current: () => ({ provider: "stub", model: "current" }) };
  actor.session.deriveMessages = () => [humanMessage("3", "Electron")];
  const get = host.ctx.get;
  host.ctx.get = (name) => name === "llm" ? {
    async *stream(options) {
      const prompt = options.messages[0].content[0].text;
      assert.match(prompt, /Shared addition/);
      assert.match(prompt, /shared-build/);
      assert.doesNotMatch(prompt, /personal-build|Private memory/);
      yield { type: "text-delta", text: '{"candidates":[]}' };
      yield { type: "finish", reason: { kind: "stop" } };
    },
  } : get(name);
  const digest = await host.tools.get("memory_digest").execute({}, exec);
  assert.equal(digest.note, "");

  config.memory.disabledCards = ["D"];
  assert.equal(memoryText(), "");
  await assert.rejects(read("shared-build"), /Memory is disabled/);
  config.memory.disabledCards = [];
  config.memory.scope = "persona";
  assert.match(memoryText(), /personal-build/);
  assert.doesNotMatch(memoryText(), /Shared addition/);
});

test("memory_digest uses the session model and returns candidates without changing memory", async (t) => {
  const { host, home } = await boot(t, { memory: { layered: true } });
  const actor = agent();
  actor.model = { current: () => ({ provider: "stub", model: "current" }) };
  actor.session.deriveMessages = () => [
    { role: "system", content: "hidden system prompt" },
    { role: "user", source: { kind: "plugin" }, content: "hidden context" },
    { role: "tool", content: "hidden tool output" },
    humanMessage("1", "The build moved to Electron 40."),
  ];
  const get = host.ctx.get;
  let calls = 0;
  host.ctx.get = (name) => name === "llm" ? {
    async *stream(options) {
      calls++;
      assert.equal(options.provider, "stub");
      assert.equal(options.model, "current");
      assert.deepEqual(options.tools, []);
      const prompt = options.messages[0].content[0].text;
      assert.match(prompt, /Electron 40/);
      assert.match(prompt, /resident memory body/);
      assert.doesNotMatch(prompt, /hidden/);
      yield { type: "text-delta", text: '{"candidates":[{"action":"append","topic":"build","content":"Electron 40"}]}' };
      yield { type: "finish", reason: { kind: "stop" } };
    },
  } : get(name);
  const tool = host.tools.get("memory_digest");
  const result = await tool.execute({}, { agent: actor });
  assert.equal(result.candidates[0].content, "Electron 40");
  assert.equal(await readFile(join(home, "soul-md", "memory", "D.md"), "utf8"), CORE_BODY);
  assert.equal(existsSync(join(home, "soul-md", "memory", "D")), false);
  const signal = AbortSignal.abort(new Error("cancelled by caller"));
  await assert.rejects(tool.execute({}, { agent: actor, signal }), /cancelled by caller/);
  assert.equal(calls, 1);
});

test("memory_digest handles complete and incomplete JSON at the output token limit", async (t) => {
  const { host } = await boot(t, { memory: { layered: true } });
  const actor = agent();
  actor.model = { current: () => ({ provider: "stub", model: "current" }) };
  actor.session.deriveMessages = () => [humanMessage("1", "The build moved to Electron 40.")];
  const get = host.ctx.get;
  let output = '{"candidates":[{"action":"append","topic":"build","content":"Electron 40"}]}';
  let reason = "max-tokens";
  host.ctx.get = (name) => name === "llm" ? {
    async *stream() {
      yield { type: "text-delta", text: output };
      yield { type: "finish", reason: { kind: reason } };
    },
  } : get(name);

  const tool = host.tools.get("memory_digest");
  const recovered = await tool.execute({}, { agent: actor });
  assert.equal(recovered.candidates[0].content, "Electron 40");
  assert.match(recovered.note, /max-tokens/);

  output = output.slice(0, -2);
  const truncated = await tool.execute({}, { agent: actor });
  assert.deepEqual(truncated.candidates, []);
  assert.match(truncated.note, /max-tokens/);
  assert.equal(truncated.raw, output);
  assert.match(tool.output.render({}, truncated)[0].text, /原始输出/);

  reason = "error";
  const failed = await tool.execute({}, { agent: actor });
  assert.deepEqual(failed.candidates, []);
  assert.equal(failed.raw, "");
  assert.match(failed.note, /复盘请求失败/);
});

test("subagents inherit disabled memory from their live or saved parent without changing persona scope", async (t) => {
  const { host } = await boot(t, { cards: { D: "default", E: "private" }, active: "D", skipSubagents: false,
    sessions: { parent: "E" }, memory: { inject: true, layered: true, disabledCards: ["E"] } });
  const parent = { session: { id: "parent", header: { cwd: "C:\\work" } } };
  const child = { session: { id: "child", header: { cwd: "C:\\work", origin: "subagent", parentSession: "parent" } } };
  const grandchild = { session: { id: "grandchild", header: { cwd: "C:\\work", origin: "subagent", parentSession: "child" } } };
  host.agents.set("parent", parent);
  host.agents.set("child", child);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: child })).persona, "D");
  for (const subject of [parent, child, grandchild]) {
    assert.equal(host.sections.get("soul:memory").text({ agent: subject }), "");
    await assert.rejects(host.tools.get("memory_read").execute({}, { agent: subject }), /Memory is disabled/);
  }
  host.agents.delete("parent");
  await assert.rejects(host.tools.get("memory_search").execute({ query: "test" }, { agent: child }), /Memory is disabled/);
  const config = host.ctx.get("settings").register().get();
  config.memory.disabledCards = [];
  const result = await host.tools.get("memory_append").execute({ section: "test", content: "allowed" }, { agent: child });
  assert.equal(result.scope, "D", "child tools retain their own original card scope");
});

test("placement can be switched live and older hosts fall back to the system section", async (t) => {
  const { host } = await boot(t, { memory: { inject: true, layered: true, recall: "keyword" } });
  assert.equal(host.contexts.has("soul:recall"), true);
  assert.equal(host.sections.has("soul:recall"), false);
  const config = host.ctx.get("settings").register().get();
  config.memory.recallPlacement = "system";
  host.listeners.get("settings/document-updated")("soul-md");
  assert.equal(host.contexts.has("soul:recall"), false);
  assert.equal(host.sections.get("soul:recall").interpolate, false);
  config.memory.recallPlacement = "context";
  host.listeners.get("settings/document-updated")("soul-md");
  assert.equal(host.sections.has("soul:recall"), false);
  assert.equal(host.contexts.has("soul:recall"), true);

  const adapt = host.listeners.get("system-prompt/assemble");
  const original = { sections: [], contexts: [{ name: "soul:recall", text: "literal {{unknown}}" }],
    variables: { soul_md_recall: "occupied" } };
  const adapted = await adapt(original, {}, () => Promise.resolve(original));
  assert.equal(adapted.variables.soul_md_recall, "occupied");
  assert.equal(renderContextSections(adapted)[0].text, "literal {{unknown}}");

  const legacy = await boot(t, { memory: { inject: true, layered: true, recall: "keyword" } }, { noRuntimeContext: true });
  assert.equal(legacy.host.sections.get("soul:recall").interpolate, false);
  assert.equal(legacy.host.contexts.has("soul:recall"), false);
});

for (const suppressed of [false, true]) {
  test(`real DSH prompt assembly preserves recall when runtime context is ${suppressed ? "suppressed" : "enabled"}`, async (t) => {
    const realCtx = makeRealPromptContext();
    const promptFork = realCtx.plugin(SystemPrompt, { includeHarnessIdentity: false, includeRuntimeContext: !suppressed });
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(realCtx.systemPrompt);
    const { host, home } = await boot(t, { memory: {
      inject: true, layered: true, recall: "keyword", indexMode: "all", injectMaxChars: 8000,
    } }, { realPrompt: realCtx.systemPrompt, realCtx });
    t.after(() => promptFork.dispose());
    await topicFixture(home, "D", "build", "# Build {{literal}}\n\nSummary {{unknown}}.\n\nElectron");
    const actor = agent();
    await admit(host, actor, [humanMessage("1", "Electron")]);
    const before = await realCtx.systemPrompt.assemble({ agent: actor });
    const beforeSystem = renderPrompt(before);
    await admit(host, actor, [humanMessage("2", "Electron")]);
    const after = await realCtx.systemPrompt.assemble({ agent: actor });
    const afterSystem = renderPrompt(after);
    const runtime = renderContextSnapshot(after);
    if (suppressed) {
      assert.match(afterSystem, /Build \{\{literal\}\}/);
      assert.match(afterSystem, /Summary \{\{unknown\}\}/);
      assert.equal(runtime, "");
    } else {
      assert.equal(afterSystem, beforeSystem, "recall must not change the system prefix");
      assert.match(runtime, /Build \{\{literal\}\}/);
      assert.match(runtime, /Summary \{\{unknown\}\}/);
      await admit(host, actor, [humanMessage("3", "unrelated")]);
      const cleared = await realCtx.systemPrompt.assemble({ agent: actor });
      assert.equal(renderPrompt(cleared), beforeSystem);
      assert.equal(renderContextSnapshot(cleared), "");
      if (typeof realCtx.systemPrompt.refreshContext === "function") {
        await topicFixture(home, "D", "music", "# Music\n\nPiano notes.\n\nPiano");
        await admit(host, actor, [humanMessage("refresh", "Piano")]);
        const refreshed = realCtx.systemPrompt.refreshContext(after, { agent: actor });
        assert.match(renderContextSnapshot(refreshed), /Piano notes/);
        assert.doesNotMatch(renderContextSnapshot(refreshed), /Build \{\{literal\}\}/);
        assert.equal(renderPrompt(refreshed), beforeSystem);
      }
    }
  });
}

for (const memory of [
  { inject: true, layered: true, recall: "keyword", recallPlacement: "context" },
  { inject: true, layered: true, recall: "keyword", recallPlacement: "system" },
  { inject: true, layered: true, recall: "off", compactionRecall: false },
]) {
  test(`model selection passes through the plugin's prompt middleware (${JSON.stringify(memory)})`, async (t) => {
    const realCtx = makeRealPromptContext();
    const promptFork = realCtx.plugin(SystemPrompt, { includeHarnessIdentity: false });
    await new Promise((resolve) => setImmediate(resolve));
    const { host } = await boot(t, { memory }, { realPrompt: realCtx.systemPrompt, realCtx });
    t.after(() => promptFork.dispose());
    const actor = agent();
    let previous = { provider: "first-provider", model: "first-model" };
    actor.session.requestHeader = () => ({ config: previous });
    const scope = createScope(realCtx, actor);
    t.after(() => scope.dispose());
    const selection = { current: { ...previous }, assembled: undefined };
    const projection = agentRuntime.modelSelectionProjectionDefinition;
    if (projection) {
      let state = projection.init();
      actor.session.append = (type, data) => { state = projection.apply(state, { type, data }); };
      actor.model = new agentRuntime.AgentModel(() => state, actor.session, previous);
    }
    const disposeSelection = projection
      ? installModelSelection(scope.ctx)
      : installModelSelection(scope.ctx, selection);
    t.after(disposeSelection);
    const disposeOther = scope.ctx.on("system-prompt/assemble", async (_input, context, next) => {
      if (projection) assert.deepEqual(context.modelSelection, selection.current);
      const assembled = await next();
      return { ...assembled, variables: { ...assembled.variables, test_downstream: "retained" } };
    });
    t.after(disposeOther);
    const signal = new AbortController().signal;
    const request = async () => {
      const context = assembleContextFor(actor, signal);
      if (projection) {
        actor.model.select(selection.current);
        const modelSelection = actor.model.current();
        const assembly = await realCtx.systemPrompt.assemble({ ...context, modelSelection });
        assert.equal(assembly.variables.test_downstream, "retained");
        const messages = [humanMessage("1", "Hello")];
        const decision = await agentEvents(realCtx, actor).waterfall("agent/pre-step",
          { turn: 1, step: 1, signal, modelSelection, messages },
          () => Promise.resolve({ kind: "enter", messages }));
        assert.equal(decision.kind, "enter");
        const changed = previous.provider !== modelSelection.provider || previous.model !== modelSelection.model;
        assert.equal(decision.messages.length, changed ? 2 : 1);
        if (changed) {
          assert.equal(decision.messages.at(-1).source.kind, "model-selection");
          assert.match(decision.messages.at(-1).content[0].text, /second-provider\/second-model/);
        }
        previous = modelSelection;
        return modelSelection;
      }
      const assembly = await realCtx.systemPrompt.assemble(context);
      const resolved = await agentEvents(realCtx, actor).waterfall("agent/request", { turn: 1, step: 1, signal },
        () => Promise.resolve({ ...previous }));
      previous = { provider: resolved.provider, model: resolved.model };
      assert.equal(assembly.variables.test_downstream, "retained");
      return resolved;
    };
    assert.equal((await request()).model, "first-model");
    selection.current = { provider: "second-provider", model: "second-model" };
    const switched = await request();
    assert.equal(switched.provider, "second-provider");
    assert.equal(switched.model, "second-model");
    assert.ok(host);
  });
}
