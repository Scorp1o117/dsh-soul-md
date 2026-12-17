import assert from "node:assert/strict";
import fs, { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const memoryRoot = (home) => join(home, "soul-md", "memory");
const cardCore = (root, scope) => join(root, scope, "core.md");
const cardTopic = (root, scope, topic) => join(root, scope, "topics", `${topic}.md`);

function makeHost(config, { workspaceList = [], llm } = {}) {
  const sections = new Map();
  const contexts = new Map();
  const tools = new Map();
  const listeners = new Map();
  const disposers = [];
  const agents = new Map();
  const sessions = new Map();
  const logs = { info: [], warn: [] };
  let registryList = workspaceList;
  const track = (result) => {
    if (typeof result === "function") disposers.push(result);
    return () => {};
  };
  const scope = { get: () => config, watch: () => {} };
  const settings = {
    register: () => scope,
    update: async (_ns, next) => { Object.assign(config, next); },
  };
  const emit = (name, ...args) => {
    for (const listener of listeners.get(name) ?? []) listener(...args);
  };
  const ctx = {
    systemPrompt: {
      section(spec) {
        sections.set(spec.name, spec);
        return () => sections.delete(spec.name);
      },
      context(spec) {
        contexts.set(spec.name, spec);
        return () => contexts.delete(spec.name);
      },
    },
    effect: (fn) => track(fn()),
    on(name, listener) {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(listener);
      return () => {
        const list = listeners.get(name) ?? [];
        const index = list.indexOf(listener);
        if (index >= 0) list.splice(index, 1);
      };
    },
    inject: (_deps, cb) => {
      Promise.resolve().then(() => cb({ settings, effect: (fn) => track(fn()) }));
    },
    logger: {
      info: (message) => logs.info.push(String(message)),
      warn: (message) => logs.warn.push(String(message)),
      error: () => {},
    },
    get(name) {
      if (name === "settings") return settings;
      if (name === "workspaceRegistry") return { list: () => registryList };
      if (name === "agents") return { get: (id) => agents.get(id) };
      if (name === "sessions") return { get: (id) => sessions.get(id) };
      if (name === "llm") return llm;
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
    tools,
    logs,
    agents,
    sessions,
    emit,
    setWorkspaceList(list) { registryList = list; },
    dispose() {
      for (const dispose of disposers.splice(0).reverse()) {
        try { dispose(); } catch { /* already torn down */ }
      }
    },
  };
}

function baseConfig(overrides = {}) {
  const config = {
    cards: { D: "persona card D" },
    active: "D",
    sessions: {},
    workspaces: {},
    workspaceList: [],
    skipSubagents: false,
    memory: {
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
    ...overrides,
  };
  if (overrides.memory) {
    config.memory = { ...baseConfig().memory, ...overrides.memory };
  }
  return config;
}

async function boot(t, overrides = {}, options = {}) {
  const home = await mkdtemp(join(tmpdir(), "dsh-soul-md-scope-"));
  const previous = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    return rm(home, { recursive: true, force: true }).catch(() => {});
  });
  const resolved = typeof overrides === "function" ? overrides(home) : overrides;
  const config = baseConfig(resolved);
  const host = makeHost(config, options);
  const { apply } = await import("../index.js");
  apply(host.ctx, config);
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  t.after(() => host.dispose());
  return { home, host, config };
}

const agent = (id = "session-1", cwd = "C:\\work", extra = {}) => ({
  session: { id, header: { cwd, ...extra } },
});
const childAgent = (id, parentSession, cwd = "C:\\work") => agent(id, cwd, {
  origin: "subagent",
  parentSession,
});

function expectReason(promise, reason) {
  return assert.rejects(promise, (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_SCOPE");
    assert.equal(error.reason, reason);
    assert.match(error.message, new RegExp(reason));
    assert.match(error.message, /No memory was read or written/);
    return true;
  });
}

async function seedLayered(root, scope, { core, topic, topicBody } = {}) {
  await mkdir(join(root, scope, "topics"), { recursive: true });
  if (core !== undefined) await writeFile(cardCore(root, scope), core, "utf8");
  if (topic) await writeFile(cardTopic(root, scope, topic), topicBody ?? `# ${topic}\n\nbody`, "utf8");
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function treeOf(root) {
  const out = {};
  async function walk(dir, prefix = "") {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        out[`${rel}/`] = "";
        await walk(join(dir, entry.name), rel);
      } else {
        out[rel] = await readFile(join(dir, entry.name), "utf8");
      }
    }
  }
  await walk(root);
  return out;
}

test("old and new configs use one fail-closed resolver and preserve explicit global", async (t) => {
  const { host, home, config } = await boot(t, {
    cards: { D: "persona card D" },
    active: "D",
    sessions: {},
    workspaces: {},
    memory: { inject: true, layered: true, injectMaxChars: 8000, maxBytes: 1048576, order: 0.5 },
  });
  const root = memoryRoot(home);
  await seedLayered(root, "D", { core: "card D core", topic: "card-topic", topicBody: "card topic body" });
  await seedLayered(root, "global", { core: "shared core", topic: "shared-topic", topicBody: "shared topic body" });
  const actor = agent();
  const exec = { agent: actor };

  const append = await host.tools.get("memory_append").execute({ section: "old", content: "written to D" }, exec);
  assert.equal(append.scope, "D");
  assert.match(host.tools.get("memory_append").output.render({}, append)[0].text, /in scope "D"/);
  const read = await host.tools.get("memory_read").execute({ topic: "card-topic" }, exec);
  assert.equal(read.source, "D");
  assert.match(read.content, /card topic body/);
  assert.match(host.tools.get("memory_read").output.render({ topic: "card-topic" }, read)[0].text, /Memory from "D"/);
  // A resolved card keeps the documented shared read fallback.
  const sharedTopic = await host.tools.get("memory_read").execute({ topic: "shared-topic" }, exec);
  assert.equal(sharedTopic.source, "global");
  assert.match(sharedTopic.content, /shared topic body/);

  // Old config without an explicit memory.scope and without any card is no longer allowed to write global.
  config.cards = {};
  config.active = "";
  config.sessions = {};
  config.workspaces = {};
  const before = await readFile(cardCore(root, "global"), "utf8");
  assert.equal(await readdir(root).then((list) => list.includes("global")), true);
  for (const [name, args] of [
    ["memory_read", {}],
    ["memory_search", { query: "shared" }],
    ["memory_digest", {}],
    ["memory_append", { section: "new", content: "must not land in global" }],
    ["memory_rewrite", { content: "must not replace global" }],
  ]) await expectReason(host.tools.get(name).execute(args, exec), "unbound");
  assert.equal(await readFile(cardCore(root, "global"), "utf8"), before);
  assert.equal(host.sections.get("soul:memory").text({ agent: actor }), "");
  assert.equal(await host.contexts.get("soul:recall").text({ agent: actor }), "");

  // No per-call bypass parameter exists; explicit memory.scope=global is the enable path for no-card users.
  assert.equal("scope" in host.tools.get("memory_append").parameters, false);
  assert.equal("scope" in host.tools.get("memory_read").parameters, false);
  config.memory.scope = "global";
  const globalAppend = await host.tools.get("memory_append").execute({ section: "new", content: "explicit shared write" }, exec);
  assert.equal(globalAppend.scope, "global");
  assert.match(host.tools.get("memory_append").output.render({}, globalAppend)[0].text, /in scope "global"/);
  const globalRead = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(globalRead.source, "global");
  assert.match(globalRead.content, /explicit shared write/);
  assert.match(await readFile(cardCore(root, "global"), "utf8"), /explicit shared write/);
});

test("unresolved reasons are stable, distinct, and never fall through to active or another card", async (t) => {
  const reasons = new Map();
  const capture = async (promise, reason) => {
    await expectReason(promise, reason);
    reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  };

  // none: an explicit session choice wins and stops before workspace/active/global.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", W: "workspace", S: "session" },
      active: "D",
      workspaces: { "C:\\work": "W" },
      sessions: { "session-1": "none" },
    });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SECRET" });
    const exec = { agent: agent() };
    await capture(host.tools.get("memory_read").execute({}, exec), "none");
    await capture(host.tools.get("memory_append").execute({ section: "x", content: "no" }, exec), "none");
    assert.equal(existsSync(join(memoryRoot(home), "D")), false);
    assert.equal(existsSync(join(memoryRoot(home), "W")), false);
  }

  // stale card bindings: session, workspace, and active never fall through.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", W: "workspace" },
      active: "D",
      workspaces: { "C:\\work": "W" },
      sessions: { "session-1": "Gone", "session-2": "Gone" },
    });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SECRET" });
    await capture(host.tools.get("memory_read").execute({}, { agent: agent("session-1") }), "stale_card");
    await capture(host.tools.get("memory_append").execute({ section: "x", content: "no" }, { agent: agent("session-1") }), "stale_card");
    // A stale workspace binding also refuses instead of falling back to active D.
    host.ctx.get("settings").register().get().sessions = {};
    host.ctx.get("settings").register().get().workspaces = { "C:\\work": "Gone" };
    await capture(host.tools.get("memory_read").execute({}, { agent: agent("session-2") }), "stale_card");
    host.ctx.get("settings").register().get().workspaces = {};
    host.ctx.get("settings").register().get().active = "Gone";
    await capture(host.tools.get("memory_read").execute({}, { agent: agent("session-3") }), "stale_card");
    // Persona tools keep working as non-memory behavior, but cannot fall through to another card.
    const soul = await host.tools.get("soul_read").execute({}, { agent: agent("session-3") });
    assert.equal(soul.exists, false);
    assert.equal(soul.persona, "none");
    assert.equal(existsSync(join(memoryRoot(home), "D")), false);
  }

  // unbound and subagent_unbound are distinct; the child does not inherit the parent's session binding.
  {
    const { host, home } = await boot(t, {
      cards: { E: "parent card" },
      active: "",
      sessions: { parent: "E" },
      skipSubagents: false,
    });
    const parent = agent("parent");
    const child = childAgent("child", "parent");
    host.agents.set("parent", parent);
    const appended = await host.tools.get("memory_append").execute({ section: "p", content: "parent write" }, { agent: parent });
    assert.equal(appended.scope, "E");
    await capture(host.tools.get("memory_read").execute({}, { agent: agent("other") }), "unbound");
    await capture(host.tools.get("memory_read").execute({}, { agent: child }), "subagent_unbound");
    await capture(host.tools.get("memory_append").execute({ section: "c", content: "child write" }, { agent: child }), "subagent_unbound");
    assert.equal(existsSync(cardCore(memoryRoot(home), "E")), true);
    assert.equal(existsSync(join(memoryRoot(home), "global.md")), false);
    assert.equal(existsSync(join(memoryRoot(home), "global", "core.md")), false);
    assert.match(await readFile(cardCore(memoryRoot(home), "E"), "utf8"), /parent write/);
    assert.doesNotMatch(await readFile(cardCore(memoryRoot(home), "E"), "utf8"), /child write/);
  }

  // workspace path mismatch: a non-canonical key matching the cwd only by normalization is rejected.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", W: "workspace" },
      active: "D",
      workspaces: { "c:\\WORK\\": "W" },
    }, { workspaceList: [{ path: "C:\\work", title: "Work" }] });
    await capture(host.tools.get("memory_read").execute({}, { agent: agent("session-1", "C:\\work") }), "workspace_path_mismatch");
    assert.equal(existsSync(join(memoryRoot(home), "global", "core.md")), false);
  }

  // conflict: two equivalent workspace keys disagree, which is a real conflict (not normal precedence).
  {
    const { host } = await boot(t, {
      cards: { D: "default", W1: "one", W2: "two" },
      active: "D",
      workspaces: { "C:\\work": "W1", "c:\\work": "W2" },
    }, { workspaceList: [{ path: "C:\\work", title: "Work" }] });
    await capture(host.tools.get("memory_read").execute({}, { agent: agent() }), "conflict");
  }

  // reserved global card name conflicts with the shared memory scope.
  {
    const { host, home } = await boot(t, {
      cards: { global: "card called global" },
      active: "global",
    });
    await seedLayered(memoryRoot(home), "global", { core: "SHARED GLOBAL" });
    await assert.rejects(host.tools.get("memory_read").execute({}, { agent: agent() }), (error) => {
      assert.equal(error.code, "SOUL_MD_MEMORY_SCOPE");
      assert.equal(error.reason, "reserved_global");
      assert.match(error.message, /Keep the existing card and memory files/);
      assert.match(error.message, /create a new card with a different name/);
      assert.match(error.message, /Shared history is not moved or copied into the new card/);
      assert.match(error.message, /must not be treated as private persona memory/);
      assert.doesNotMatch(error.message, /\b(?:rename|delete)\b/i);
      reasons.set("reserved_global", (reasons.get("reserved_global") ?? 0) + 1);
      return true;
    });
    await capture(host.tools.get("memory_append").execute({ section: "x", content: "no" }, { agent: agent() }), "reserved_global");
    const soul = await host.tools.get("soul_read").execute({}, { agent: agent() });
    assert.equal(soul.persona, "global");
    assert.equal(soul.content, "card called global");
    assert.match(await readFile(cardCore(memoryRoot(home), "global"), "utf8"), /SHARED GLOBAL/);
  }

  assert.deepEqual([...reasons.keys()].sort(), [
    "conflict", "none", "reserved_global", "stale_card", "subagent_unbound", "unbound", "workspace_path_mismatch",
  ]);
});

test("reserved global name variants reject memory while global.md stays a distinct card scope", async (t) => {
  for (const name of ["Global", " global ", "global.", "GLOBAL.."]) {
    const { host, home } = await boot(t, {
      cards: { [name]: "card body" },
      active: name,
    });
    await seedLayered(memoryRoot(home), "global", { core: "SHARED GLOBAL" });
    const before = await treeOf(home);
    for (const [tool, args] of [
      ["memory_read", {}],
      ["memory_search", { query: "SHARED" }],
      ["memory_digest", {}],
      ["memory_append", { section: "x", content: "no" }],
      ["memory_rewrite", { content: "no" }],
    ]) {
      await assert.rejects(host.tools.get(tool).execute(args, { agent: agent() }), (error) => {
        assert.equal(error.code, "SOUL_MD_MEMORY_SCOPE");
        assert.equal(error.reason, "reserved_global");
        assert.equal(error.card, name);
        return true;
      });
    }
    const soul = await host.tools.get("soul_read").execute({}, { agent: agent() });
    assert.equal(soul.persona, name);
    assert.deepEqual(await treeOf(home), before);
  }

  // Code fact: safeMemoryName strips trailing dots/spaces, not a `.md` suffix,
  // so `global.md` is a distinct scope and must not write shared `global`.
  const { host, home } = await boot(t, {
    cards: { "global.md": "card body" },
    active: "global.md",
  });
  await seedLayered(memoryRoot(home), "global", { core: "SHARED GLOBAL" });
  const sharedBefore = await readFile(cardCore(memoryRoot(home), "global"), "utf8");
  const appended = await host.tools.get("memory_append").execute(
    { section: "x", content: "card md write" },
    { agent: agent() },
  );
  assert.equal(appended.scope, "global.md");
  assert.match(await readFile(cardCore(memoryRoot(home), "global.md"), "utf8"), /card md write/);
  assert.equal(await readFile(cardCore(memoryRoot(home), "global"), "utf8"), sharedBefore);
});

test("every rejected memory entry point is side-effect free and does not touch files", async (t) => {
  let llmCalls = 0;
  const { host, home, config } = await boot(t, (root) => ({
    cards: {},
    active: "",
    sessions: { s1: "none" },
    workspaces: {},
    memory: {
      dir: join(root, "configured-memory"),
      inject: true,
      layered: true,
      recall: "keyword",
      compactionRecall: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
  }), {
    llm: {
      async *stream() {
        llmCalls++;
        yield { type: "finish", reason: { kind: "stop" } };
      },
    },
  });
  const legacy = memoryRoot(home);
  await seedLayered(legacy, "global", { core: "legacy global", topic: "legacy-topic" });
  await seedLayered(legacy, "D", { core: "legacy D" });
  const configured = join(home, "configured-memory");
  const actor = agent("s1");
  const actorUnbound = agent("s2");
  actor.model = { current: () => ({ provider: "stub", model: "stub" }) };
  actorUnbound.model = actor.model;
  for (const subject of [actor, actorUnbound]) {
    const reason = subject === actor ? "none" : "unbound";
    const exec = { agent: subject };
    for (const [name, args] of [
      ["memory_read", { topic: "legacy-topic" }],
      ["memory_search", { query: "legacy" }],
      ["memory_digest", {}],
      ["memory_append", { section: "x", topic: "legacy-topic", content: "must not write" }],
      ["memory_rewrite", { topic: "legacy-topic", content: "must not write" }],
    ]) await expectReason(host.tools.get(name).execute(args, exec), reason);
    assert.equal(host.sections.get("soul:memory").text({ agent: subject }), "");
    assert.equal(host.sections.get("soul:persona").text({ agent: subject }), "");
    host.emit("agent/inbox/claimed", { agent: subject, message: {
      id: `m-${subject.session.id}`, source: { kind: "user" }, content: [{ type: "text", text: "legacy" }],
    }, turn: 1 });
    assert.equal(await host.contexts.get("soul:recall").text({ agent: subject }), "");
  }
  assert.equal(llmCalls, 0);
  assert.equal(existsSync(configured), false, "rejection must not create memory.dir");
  assert.equal(await readFile(cardCore(legacy, "global"), "utf8"), "legacy global");
  assert.equal(await readFile(cardTopic(legacy, "global", "legacy-topic"), "utf8"), "# legacy-topic\n\nbody");
  assert.equal(await readFile(cardCore(legacy, "D"), "utf8"), "legacy D");

  // Watch synchronous reads too: the fail-closed path must not inspect memory files at all.
  const watchedRoots = [configured, legacy].map((value) => value.toLowerCase());
  const names = ["statSync", "readFileSync", "readdirSync", "existsSync"];
  const originals = Object.fromEntries(names.map((name) => [name, fs[name]]));
  let touches = 0;
  for (const name of names) {
    fs[name] = (...args) => {
      const target = String(args[0] ?? "").toLowerCase();
      if (watchedRoots.some((root) => target.startsWith(root))) touches++;
      return originals[name](...args);
    };
  }
  syncBuiltinESMExports();
  try {
    const exec = { agent: actorUnbound };
    await expectReason(host.tools.get("memory_read").execute({}, exec), "unbound");
    await expectReason(host.tools.get("memory_append").execute({ section: "x", content: "no" }, exec), "unbound");
    host.emit("agent/inbox/claimed", { agent: actorUnbound, message: {
      id: "m-watch", source: { kind: "user" }, content: [{ type: "text", text: "legacy" }],
    }, turn: 2 });
    assert.equal(host.sections.get("soul:memory").text({ agent: actorUnbound }), "");
    assert.equal(await host.contexts.get("soul:recall").text({ agent: actorUnbound }), "");
  } finally {
    for (const name of names) fs[name] = originals[name];
    syncBuiltinESMExports();
  }
  assert.equal(touches, 0);
  assert.equal(existsSync(configured), false);

  // Explicit global is opt-in and still imports/copies legacy data only when accessed.
  config.memory.scope = "global";
  const read = await host.tools.get("memory_read").execute({}, { agent: actorUnbound });
  assert.equal(read.source, "global");
  assert.equal(read.content, "legacy global");
  assert.equal(await readFile(join(configured, "global", "core.md"), "utf8"), "legacy global");
});

test("layered reads keep documented shared fallback while writes stay on the resolved primary scope", async (t) => {
  const { host, home } = await boot(t, {
    cards: { D: "default" },
    active: "D",
  });
  const root = memoryRoot(home);
  await seedLayered(root, "D", { core: "card core", topic: "private", topicBody: "# Private\n\nD only" });
  await seedLayered(root, "global", { core: "global core", topic: "shared", topicBody: "# Shared\n\nseen by card" });
  const actor = agent();
  const exec = { agent: actor };

  const overview = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(overview.source, "D");
  assert.match(overview.content, /card core/);
  assert.match(overview.index, /`private`/);
  assert.doesNotMatch(overview.index, /`shared`/);
  const shared = await host.tools.get("memory_read").execute({ topic: "shared" }, exec);
  assert.equal(shared.source, "global");
  assert.match(shared.content, /seen by card/);

  const appended = await host.tools.get("memory_append").execute({ topic: "shared", section: "new", content: "written to D" }, exec);
  assert.equal(appended.scope, "D");
  assert.equal(appended.topic, "shared");
  assert.match(await readFile(cardTopic(root, "D", "shared"), "utf8"), /written to D/);
  assert.doesNotMatch(await readFile(cardTopic(root, "global", "shared"), "utf8"), /written to D/);
  const read = await host.tools.get("memory_read").execute({ topic: "shared" }, exec);
  assert.equal(read.source, "D");
  assert.match(read.content, /written to D/);

  const rewritten = await host.tools.get("memory_rewrite").execute({ topic: "shared", content: "# Shared\n\nrewritten on D" }, exec);
  assert.equal(rewritten.scope, "D");
  assert.match(host.tools.get("memory_rewrite").output.render({}, rewritten)[0].text, /in scope "D"/);
  const after = await host.tools.get("memory_read").execute({ topic: "shared" }, exec);
  assert.equal(after.source, "D");
  assert.match(after.content, /rewritten on D/);
  assert.match(await readFile(cardTopic(root, "global", "shared"), "utf8"), /seen by card/);
});

test("disabled memory and ancestor protection stay active in persona and explicit global modes", async (t) => {
  const { host, home } = await boot(t, {
    cards: { D: "default", E: "private" },
    active: "D",
    sessions: { parent: "E" },
    skipSubagents: false,
    memory: { disabledCards: ["E"] },
  });
  await seedLayered(memoryRoot(home), "global", { core: "GLOBAL" });
  const parent = agent("parent");
  const child = childAgent("child", "parent");
  host.agents.set("parent", parent);
  const parents = await host.tools.get("memory_read").execute({}, { agent: parent }).catch((error) => error);
  assert.equal(parents.reason, "disabled");
  assert.match(parents.message, /Memory is disabled for persona "E"/);
  await assert.rejects(host.tools.get("memory_append").execute({ section: "x", content: "no" }, { agent: child }), /Memory is disabled for persona "E"/);
  assert.equal(host.sections.get("soul:memory").text({ agent: child }), "");
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: child })).persona, "D");

  // Explicit global mode still honors the disabled card and its ancestor protection.
  const config = host.ctx.get("settings").register().get();
  config.memory.scope = "global";
  await assert.rejects(host.tools.get("memory_read").execute({}, { agent: parent }), /Memory is disabled for persona "E"/);
  await assert.rejects(host.tools.get("memory_read").execute({}, { agent: child }), /Memory is disabled for persona "E"/);
  assert.equal(existsSync(join(memoryRoot(home), "E")), false);
  assert.equal(existsSync(join(memoryRoot(home), "D")), false);
});

test("async scope or target switches cannot redirect an in-flight write", async (t) => {
  const { host, home, config } = await boot(t, (root) => ({
    cards: { D: "default" },
    active: "D",
    memory: {
      dir: join(root, "configured-memory"),
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
  }));
  const actor = agent();
  const exec = { agent: actor };

  const pendingAppend = host.tools.get("memory_append").execute({ section: "race", content: "scope switched" }, exec);
  config.memory.scope = "global";
  await expectReason(pendingAppend, "scope_changed");
  assert.equal(existsSync(join(home, "configured-memory")), false);
  const root = join(home, "configured-memory");
  assert.equal(existsSync(cardCore(root, "D")), false);
  assert.equal(existsSync(cardCore(root, "global")), false);

  // The same guard applies to rewrite and a settings switch to an unresolved target.
  const pendingRewrite = host.tools.get("memory_rewrite").execute({ content: "rewritten" }, exec);
  config.memory.scope = "persona";
  config.sessions = { [actor.session.id]: "none" };
  await expectReason(pendingRewrite, "none");
  assert.equal(existsSync(root), false);

  // Retrying with stable settings succeeds and reports the actual scope.
  config.sessions = {};
  const appended = await host.tools.get("memory_append").execute({ section: "ok", content: "stable write" }, exec);
  assert.equal(appended.scope, "D");
  assert.match(await readFile(cardCore(root, "D"), "utf8"), /stable write/);
});

test("scope_changed during in-flight append preparation must not create memory.dir or copy legacy memory", async (t) => {
  const { home, host, config } = await boot(t, (root) => ({
    cards: { D: "persona" },
    active: "D",
    memory: {
      dir: join(root, "configured"),
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
  }));
  const legacy = memoryRoot(home);
  await mkdir(join(legacy, "D", "topics"), { recursive: true });
  await writeFile(cardCore(legacy, "D"), "LEGACY D CORE", "utf8");
  await writeFile(cardTopic(legacy, "D", "t"), "LEGACY D TOPIC", "utf8");
  const before = await treeOf(home);

  const pending = host.tools.get("memory_append").execute({ section: "race", content: "late switch" }, { agent: agent() });
  // Queue the settings switch right after the async preparation starts; the
  // final validation must reject before directory creation or legacy import.
  queueMicrotask(() => { config.memory.scope = "global"; });
  await expectReason(pending, "scope_changed");
  await sleep(10);
  assert.equal(existsSync(join(home, "configured")), false, "rejected append created memory.dir");
  assert.deepEqual(await treeOf(home), before, "rejected append copied or modified memory files");
});

test("scope_changed during in-flight rewrite preparation must not create memory.dir or copy legacy memory", async (t) => {
  const { home, host, config } = await boot(t, (root) => ({
    cards: { D: "persona" },
    active: "D",
    memory: {
      dir: join(root, "configured"),
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
  }));
  const legacy = memoryRoot(home);
  await mkdir(join(legacy, "D"), { recursive: true });
  await writeFile(cardCore(legacy, "D"), "LEGACY D CORE", "utf8");
  const before = await treeOf(home);

  const pending = host.tools.get("memory_rewrite").execute({ content: "replacement" }, { agent: agent() });
  queueMicrotask(() => { config.memory.scope = "global"; });
  await expectReason(pending, "scope_changed");
  await sleep(10);
  assert.equal(existsSync(join(home, "configured")), false, "rejected rewrite created memory.dir");
  assert.deepEqual(await treeOf(home), before, "rejected rewrite copied or modified memory files");
});

test("async directory switch during append is rejected before writing either target", async (t) => {
  const { host, home, config } = await boot(t, (root) => ({
    memory: {
      dir: join(root, "memory-one"),
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
  }));
  const actor = agent();
  const pending = host.tools.get("memory_append").execute({ section: "race", content: "dir switched" }, { agent: actor });
  config.memory.dir = join(home, "memory-two");
  await expectReason(pending, "scope_changed");
  assert.equal(existsSync(join(home, "memory-one")), false);
  assert.equal(existsSync(join(home, "memory-two")), false);
});

test("memory_search, recall, injection and digest share the resolved scope without bypass", async (t) => {
  const { host, home, config } = await boot(t, {
    cards: { D: "default", E: "other" },
    active: "D",
    sessions: { "session-1": "E" },
    workspaces: { "C:\\work": "E" },
  });
  const root = memoryRoot(home);
  await seedLayered(root, "E", { core: "E core", topic: "e-topic", topicBody: "# E\n\nELECTRON note" });
  await seedLayered(root, "D", { core: "D core", topic: "d-topic", topicBody: "# D\n\nELECTRON note" });
  await seedLayered(root, "global", { core: "G core", topic: "g-topic", topicBody: "# G\n\nELECTRON note" });
  const actor = agent();
  const exec = { agent: actor };

  // Normal legal precedence: session E > workspace E > active D.
  const read = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(read.source, "E");
  assert.match(read.content, /E core/);
  assert.match(host.sections.get("soul:memory").text({ agent: actor }), /E core/);
  const search = await host.tools.get("memory_search").execute({ query: "ELECTRON" }, exec);
  assert.ok(search.matches.length > 0);
  assert.ok(search.matches.every((match) => match.source === "E" || match.source === "global"));
  assert.ok(search.matches.some((match) => match.source === "E" && match.key === "e-topic"));
  const appended = await host.tools.get("memory_append").execute({ topic: "e-topic", section: "x", content: "session E write" }, exec);
  assert.equal(appended.scope, "E");

  // Removing the session binding falls to workspace E, still not active D.
  config.sessions = {};
  const workspaceRead = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(workspaceRead.source, "E");

  // Removing the workspace binding falls to active D, proving normal precedence survives.
  config.workspaces = {};
  const activeRead = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(activeRead.source, "D");
  assert.match(activeRead.content, /D core/);
});

test("non-memory persona selection keeps baseline fallthrough while every memory entry rejects strictly", async (t) => {
  const { host, home, config } = await boot(t, {
    cards: { D: "default card", W: "workspace card" },
    active: "D",
    workspaces: { "C:\\work": "W" },
    sessions: { stale: "Gone" },
  }, { workspaceList: [{ path: "C:\\work", title: "Work" }] });
  const root = memoryRoot(home);
  await seedLayered(root, "D", { core: "D private core" });
  await seedLayered(root, "W", { core: "W private core" });
  await seedLayered(root, "global", { core: "GLOBAL SHARED" });

  const expectStrictReject = async (actor, reason) => {
    for (const [name, args] of [
      ["memory_read", {}],
      ["memory_search", { query: "private" }],
      ["memory_digest", {}],
      ["memory_append", { section: "x", content: "must not write" }],
      ["memory_rewrite", { content: "must not replace" }],
    ]) await expectReason(host.tools.get(name).execute(args, { agent: actor }), reason);
    assert.equal(host.sections.get("soul:memory").text({ agent: actor }), "");
    host.emit("agent/inbox/claimed", { agent: actor, message: {
      id: `strict-${actor.session.id}-${reason}`, source: { kind: "user" }, content: [{ type: "text", text: "private" }],
    }, turn: 1 });
    assert.equal(await host.contexts.get("soul:recall").text({ agent: actor }), "");
  };
  const soulText = (actor) => host.sections.get("soul:persona").text({ agent: actor });

  // Stale session binding: baseline non-memory selection falls through to workspace W.
  const stale = agent("stale");
  assert.match(soulText(stale), /workspace card/);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: stale })).persona, "W");
  const updated = await host.tools.get("soul_update").execute({ content: "workspace updated" }, { agent: stale });
  assert.equal(updated.persona, "W");
  assert.equal(config.cards.W, "workspace updated");
  assert.equal(config.cards.D, "default card");
  await expectStrictReject(stale, "stale_card");

  // Stale workspace binding: non-memory selection falls through to active D; memory still rejects.
  config.sessions = {};
  config.workspaces = { "C:\\work": "Gone" };
  const staleWorkspace = agent("workspace-stale");
  assert.match(soulText(staleWorkspace), /default card/);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: staleWorkspace })).persona, "D");
  await expectStrictReject(staleWorkspace, "stale_card");

  // Conflicting workspace keys: baseline exact canonical key W is used for persona, memory conflicts.
  config.workspaces = { "C:\\work": "W", "c:\\work": "D" };
  const conflict = agent("workspace-conflict");
  assert.match(soulText(conflict), /workspace updated/);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: conflict })).persona, "W");
  await expectStrictReject(conflict, "conflict");

  // Non-canonical workspace key: baseline lookup misses and falls through to active D; memory rejects mismatch.
  config.workspaces = { "c:\\WORK\\": "W" };
  const mismatch = agent("workspace-mismatch");
  assert.match(soulText(mismatch), /default card/);
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: mismatch })).persona, "D");
  await expectStrictReject(mismatch, "workspace_path_mismatch");

  // Explicit none still disables non-memory persona selection as in baseline.
  config.sessions = { "workspace-mismatch": "none" };
  assert.equal(soulText(mismatch), "");
  assert.equal((await host.tools.get("soul_read").execute({}, { agent: mismatch })).persona, "none");
  await expectStrictReject(mismatch, "none");

  // Rejected memory access never modified the seeded files.
  assert.equal(await readFile(cardCore(root, "D"), "utf8"), "D private core");
  assert.equal(await readFile(cardCore(root, "W"), "utf8"), "W private core");
  assert.equal(await readFile(cardCore(root, "global"), "utf8"), "GLOBAL SHARED");
});

test("explicit global keeps disabledCards protection through stale and conflicted bindings including ancestors", async (t) => {
  let inboxSeq = 0;
  const expectDisabled = async (host, actor, card) => {
    for (const [name, args] of [
      ["memory_read", {}],
      ["memory_search", { query: "GLOBAL" }],
      ["memory_digest", {}],
      ["memory_append", { section: "x", content: "must not write" }],
      ["memory_rewrite", { content: "must not replace" }],
    ]) await assert.rejects(host.tools.get(name).execute(args, { agent: actor }), (error) => {
      assert.equal(error.code, "SOUL_MD_MEMORY_DISABLED");
      assert.equal(error.reason, "disabled");
      assert.equal(error.card, card);
      assert.match(error.message, /Memory is disabled for persona/);
      return true;
    });
    assert.equal(host.sections.get("soul:memory").text({ agent: actor }), "");
    host.emit("agent/inbox/claimed", { agent: actor, message: {
      id: `disabled-${++inboxSeq}`, source: { kind: "user" }, content: [{ type: "text", text: "GLOBAL" }],
    }, turn: 1 });
    assert.equal(await host.contexts.get("soul:recall").text({ agent: actor }), "");
  };

  // Direct stale session falls through to disabled workspace E under the legacy card selection.
  {
    const { host, home, config } = await boot(t, {
      cards: { D: "default", E: "private" },
      active: "D",
      workspaces: { "C:\\work": "E" },
      sessions: { s1: "Gone" },
      memory: { scope: "global", disabledCards: ["E"] },
    });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SHARED" });
    const actor = agent("s1");
    await expectDisabled(host, actor, "E");
    assert.equal((await host.tools.get("soul_read").execute({}, { agent: actor })).persona, "E");
    assert.match(host.sections.get("soul:persona").text({ agent: actor }), /private/);
    // Without the disabled card, explicit global still works despite the stale binding.
    config.memory.disabledCards = [];
    const shared = await host.tools.get("memory_read").execute({}, { agent: actor });
    assert.equal(shared.source, "global");
    assert.match(shared.content, /GLOBAL SHARED/);
  }

  // Direct workspace conflict selects canonical E for legacy card selection/disabled protection.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", E: "private" },
      active: "D",
      workspaces: { "C:\\work": "E", "c:\\work": "D" },
      memory: { scope: "global", disabledCards: ["E"] },
    }, { workspaceList: [{ path: "C:\\work", title: "Work" }] });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SHARED" });
    const actor = agent("s2");
    await expectDisabled(host, actor, "E");
    assert.equal((await host.tools.get("soul_read").execute({}, { agent: actor })).persona, "E");
  }

  // Ancestor stale session resolves the parent's disabled workspace card for protection.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", E: "private" },
      active: "D",
      workspaces: { "C:\\work": "E" },
      sessions: { parent: "Gone" },
      skipSubagents: false,
      memory: { scope: "global", disabledCards: ["E"] },
    });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SHARED" });
    const parent = agent("parent", "C:\\work");
    const child = childAgent("child", "parent", "C:\\other");
    host.agents.set("parent", parent);
    await expectDisabled(host, child, "E");
    assert.equal((await host.tools.get("soul_read").execute({}, { agent: child })).persona, "D");
  }

  // Ancestor workspace conflict selects canonical E for protection while the child itself uses D.
  {
    const { host, home } = await boot(t, {
      cards: { D: "default", E: "private" },
      active: "D",
      workspaces: { "C:\\work": "E", "c:\\work": "D" },
      skipSubagents: false,
      memory: { scope: "global", disabledCards: ["E"] },
    }, { workspaceList: [{ path: "C:\\work", title: "Work" }] });
    await seedLayered(memoryRoot(home), "global", { core: "GLOBAL SHARED" });
    const parent = agent("parent", "C:\\work");
    const child = childAgent("child", "parent", "C:\\other");
    host.agents.set("parent", parent);
    await expectDisabled(host, child, "E");
    assert.equal((await host.tools.get("soul_read").execute({}, { agent: child })).persona, "D");
  }
});
