import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  DEFAULT_MEMORY_SUBDIR,
  ensureMemoryDirectory,
  importLegacyMemory,
  resolveMemoryDir,
} from "../memory-dir.js";
import { createMemoryLayout } from "../memory-layout.js";

const readText = (file) => {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
};

async function home(t, prefix = "dsh-soul-md-dir-") {
  const dir = await mkdtemp(join(tmpdir(), prefix));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("memory.dir resolves default, blank, absolute and relative values", async (t) => {
  const root = await home(t);
  const expectedDefault = join(root, DEFAULT_MEMORY_SUBDIR);

  assert.deepEqual(resolveMemoryDir(undefined, root), {
    dir: expectedDefault, defaultDir: expectedDefault, customized: false,
  });
  assert.equal(resolveMemoryDir("", root).dir, expectedDefault);
  assert.equal(resolveMemoryDir("   ", root).dir, expectedDefault);

  const absolute = join(root, "absolute-memory");
  assert.deepEqual(resolveMemoryDir(absolute, root), {
    dir: absolute, defaultDir: expectedDefault, customized: true,
  });
  assert.equal(resolveMemoryDir("relative/memory", root).dir, join(root, "relative", "memory"));
  assert.equal(resolveMemoryDir("./relative/../memory", root).dir, join(root, "memory"));
});

test("a non-string memory.dir fails closed and names the setting", async (t) => {
  const root = await home(t);
  for (const value of [42, null, true, ["memory"]]) {
    assert.throws(() => resolveMemoryDir(value, root), (error) => {
      assert.equal(error.code, "SOUL_MD_MEMORY_DIR");
      assert.equal(error.setting, "memory.dir");
      assert.match(error.message, /memory\.dir/);
      assert.match(error.message, /must be a string/);
      assert.match(error.message, /No memory was read or written/);
      return true;
    });
  }
});

test("a configured path that is a file is rejected before any access", async (t) => {
  const root = await home(t);
  const file = join(root, "memory-file");
  await writeFile(file, "not a directory", "utf8");

  assert.throws(() => ensureMemoryDirectory(file), (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_DIR");
    assert.equal(error.path, file);
    assert.match(error.message, /memory\.dir/);
    assert.match(error.message, /existing file, not a directory/);
    assert.ok(error.message.includes(file));
    return true;
  });
});

test("an uncreatable configured path reports the setting and path", async (t) => {
  const root = await home(t);
  const blocker = join(root, "blocker");
  await writeFile(blocker, "regular file", "utf8");
  const dir = join(blocker, "memory");

  assert.throws(() => ensureMemoryDirectory(dir), (error) => {
    assert.equal(error.code, "SOUL_MD_MEMORY_DIR");
    assert.equal(error.path, dir);
    assert.match(error.message, /memory\.dir/);
    assert.ok(error.message.includes(dir));
    assert.match(error.message, /No memory was read or written/);
    return true;
  });
});

test("importLegacyMemory copies every artifact once and never overwrites newer data", async (t) => {
  const root = await home(t);
  const legacyRoot = join(root, DEFAULT_MEMORY_SUBDIR);
  const configuredRoot = join(root, "configured-memory");
  await mkdir(join(legacyRoot, "D", "topics"), { recursive: true });
  await mkdir(join(legacyRoot, "global"), { recursive: true });
  await writeFile(join(legacyRoot, "D", "core.md"), "legacy D core", "utf8");
  await writeFile(join(legacyRoot, "D", "topics", "topic.md"), "legacy D topic", "utf8");
  await writeFile(join(legacyRoot, "D.md"), "legacy single file", "utf8");
  await writeFile(join(legacyRoot, "global", "core.md"), "legacy global core", "utf8");

  const configuredLayout = createMemoryLayout(configuredRoot, readText);
  const legacyLayout = createMemoryLayout(legacyRoot, readText);
  const messages = [];
  const imported = importLegacyMemory({
    configuredLayout,
    legacyLayout,
    scopes: ["D", "global", "D"],
    logger: (message) => messages.push(message),
  });

  assert.deepEqual(imported, ["D", "global"]);
  assert.equal(messages.length, 2);
  assert.match(messages[0], /imported legacy memory for scope "D"/);
  assert.match(messages[0], /copy; old files left in place/);
  assert.equal(readText(join(configuredRoot, "D", "core.md")), "legacy D core");
  assert.equal(readText(join(configuredRoot, "D", "topics", "topic.md")), "legacy D topic");
  assert.equal(readText(join(configuredRoot, "D.md")), "legacy single file");
  assert.equal(readText(join(configuredRoot, "global", "core.md")), "legacy global core");
  // The import is copy-only.
  assert.equal(readText(join(legacyRoot, "D", "core.md")), "legacy D core");
  assert.equal(readText(join(legacyRoot, "D", "topics", "topic.md")), "legacy D topic");
  assert.equal(readText(join(legacyRoot, "D.md")), "legacy single file");

  // Later writes make the configured scope newer than the legacy tree.
  await writeFile(join(configuredRoot, "D", "core.md"), "newer configured core", "utf8");
  await writeFile(join(configuredRoot, "global", "core.md"), "newer configured global", "utf8");
  const second = importLegacyMemory({
    configuredLayout: createMemoryLayout(configuredRoot, readText),
    legacyLayout: createMemoryLayout(legacyRoot, readText),
    scopes: ["D", "global"],
    logger: (message) => messages.push(message),
  });
  assert.deepEqual(second, []);
  assert.equal(messages.length, 2, "a repeat run must not log another import");
  assert.equal(readText(join(configuredRoot, "D", "core.md")), "newer configured core");
  assert.equal(readText(join(configuredRoot, "global", "core.md")), "newer configured global");
  assert.deepEqual(await readdir(join(configuredRoot, "D", "topics")), ["topic.md"]);
});

test("a scope with any memory in the configured root is left alone", async (t) => {
  const root = await home(t);
  const legacyRoot = join(root, DEFAULT_MEMORY_SUBDIR);
  const configuredRoot = join(root, "configured-memory");
  await mkdir(join(legacyRoot, "D"), { recursive: true });
  await writeFile(join(legacyRoot, "D", "core.md"), "legacy core", "utf8");
  await mkdir(join(configuredRoot, "D", "topics"), { recursive: true });
  await writeFile(join(configuredRoot, "D", "topics", "own.md"), "configured topic", "utf8");

  const imported = importLegacyMemory({
    configuredLayout: createMemoryLayout(configuredRoot, readText),
    legacyLayout: createMemoryLayout(legacyRoot, readText),
    scopes: ["D"],
  });
  assert.deepEqual(imported, []);
  assert.equal(existsSync(join(configuredRoot, "D", "core.md")), false);
  assert.equal(readText(join(configuredRoot, "D", "topics", "own.md")), "configured topic");
});

test("the default root never imports onto itself", async (t) => {
  const root = await home(t);
  const legacyRoot = join(root, DEFAULT_MEMORY_SUBDIR);
  await mkdir(join(legacyRoot, "D"), { recursive: true });
  await writeFile(join(legacyRoot, "D", "core.md"), "resident", "utf8");
  const imported = importLegacyMemory({
    configuredLayout: createMemoryLayout(legacyRoot, readText),
    legacyLayout: createMemoryLayout(legacyRoot, readText),
    scopes: ["D"],
  });
  assert.deepEqual(imported, []);
  assert.equal(readText(join(legacyRoot, "D", "core.md")), "resident");
});
