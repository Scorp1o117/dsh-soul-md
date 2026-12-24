import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Context } from "@deepseek-ai/cordis";
import { SystemPrompt } from "@deepseek-ai/dsh-system-prompt";
import { ToolsService } from "@deepseek-ai/dsh-tools";
import * as nativeRegistry from "@deepseek-ai/dsh-tool-registry-native";
import * as plugin from "../index.js";

const tick = () => new Promise((resolve) => setImmediate(resolve));

/** Mount the real DSH 0.3.0 prompt/tool services and the plugin's host half. */
async function mount(t, overrides = {}) {
  const home = await mkdtemp(join(tmpdir(), "dsh-soul-md-030-"));
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  const config = {
    cards: { D: "persona card body" },
    active: "D",
    sessions: {},
    workspaces: {},
    workspaceList: [],
    memory: { inject: true, layered: true, maxBytes: 1024 * 1024, injectMaxChars: 8000, order: 0.5 },
    ...overrides,
  };
  const ctx = new Context();
  ctx.provide("sessionProjections", {
    register: () => Promise.resolve({
      dispose: async () => {},
      stateOf: () => ({ sections: [], complete: false, needsRebuild: false }),
      readerFor: () => () => ({ sections: [], complete: false, needsRebuild: false }),
    }),
  });
  ctx.provide("settings", {
    update: async (_ns, next) => { Object.assign(config, next); },
  });
  ctx.provide("workspaceRegistry", { list: () => [] });
  const forks = [];
  const dispose = async () => {
    for (const fork of forks.splice(0).reverse()) {
      try { fork.dispose(); } catch { /* already disposed */ }
    }
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(home, { recursive: true, force: true }).catch(() => {});
  };
  t.after(dispose);
  forks.push(ctx.plugin(SystemPrompt, { includeHarnessIdentity: false }));
  await tick();
  forks.push(ctx.plugin(ToolsService, {}));
  await tick();
  forks.push(ctx.plugin(nativeRegistry, {}));
  await tick();
  assert.ok(ctx.systemPrompt, "real DSH 0.3.0 SystemPrompt must activate");
  assert.ok(ctx.tools, "real DSH 0.3.0 ToolsService must activate");
  forks.push(ctx.plugin({ name: plugin.name, apply: plugin.apply, inject: plugin.inject }, config));
  await tick();
  await tick();
  return { ctx, config, home };
}

test("the host half registers all persona and memory tools with the real 0.3.0 tool registry", async (t) => {
  const { ctx } = await mount(t);
  const names = ctx.tools.getAll().map((tool) => tool.name);
  for (const name of [
    "soul_read", "soul_update", "memory_append", "memory_read",
    "memory_search", "memory_rewrite", "memory_digest",
  ]) {
    assert.ok(names.includes(name), `missing registered tool ${name}: ${names.join(", ")}`);
    assert.notEqual(ctx.tools.get(name), undefined);
  }
});

test("persona tools read and update cards and memory tools write under the real 0.3.0 services", async (t) => {
  const { ctx, config } = await mount(t);
  const agent = { session: { id: "session-1", header: { cwd: "/workspace" } } };
  assert.deepEqual(await ctx.tools.get("soul_read").execute({}, { agent }),
    { exists: true, persona: "D", content: "persona card body" });

  const updated = await ctx.tools.get("soul_update").execute({ content: "updated persona" }, { agent });
  assert.equal(updated.persona, "D");
  assert.equal(config.cards.D, "updated persona");
  assert.equal((await ctx.tools.get("soul_read").execute({}, { agent })).content, "updated persona");

  const appended = await ctx.tools.get("memory_append").execute({ section: "note", content: "remember this" }, { agent });
  assert.equal(appended.scope, "D");
  const read = await ctx.tools.get("memory_read").execute({}, { agent });
  assert.match(read.content, /remember this/);
});

test("real 0.3.0 prompt assembly includes the persona and memory sections", async (t) => {
  const { ctx } = await mount(t);
  const agent = { session: { id: "session-1", header: { cwd: "/workspace" } } };
  const assembly = await ctx.systemPrompt.assemble({ agent });
  const persona = assembly.sections.find((section) => section.name === "soul:persona");
  const memory = assembly.sections.find((section) => section.name === "soul:memory");
  assert.equal(persona?.text, "persona card body");
  assert.ok(memory, "memory section must be registered");
});
