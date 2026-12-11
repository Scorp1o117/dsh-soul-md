/**
 * Configurable memory root resolution and one-time legacy import.
 *
 * `memory.dir` is a profile-level setting. Empty keeps the historical
 * `$DSH_HOME/soul-md/memory` root. Absolute values are used as configured;
 * relative values resolve against the DSH home. Every invalid value fails
 * closed: memory access throws a {@link MemoryDirError} naming the setting and
 * the resolved path instead of falling back to the default root or to global
 * memory in another directory.
 */
import { accessSync, constants, copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

/** Historical managed root below the DSH home. */
const DEFAULT_MEMORY_SUBDIR = join("soul-md", "memory");

/** A configured memory root that cannot be used safely. */
class MemoryDirError extends Error {
  /**
   * @param message - user-facing explanation naming `memory.dir` and any path.
   * @param options - `path` is the resolved directory the setting selected.
   */
  constructor(message, { path, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "MemoryDirError";
    this.code = "SOUL_MD_MEMORY_DIR";
    this.setting = "memory.dir";
    if (path !== undefined) this.path = path;
  }
}

function describeValue(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "an array";
  return `a ${typeof value}`;
}

function detailOf(error) {
  return error?.code || error?.message || String(error);
}

/**
 * Resolve the configured memory root without touching the filesystem.
 * @param configured - raw `memory.dir` value from the settings snapshot.
 * @param dshHome - resolved DSH home the relative value and default use.
 * @returns `{ dir, defaultDir, customized }` with absolute normalized paths.
 * @throws {MemoryDirError} when the value is not a string.
 */
function resolveMemoryDir(configured, dshHome) {
  const home = resolve(dshHome);
  const defaultDir = resolve(join(home, DEFAULT_MEMORY_SUBDIR));
  if (configured === undefined || (typeof configured === "string" && configured.trim() === "")) {
    return { dir: defaultDir, defaultDir, customized: false };
  }
  if (typeof configured !== "string") {
    throw new MemoryDirError(
      `soul-md: memory.dir must be a string, but the configured value is ${describeValue(configured)}. `
      + "No memory was read or written. Set memory.dir to a directory path or clear it to use the default directory.",
    );
  }
  const dir = isAbsolute(configured) ? resolve(configured) : resolve(home, configured);
  return { dir, defaultDir, customized: dir !== defaultDir };
}

/**
 * Prove that a configured root is a usable directory, creating it when absent.
 *
 * The historical default keeps its lazy creation on write; this is called only
 * for an explicitly configured root so a read also fails closed when the value
 * is unusable.
 * @param dir - absolute resolved memory root.
 * @param options - `writable` also proves write permission, for a write path.
 * @returns true when the directory was created by this call.
 * @throws {MemoryDirError} for an existing file, an unreadable path, a
 * path that cannot be created, or (when requested) a read-only path.
 */
function ensureMemoryDirectory(dir, { writable = false } = {}) {
  let stat;
  try {
    stat = statSync(dir);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      throw new MemoryDirError(
        `soul-md: memory.dir "${dir}" could not be inspected (${detailOf(error)}). `
        + "No memory was read or written; fix memory.dir in the soul-md settings.",
        { path: dir, cause: error },
      );
    }
  }
  if (stat) {
    if (!stat.isDirectory()) {
      throw new MemoryDirError(
        `soul-md: memory.dir "${dir}" is an existing file, not a directory. `
        + "No memory was read or written; choose a directory path or remove the file.",
        { path: dir },
      );
    }
  } else {
    try {
      mkdirSync(dir, { recursive: true });
    } catch (error) {
      throw new MemoryDirError(
        `soul-md: memory.dir "${dir}" could not be created (${detailOf(error)}). `
        + "No memory was read or written; choose a writable directory path.",
        { path: dir, cause: error },
      );
    }
  }
  try {
    accessSync(dir, constants.R_OK | (writable ? constants.W_OK : 0));
  } catch (error) {
    throw new MemoryDirError(
      `soul-md: memory.dir "${dir}" could not be ${writable ? "read and written" : "read"} (${detailOf(error)}). `
      + "No memory was read or written; fix memory.dir or its permissions.",
      { path: dir, cause: error },
    );
  }
  return stat === undefined;
}

function copyFileExclusive(source, target) {
  try {
    copyFileSync(source, target, constants.COPYFILE_EXCL);
  } catch (error) {
    // A concurrent writer owns the target: never overwrite newer data.
    if (error?.code !== "EEXIST") throw error;
  }
}

function topicFiles(layout, scope) {
  const dir = layout.topicsDir(scope);
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".md"))
      .map((entry) => entry.name);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return [];
    throw error;
  }
}

/**
 * Copy one scope's memory from the legacy default root into the configured
 * root, once. The import is copy-only: old files are never deleted, and an
 * existing destination scope is never touched, so newer data is never
 * overwritten by an older import.
 * @param configuredLayout - layout rooted at the configured directory.
 * @param legacyLayout - layout rooted at the historical default directory.
 * @param scopes - scopes accessed by this operation; duplicates are ignored.
 * @param logger - receives one line per imported scope.
 * @returns scope names imported by this call (empty on a repeat run).
 * @throws {MemoryDirError} when a source exists but cannot be copied.
 */
function importLegacyMemory({ configuredLayout, legacyLayout, scopes, logger = () => {} }) {
  const imported = [];
  for (const scope of new Set(scopes)) {
    if (configuredLayout.hasScopeMemory(scope)) continue;
    if (!legacyLayout.hasScopeMemory(scope)) continue;
    const targetRoot = configuredLayout.rootDir();
    const sourceRoot = legacyLayout.rootDir();
    try {
      mkdirSync(configuredLayout.scopeDir(scope), { recursive: true });
      for (const [source, target] of [
        [legacyLayout.legacyFile(scope), configuredLayout.legacyFile(scope)],
        [legacyLayout.coreFile(scope), configuredLayout.coreFile(scope)],
      ]) {
        if (existsSync(source)) copyFileExclusive(source, target);
      }
      const topics = topicFiles(legacyLayout, scope);
      if (topics.length) mkdirSync(configuredLayout.topicsDir(scope), { recursive: true });
      for (const name of topics) {
        copyFileExclusive(
          join(legacyLayout.topicsDir(scope), name),
          join(configuredLayout.topicsDir(scope), name),
        );
      }
    } catch (error) {
      throw new MemoryDirError(
        `soul-md: memory.dir "${targetRoot}" could not import existing memory for scope "${scope}" `
        + `from the legacy default "${sourceRoot}" (${detailOf(error)}). `
        + "The old files were left in place; fix memory.dir or its permissions and retry.",
        { path: targetRoot, cause: error },
      );
    }
    imported.push(scope);
    logger(
      `[soul-md] imported legacy memory for scope "${scope}" from "${sourceRoot}" to "${targetRoot}" `
      + "(copy; old files left in place)",
    );
  }
  return imported;
}

export {
  DEFAULT_MEMORY_SUBDIR,
  MemoryDirError,
  ensureMemoryDirectory,
  importLegacyMemory,
  resolveMemoryDir,
};
