import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

/**
 * Minimal host stand-in: prompt sections, registered tools, settings scope,
 * workspace registry, and captured logger lines. Memory roots are read from
 * `DSH_HOME`, which each test points at a throwaway directory.
 */
function makeHost(config) {
  const sections = new Map();
  const tools = new Map();
  const listeners = new Map();
  const disposers = [];
  const logs = { info: [], warn: [] };
  const track = (result) => {
    if (typeof result === "function") disposers.push(result);
    return () => {};
  };
  const settings = {
    register: () => ({ get: () => config }),
    update: async () => {},
  };
  const ctx = {
    systemPrompt: {
      section(spec) {
        sections.set(spec.name, spec);
        return () => sections.delete(spec.name);
      },
      context(spec) {
        sections.set(spec.name, spec);
        return () => sections.delete(spec.name);
      },
    },
    effect: (fn) => track(fn()),
    on(name, listener) {
      listeners.set(name, listener);
      return () => listeners.delete(name);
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
    tools,
    logs,
    dispose() {
      for (const dispose of disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch {
          /* already torn down */
        }
      }
    },
  };
}

function baseConfig(overrides = {}) {
  return {
    cards: { D: "persona card" },
    active: "D",
    sessions: {},
    workspaces: {},
    workspaceList: [],
    skipSubagents: false,
    memory: {
      dir: "",
      inject: true,
      layered: true,
      injectMaxChars: 8000,
      maxBytes: 1048576,
      order: 0.5,
    },
    ...overrides,
  };
}

const agent = { session: { id: "session-1", header: { cwd: "C:\\work" } } };
const exec = { agent };
const defaultMemory = (home) => join(home, "soul-md", "memory");

async function boot(t, overrides = {}) {
  const home = await mkdtemp(join(tmpdir(), "dsh-soul-md-confdir-"));
  const previous = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previous;
    return rm(home, { recursive: true, force: true }).catch(() => {});
  });

  const resolved = typeof overrides === "function" ? overrides(home) : overrides;
  const config = baseConfig(resolved);
  const host = makeHost(config);
  const { apply } = await import("../index.js");
  apply(host.ctx, config);
  await new Promise((resolve) => setImmediate(resolve));
  t.after(() => host.dispose());
  return { home, host, config };
}

test("an absolute memory.dir reads and writes only the configured root", async (t) => {
  const { home, host } = await boot(t, (root) => ({
    memory: { ...baseConfig().memory, dir: join(root, "absolute-memory") },
  }));

  const appended = await host.tools.get("memory_append").execute({
    section: "decision", content: "remember the configured root",
  }, exec);
  assert.equal(appended.scope, "D");

  const file = join(home, "absolute-memory", "D", "core.md");
  assert.match(await readFile(file, "utf8"), /remember the configured root/);
  assert.equal(existsSync(join(defaultMemory(home), "D", "core.md")), false);
  const read = await host.tools.get("memory_read").execute({}, exec);
  assert.match(read.content, /remember the configured root/);
  assert.equal(read.source, "D");
  assert.match(host.sections.get("soul:memory").text({ agent }), /remember the configured root/);
});

test("a relative memory.dir resolves under DSH_HOME", async (t) => {
  const { home, host } = await boot(t, {
    memory: { ...baseConfig().memory, dir: "relative-memory" },
  });
  await host.tools.get("memory_append").execute({
    section: "relative", content: "resolved below the DSH home",
  }, exec);
  const file = join(home, "relative-memory", "D", "core.md");
  assert.match(await readFile(file, "utf8"), /resolved below the DSH home/);
  assert.equal(existsSync(join(defaultMemory(home), "D", "core.md")), false);
});

test("an invalid configured root refuses every memory tool and never falls back", async (t) => {
  const { home, host } = await boot(t, (root) => {
    const blocked = join(root, "memory-is-a-file");
    // The plugin validates and creates an explicitly configured root during
    // apply; place the file first so apply observes the invalid shape.
    writeFileSync(blocked, "not a directory", "utf8");
    return { memory: { ...baseConfig().memory, dir: blocked } };
  });
  const blocked = join(home, "memory-is-a-file");

  await mkdir(join(defaultMemory(home), "D"), { recursive: true });
  await writeFile(join(defaultMemory(home), "D", "core.md"), "legacy default body", "utf8");

  const refusal = (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_DIR");
    assert.equal(error.setting, "memory.dir");
    assert.match(error.message, /memory\.dir/);
    assert.ok(error.message.includes(blocked));
    return true;
  };

  await assert.rejects(host.tools.get("memory_read").execute({}, exec), refusal);
  await assert.rejects(host.tools.get("memory_append").execute({
    section: "x", content: "must not be written",
  }, exec), refusal);
  await assert.rejects(host.tools.get("memory_rewrite").execute({
    content: "must not be written",
  }, exec), refusal);
  await assert.rejects(host.tools.get("memory_search").execute({
    query: "legacy",
  }, exec), refusal);
  assert.throws(() => host.sections.get("soul:memory").text({ agent }), refusal);

  // The legacy default directory was only read for the fixture; no tool wrote
  // to it and no configured-root file appeared.
  assert.equal(await readFile(join(defaultMemory(home), "D", "core.md"), "utf8"), "legacy default body");
});

test("a non-string memory.dir refuses memory access instead of using the default", async (t) => {
  const { home, host } = await boot(t, {
    memory: { ...baseConfig().memory, dir: 42 },
  });
  const refusal = (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_DIR");
    assert.match(error.message, /memory\.dir must be a string/);
    return true;
  };
  await assert.rejects(host.tools.get("memory_read").execute({}, exec), refusal);
  await assert.rejects(host.tools.get("memory_append").execute({
    section: "x", content: "nope",
  }, exec), refusal);
  assert.equal(existsSync(join(defaultMemory(home), "D")), false);
});

test("the legacy default is copied once on first read, without deleting or overwriting", async (t) => {
  const { home, host } = await boot(t, (root) => ({
    memory: { ...baseConfig().memory, dir: join(root, "configured-memory") },
  }));
  const configured = join(home, "configured-memory");
  const legacy = defaultMemory(home);
  await mkdir(join(legacy, "D", "topics"), { recursive: true });
  await mkdir(join(legacy, "global"), { recursive: true });
  await writeFile(join(legacy, "D", "core.md"), "legacy card core", "utf8");
  await writeFile(join(legacy, "D", "topics", "topic.md"), "legacy topic", "utf8");
  await writeFile(join(legacy, "global", "core.md"), "legacy global core", "utf8");

  const read = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(read.content, "legacy card core");
  assert.match(read.index, /`topic` — topic：legacy topic/);
  assert.equal(await readFile(join(configured, "D", "core.md"), "utf8"), "legacy card core");
  assert.equal(await readFile(join(configured, "D", "topics", "topic.md"), "utf8"), "legacy topic");
  assert.equal(await readFile(join(configured, "global", "core.md"), "utf8"), "legacy global core");
  // Copy, not move.
  assert.equal(await readFile(join(legacy, "D", "core.md"), "utf8"), "legacy card core");
  assert.equal(await readFile(join(legacy, "global", "core.md"), "utf8"), "legacy global core");
  assert.ok(host.logs.info.some((line) => /imported legacy memory for scope "D"/.test(line)
    && /copy; old files left in place/.test(line)));

  // A later write goes to the configured copy, and further reads do not import
  // again or restore older data over it.
  await host.tools.get("memory_append").execute({ section: "new", content: "newer entry" }, exec);
  await writeFile(join(configured, "global", "core.md"), "newer configured global", "utf8");
  const second = await host.tools.get("memory_read").execute({}, exec);
  assert.match(second.content, /legacy card core/);
  assert.match(second.content, /newer entry/);
  assert.equal((second.content.match(/newer entry/g) ?? []).length, 1);
  const globalRead = await host.tools.get("memory_read").execute({ topic: "" }, exec);
  assert.match(globalRead.content, /legacy card core/);
  assert.equal(await readFile(join(configured, "global", "core.md"), "utf8"), "newer configured global");
  assert.equal(await readFile(join(legacy, "D", "core.md"), "utf8"), "legacy card core", "legacy files stay untouched");
});

test("a first write imports legacy memory before appending so nothing is lost", async (t) => {
  const { home, host } = await boot(t, (root) => ({
    memory: { ...baseConfig().memory, dir: join(root, "configured-memory") },
  }));
  const legacy = defaultMemory(home);
  await mkdir(join(legacy, "D"), { recursive: true });
  await writeFile(join(legacy, "D", "core.md"), "legacy card core", "utf8");

  await host.tools.get("memory_append").execute({ section: "new", content: "appended after import" }, exec);
  const text = await readFile(join(home, "configured-memory", "D", "core.md"), "utf8");
  assert.match(text, /legacy card core/);
  assert.match(text, /appended after import/);
  assert.equal(await readFile(join(legacy, "D", "core.md"), "utf8"), "legacy card core");
});

test("single-file memory under a configured root imports and appends its legacy file", async (t) => {
  const { home, host } = await boot(t, (root) => ({
    memory: { ...baseConfig().memory, dir: join(root, "configured-memory"), layered: false },
  }));
  const legacy = defaultMemory(home);
  await mkdir(legacy, { recursive: true });
  await writeFile(join(legacy, "D.md"), "legacy single file", "utf8");

  await host.tools.get("memory_append").execute({ section: "new", content: "single-file append" }, exec);
  const file = join(home, "configured-memory", "D.md");
  const text = await readFile(file, "utf8");
  assert.match(text, /legacy single file/);
  assert.match(text, /single-file append/);
  assert.equal(await readFile(join(legacy, "D.md"), "utf8"), "legacy single file");
  const read = await host.tools.get("memory_read").execute({}, exec);
  assert.match(read.content, /single-file append/);
});

test("card reads still fall back to global memory inside the configured root", async (t) => {
  const { home, host } = await boot(t, (root) => ({
    memory: { ...baseConfig().memory, dir: join(root, "configured-memory") },
  }));
  const configured = join(home, "configured-memory");
  await mkdir(join(configured, "global"), { recursive: true });
  await writeFile(join(configured, "global", "core.md"), "shared configured memory", "utf8");

  const read = await host.tools.get("memory_read").execute({}, exec);
  assert.equal(read.source, "global");
  assert.equal(read.content, "shared configured memory");
});
