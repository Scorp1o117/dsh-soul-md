/**
 * dsh-soul-md — soul.md-style persona + long-term memory for DeepSeek Harness.
 *
 * PLUGIN-MANAGED (v0.5.0): the user never touches file paths. Persona cards
 * live in the `soul-md` settings namespace as `cards: { name -> markdown }`
 * plus an `active` default and a per-session `sessions` map; the settings
 * page offers a simple name + content form. Memory files are managed by the
 * plugin under `$DSH_HOME/soul-md/memory/` by default, or under the configured
 * `memory.dir` root (`global.md` plus one file per card); directories and
 * files are created on demand. `memory.dir` is resolved from profile settings
 * because this host exposes no per-workspace/project settings seam.
 *
 * Resolution per prompt assembly:
 *   persona: session choice (chat switcher) > workspace mapping > active default card > none
 *   memory (default persona scope): requires a resolved card; unresolved personas
 *     reject every memory read/write instead of falling back to global memory.
 *     Explicit memory.scope = "global" uses shared global memory only.
 *   Resolved-card reads: card memory first, then the documented global fallback.
 *
 * Workspace personas: the settings page assigns a card per workspace
 * (host-published `workspaceList` from the durable workspace registry); the
 * mapping is keyed by workspace path and resolved from the session's cwd.
 *
 * The `soul:persona` / `soul:memory` sections use FUNCTION text, which
 * dsh-system-prompt evaluates on every assembly with the agent context —
 * switching applies from the next turn, no restart, no watchers.
 *
 * GROWTH TOOLS: `soul_read` / `soul_update` read/rewrite the card ACTIVE for
 * the calling agent; `memory_append` / `memory_read` / `memory_rewrite`
 * operate on the agent's memory scope. The descriptions encourage the agent
 * to record what it learns and to fold stable traits into its persona.
 *
 * Legacy fields (`path`, `personas`, `roster`, `memory.path`, …) are kept in
 * the schema as no-ops so old composition entries and settings keep
 * validating; on first run the plugin imports the old `path` card and the
 * old memory file into the managed store.
 */
import { appendFileSync, mkdirSync, readFileSync, statSync, watch, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { isAbsolute, join, dirname } from "node:path";
import z from "@deepseek-ai/schemastery";
import { resolveDshHome } from "@deepseek-ai/dsh-home-paths";
import { defineTool } from "@deepseek-ai/dsh-tools";
import { createMemoryLayout, normalizeMemoryTopic, retainMemoryEnds, safeMemoryName, stripTopicIndex } from "./memory-layout.js";
import { DEFAULT_MEMORY_SUBDIR, ensureMemoryDirectory, importLegacyMemory, resolveMemoryDir } from "./memory-dir.js";
import { DIGEST, DIGEST_INSTRUCTIONS, parseDigestOutput, renderDigestTranscript } from "./digest.js";
import { isDelegatedChild, skipsSubagentSections } from "./subagents.js";
import { boundedInteger, renderRecall, searchTopics } from "./memory-recall.js";

/** Cordis plugin name. */
const name = "soul-md";
/** Services this plugin needs injected from the host tree. */
const inject = ["systemPrompt", "tools"];
/** Settings namespace owned by this plugin (Web UI settings section). */
const NS = "soul-md";

/** Section names; deliberately distinct from the registry-owned `deployment:persona`. */
const SECTION_PERSONA = "soul:persona";
const SECTION_MEMORY = "soul:memory";
const SECTION_RECALL = "soul:recall";
const RECALL_VARIABLE = "soul_md_recall";
/** Back-compat export name for the persona section. */
const SECTION_NAME = SECTION_PERSONA;

/** Session-choice value that disables the persona for that session. */
const CHOICE_NONE = "none";

/** Stable error code for unresolved/refused memory scope resolution. */
const MEMORY_SCOPE_CODE = "SOUL_MD_MEMORY_SCOPE";
/** Stable error code for a card whose memory is disabled. */
const MEMORY_DISABLED_CODE = "SOUL_MD_MEMORY_DISABLED";

/**
 * A memory access refusal caused by persona/scope resolution. Errors carry a
 * stable `reason` so callers and the UI can distinguish none, stale bindings,
 * real conflicts, workspace path mismatches, subagent unbinding and unbound
 * sessions without parsing prose.
 */
class MemoryScopeError extends Error {
  constructor(reason, message, details = {}) {
    super(message);
    this.name = "MemoryScopeError";
    this.code = MEMORY_SCOPE_CODE;
    this.reason = reason;
    this.setting = "memory.scope";
    if (details.source !== undefined) this.source = details.source;
    if (details.card !== undefined) this.card = details.card;
    if (details.cards !== undefined) this.cards = [...details.cards];
    if (details.configuredPath !== undefined) this.configuredPath = details.configuredPath;
    if (details.workspacePath !== undefined) this.workspacePath = details.workspacePath;
  }
}

/** Memory is disabled for a resolved card or one of its delegated ancestors. */
class MemoryDisabledError extends Error {
  constructor(card) {
    super(`Memory is disabled for persona ${JSON.stringify(card)}; enable it in the plugin settings.`);
    this.name = "MemoryDisabledError";
    this.code = MEMORY_DISABLED_CODE;
    this.reason = "disabled";
    this.setting = "memory.disabledCards";
    this.card = card;
  }
}

/** Card names share the memory path namespace; `global` is the shared scope. */
const isReservedGlobalCardName = (name) => {
  const value = String(name ?? "").trim();
  if (!value) return false;
  return value.toLowerCase() === "global" || safeMemoryName(value).toLowerCase() === "global";
};

const themeColor = z.string().pattern(/^#[0-9a-f]{6}$/i);
const customTheme = z.object({
  version: z.const(1),
  name: z.string().pattern(/^[^\u0000-\u001f\u007f]{1,48}$/),
  base: z.union([z.const("light"), z.const("dark")]),
  colors: z.object({
    background: themeColor, surface: themeColor, text: themeColor, muted: themeColor,
    border: themeColor, selection: themeColor, primary: themeColor, focus: themeColor,
  }),
});

/** Runtime schema for the soul-md row. */
const Config = z.object({
  // ── v0.5: plugin-managed persona cards ───────────────────────────────────
  /** Persona cards: card name -> markdown content. */
  cards: z.dict(z.string(), z.string()).default({}),
  /** Optional cover preset IDs or compact image data URLs, indexed by card name. */
  cardCovers: z.dict(z.string(), z.string()).default({}),
  /**
   * 角色卡封面版式：landscape 为横版（默认，老设置升级后画面不变），
   * portrait 为竖版 3:4。只改卡片框型，不改已保存的封面图。
   */
  cardLayout: z.union([z.const("landscape"), z.const("portrait")]).default("landscape"),
  /** Default card name (used when the session has no explicit choice). */
  active: z.string().default(""),
  /** Per-session choice: sessionId -> card name, "none", or "" (follow default). */
  sessions: z.dict(z.string(), z.string()).default({}),
  /** Show the session persona selector in the conversation header. */
  showPersonaSwitcher: z.boolean().default(true),
  /** Appearance is shared by both Soul MD entry points. Older settings follow the host. */
  appearance: z.object({
    selection: z.string().pattern(/^(host|light|dark|custom:[^\u0000-\u001f\u007f]{1,48})$/).default("host"),
    themes: z.array(customTheme).max(12).default([]),
  }),
  /** Per-workspace choice: workspace path -> card name, "none", or "" (follow default). */
  workspaces: z.dict(z.string(), z.string()).default({}),
  /** Read-only workspace list (path + title), maintained by the host for the UI. */
  workspaceList: z.array(z.object({
    path: z.string(),
    title: z.string(),
  })).default([]),
  // ── long-term memory (plugin-managed files, no user-visible paths) ───────
  memory: z.object({
    /**
     * Memory root. Empty keeps `$DSH_HOME/soul-md/memory`; absolute values are
     * used as-is and relative values resolve under `$DSH_HOME`. An invalid
     * value stops memory access instead of falling back.
     */
    dir: z.string().default(""),
    /** `memory_append` / `memory_rewrite` refuse to grow a file beyond this size (bytes). */
    maxBytes: z.number().default(1024 * 1024),
    /** Also render the memory file as a `soul:memory` system-prompt section. */
    inject: z.boolean().default(true),
    /** Persona cards that cannot inject or use long-term memory. */
    disabledCards: z.array(z.string()).default([]),
    /**
     * Default "persona" requires a resolved persona card and fails closed when
     * unresolved (including no-card sessions). Explicit "global" opts into the
     * shared global memory files without persona resolution.
     */
    scope: z.union([z.const("persona"), z.const("global")]).default("persona"),
    /** Progressive disclosure: core.md is injected; topics/*.md become an index. */
    layered: z.boolean().default(true),
    /** Give core.md its own injection budget in layered mode. */
    coreSeparate: z.boolean().default(false),
    coreInjectMaxChars: z.number().default(8000),
    /** Cap for the injected memory section (chars, from the file head). */
    injectMaxChars: z.number().default(8000),
    /** Surface relevant topic summaries from the second user message. */
    recall: z.union([z.const("off"), z.const("keyword")]).default("keyword"),
    /** Keep changing recall after the stable prompt, or use the legacy system section. */
    recallPlacement: z.union([z.const("context"), z.const("system")]).default("context"),
    /** Hide the full injected index only while keyword recall is on. */
    indexMode: z.union([z.const("all"), z.const("recall")]).default("all"),
    recallMaxTopics: z.number().default(5),
    recallMaxChars: z.number().default(1600),
    /** Restore descriptors for topics consulted this session after compaction. */
    compactionRecall: z.boolean().default(true),
    /** Prompt section order for the injected memory section. */
    order: z.number().default(0.5),
    // ── legacy (kept for schema compatibility; ignored) ──────────────────
    path: z.string().default(""),
    workspaceFile: z.string().default(""),
  }),
  // ── legacy fields (kept so old composition entries/settings validate) ────
  /** Legacy global card file (v0.2–v0.4); imported into `cards` once on first run. */
  path: z.string().default(""),
  fallback: z.string().default(""),
  order: z.number().default(0),
  complete: z.boolean().default(false),
  /** Opt back into host prompt-variable interpolation for persona and memory text. */
  allowTemplates: z.boolean().default(false),
  watch: z.boolean().default(true),
  debounceMs: z.number().default(300),
  /** Keep delegated child prompts focused; their memory tools retain their scope. */
  skipSubagents: z.boolean().default(true),
  soulMaxBytes: z.number().default(64 * 1024),
  personas: z.object({
    dir: z.string().default(""),
    workspaceFile: z.string().default(".dsh-persona.md"),
  }),
  roster: z.array(z.object({
    key: z.string(),
    label: z.string(),
    kind: z.string(),
  })).default([]),
}).volatile();

function apply(ctx, config) {
  let sourceGetter = null;
  /** mtime-keyed text cache for memory files; steady sections stay byte-identical. */
  const fileCache = new Map();
  /** Workspace canonical-path index (lowercased cwd -> canonical path from the registry). */
  let wsPathIndex = new Map();
  /** Workspace-list publish state (declared early: onChange below references it). */
  let lastWsJson = "";
  let wsTimer = undefined;
  let wsWatcher = undefined;

  const cfg = () => (sourceGetter ? sourceGetter() : typeof config.get === "function" ? config.get() : config);
  const layeredEnabled = (c = cfg()) => c.memory?.layered !== false;
  const separateCore = (c = cfg()) => layeredEnabled(c) && c.memory?.coreSeparate === true;
  const recallMode = (c = cfg()) => c.memory?.recall ?? "keyword";
  const recoveryEnabled = (c = cfg()) => c.memory?.compactionRecall !== false;

  /** Synchronous mtime-cached read; null when missing/unreadable. */
  const readCached = (file) => {
    try {
      const st = statSync(file);
      const hit = fileCache.get(file);
      if (hit && hit.mtimeMs === st.mtimeMs) return hit.text;
      const text = readFileSync(file, "utf8");
      fileCache.set(file, { mtimeMs: st.mtimeMs, text });
      return text;
    } catch {
      return null;
    }
  };

  const sessionIdOf = (agent) => {
    try {
      const id = agent?.session?.id;
      return typeof id === "string" && id.length > 0 ? id : null;
    } catch {
      return null;
    }
  };

  const workspaceDirOf = (agent) => {
    try {
      const cwd = agent?.session?.header?.cwd;
      return typeof cwd === "string" && cwd.length > 0 ? cwd : null;
    } catch {
      return null;
    }
  };

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const cardsOf = (c) => (c?.cards && typeof c.cards === "object" ? c.cards : {});
  const cardExists = (c, name) => typeof name === "string" && name.length > 0 && hasOwn(cardsOf(c), name);

  const normalizeWorkspaceKey = (value) => {
    let path = String(value ?? "").trim().replace(/\\/g, "/").replace(/\/+/g, "/");
    if (path.length > 1) path = path.replace(/\/+$/, "");
    return path.toLowerCase();
  };

  /** Resolve a workspace choice, keeping canonical path mismatches and duplicate conflicts distinct. */
  const resolveWorkspaceBinding = (c, cwd) => {
    const workspaces = c?.workspaces && typeof c.workspaces === "object" ? c.workspaces : {};
    const entries = Object.entries(workspaces).filter(([, value]) => typeof value === "string" && value !== "");
    const lowerCwd = String(cwd).toLowerCase();
    let canonical = wsPathIndex.get(lowerCwd);
    if (!canonical && Array.isArray(c?.workspaceList)) {
      const hit = c.workspaceList.find((entry) => typeof entry?.path === "string" && entry.path.toLowerCase() === lowerCwd);
      if (hit) canonical = hit.path;
    }
    const exactKey = canonical ?? cwd;
    const cwdNorm = normalizeWorkspaceKey(cwd);
    const canonicalNorm = canonical ? normalizeWorkspaceKey(canonical) : null;
    const matches = entries.filter(([key]) => {
      const norm = normalizeWorkspaceKey(key);
      return norm === cwdNorm || (canonicalNorm !== null && norm === canonicalNorm);
    });
    const exact = entries.find(([key]) => key === exactKey);
    if (exact) {
      const disagreeing = matches.filter(([key, value]) => key !== exactKey && value !== exact[1]);
      if (disagreeing.length) {
        return {
          kind: "conflict",
          source: "workspace",
          cards: [exact[1], ...new Set(disagreeing.map(([, value]) => value))],
          workspacePath: canonical ?? cwd,
        };
      }
      return { kind: "value", value: exact[1] };
    }
    if (!matches.length) return { kind: "no_match" };
    const values = [...new Set(matches.map(([, value]) => value))];
    if (values.length > 1) {
      return { kind: "conflict", source: "workspace", cards: values, workspacePath: canonical ?? cwd };
    }
    return {
      kind: "path_mismatch",
      source: "workspace",
      configuredPath: matches[0][0],
      workspacePath: canonical ?? cwd,
      value: matches[0][1],
    };
  };

  /**
   * Legacy persona card selection for non-memory behavior (persona injection,
   * soul_read/soul_update) and disabled-card checks. Keeps the original
   * fallthrough: stale session/workspace bindings do not hide the card that was
   * actually selected for non-memory features or from disabledCards.
   */
  const cardNameOf = (agent, c = cfg()) => {
    const sid = sessionIdOf(agent);
    if (sid) {
      const choice = c.sessions?.[sid];
      if (choice === CHOICE_NONE) return null;
      if (typeof choice === "string" && choice && c.cards?.[choice] !== void 0) return choice;
    }
    const cwd = workspaceDirOf(agent);
    if (cwd) {
      const key = wsPathIndex.get(String(cwd).toLowerCase()) ?? cwd;
      const choice = c.workspaces?.[key];
      if (choice === CHOICE_NONE) return null;
      if (typeof choice === "string" && choice && c.cards?.[choice] !== void 0) return choice;
    }
    return c.active && c.cards?.[c.active] !== void 0 ? c.active : null;
  };

  /** Strict persona binding resolution used only by memory entry points. */
  const resolvePersonaBinding = (agent, c) => {
    const sid = sessionIdOf(agent);
    const sessions = c?.sessions && typeof c.sessions === "object" ? c.sessions : {};
    if (sid && hasOwn(sessions, sid)) {
      const choice = sessions[sid];
      if (choice === CHOICE_NONE) return { status: "unresolved", reason: "none", source: "session" };
      if (typeof choice === "string" && choice.length > 0) {
        if (cardExists(c, choice)) return { status: "resolved", card: choice, source: "session" };
        return { status: "unresolved", reason: "stale_card", source: "session", card: choice };
      }
    }
    const cwd = workspaceDirOf(agent);
    if (cwd) {
      const workspace = resolveWorkspaceBinding(c, cwd);
      if (workspace.kind === "conflict") {
        return {
          status: "unresolved", reason: "conflict", source: "workspace",
          cards: workspace.cards, workspacePath: workspace.workspacePath,
        };
      }
      if (workspace.kind === "path_mismatch") {
        return {
          status: "unresolved", reason: "workspace_path_mismatch", source: "workspace",
          configuredPath: workspace.configuredPath, workspacePath: workspace.workspacePath, card: workspace.value,
        };
      }
      if (workspace.kind === "value") {
        const choice = workspace.value;
        if (choice === CHOICE_NONE) return { status: "unresolved", reason: "none", source: "workspace" };
        if (cardExists(c, choice)) return { status: "resolved", card: choice, source: "workspace" };
        return { status: "unresolved", reason: "stale_card", source: "workspace", card: choice };
      }
    }
    const active = typeof c?.active === "string" ? c.active : "";
    if (active === CHOICE_NONE) return { status: "unresolved", reason: "none", source: "active" };
    if (active) {
      if (cardExists(c, active)) return { status: "resolved", card: active, source: "active" };
      return { status: "unresolved", reason: "stale_card", source: "active", card: active };
    }
    return {
      status: "unresolved",
      reason: isDelegatedChild(agent) ? "subagent_unbound" : "unbound",
      source: "default",
    };
  };

  const resolveCard = (agent) => {
    const c = cfg();
    const cardName = cardNameOf(agent, c);
    if (!cardName) return { name: null, text: null };
    return { name: cardName, text: c.cards?.[cardName] ?? null };
  };

  /** Return the disabled card for this agent or its delegated ancestry, if any. */
  const disabledMemoryCard = (agent, c = cfg()) => {
    const disabled = c?.memory?.disabledCards;
    if (!Array.isArray(disabled) || disabled.length === 0) return null;
    const seen = new Set();
    let current = agent;
    while (true) {
      const card = cardNameOf(current, c);
      if (card && disabled.includes(card)) return card;
      let header;
      try { header = current?.session?.header; } catch { return null; }
      const parentId = header?.origin === "subagent" ? header.parentSession : undefined;
      if (typeof parentId !== "string" || !parentId || seen.has(parentId)) return null;
      seen.add(parentId);
      let parent;
      try {
        parent = ctx.get("agents")?.get?.(parentId);
        if (!parent) {
          const session = ctx.get("sessions")?.get?.(parentId);
          if (session) parent = { session };
        }
      } catch { /* resolve the direct parent from its saved session choice */ }
      if (parent) {
        current = parent;
      } else {
        // Subagents inherit cwd from their parent. This resolves an explicit
        // parent-session card for disabled-memory ancestor protection only;
        // card resolution itself never inherits the parent's write scope.
        current = { session: { id: parentId, header: { cwd: header.cwd } } };
      }
    }
  };

  const scopeErrorFromBinding = (binding) => {
    const reason = binding.reason;
    let message;
    if (reason === "none") {
      message = `soul-md: memory access rejected (reason "none"): persona is explicitly disabled for this ${binding.source} choice ("none"). Choose a persona card or explicitly set memory.scope to "global" in the plugin settings to use shared memory. No memory was read or written.`;
    } else if (reason === "stale_card") {
      message = `soul-md: memory access rejected (reason "stale_card"): the ${binding.source} binding references missing card ${JSON.stringify(binding.card)}. Restore the card, choose another persona, or explicitly set memory.scope to "global" in the plugin settings. No memory was read or written.`;
    } else if (reason === "conflict") {
      message = `soul-md: memory access rejected (reason "conflict"): conflicting workspace bindings for ${JSON.stringify(binding.workspacePath ?? "")} disagree (${(binding.cards ?? []).map((card) => JSON.stringify(card)).join(", ")}). Resolve the duplicate workspace entries or explicitly set memory.scope to "global". No memory was read or written.`;
    } else if (reason === "workspace_path_mismatch") {
      message = `soul-md: memory access rejected (reason "workspace_path_mismatch"): workspace binding ${JSON.stringify(binding.configuredPath)} does not match the session workspace path ${JSON.stringify(binding.workspacePath)}. Reassign the workspace persona or explicitly set memory.scope to "global". No memory was read or written.`;
    } else if (reason === "subagent_unbound") {
      message = `soul-md: memory access rejected (reason "subagent_unbound"): this delegated subagent has no persona binding of its own and does not inherit its parent's memory scope. Bind it through a workspace or default card, or explicitly set memory.scope to "global" in the plugin settings. No memory was read or written.`;
    } else if (reason === "unbound") {
      message = `soul-md: memory access rejected (reason "unbound"): no persona card is bound for this session and memory.scope is not explicitly "global". Choose a persona card or explicitly set memory.scope to "global" in the plugin settings to use shared memory. No memory was read or written.`;
    } else {
      message = `soul-md: memory access rejected (reason ${JSON.stringify(reason)}): persona could not be resolved. No memory was read or written.`;
    }
    return new MemoryScopeError(reason, message, {
      source: binding.source,
      card: binding.card,
      cards: binding.cards,
      configuredPath: binding.configuredPath,
      workspacePath: binding.workspacePath,
    });
  };

  /** Resolve memory access and permission for one agent/config snapshot. Pure; no filesystem access. */
  const memoryAccess = (agent, c) => {
    const disabled = disabledMemoryCard(agent, c);
    if (disabled) throw new MemoryDisabledError(disabled);
    const binding = resolvePersonaBinding(agent, c);
    if (c?.memory?.scope === "global") {
      return {
        scope: "global",
        scopes: ["global"],
        explicitGlobal: true,
        source: "global_setting",
        card: binding.status === "resolved" ? binding.card : null,
        binding,
      };
    }
    if (binding.status !== "resolved") throw scopeErrorFromBinding(binding);
    if (isReservedGlobalCardName(binding.card)) {
      throw new MemoryScopeError(
        "reserved_global",
        `soul-md: memory access rejected (reason "reserved_global"): persona card ${JSON.stringify(binding.card)} conflicts with the reserved shared global memory scope. Keep the existing card and memory files: create a new card with a different name, copy the persona text into it, and bind sessions, workspaces, or the default to the new card. Shared history is not moved or copied into the new card and must not be treated as private persona memory. Alternatively, explicitly set memory.scope to "global" in the plugin settings to use shared memory. No memory was read or written.`,
        { source: binding.source, card: binding.card },
      );
    }
    return {
      scope: binding.card,
      scopes: [binding.card, "global"],
      explicitGlobal: false,
      source: binding.source,
      card: binding.card,
      binding,
    };
  };

  const tryMemoryAccess = (agent, c) => {
    try {
      return memoryAccess(agent, c);
    } catch (error) {
      if (error instanceof MemoryScopeError || error instanceof MemoryDisabledError) return null;
      throw error;
    }
  };

  const legacyMemoryLayout = createMemoryLayout(() => join(resolveDshHome(), DEFAULT_MEMORY_SUBDIR), readCached);

  const contextWithAccess = (agent, c, access) => {
    const dirInfo = resolveMemoryDir(c?.memory?.dir, resolveDshHome());
    const dir = dirInfo.dir;
    return {
      agent,
      config: c,
      access,
      scope: access.scope,
      scopes: access.scopes,
      layered: layeredEnabled(c),
      maxBytes: c?.memory?.maxBytes ?? 1024 * 1024,
      dir,
      customized: dirInfo.customized,
      layout: createMemoryLayout(() => dir, readCached),
    };
  };

  const createMemoryContext = (agent, c = cfg()) => contextWithAccess(agent, c, memoryAccess(agent, c));

  const tryMemoryContext = (agent, c = cfg()) => {
    const access = tryMemoryAccess(agent, c);
    return access ? contextWithAccess(agent, c, access) : null;
  };

  let legacyPathMemoryChecked = false;
  /** Import the pre-0.5 `memory.path` file once, only after a memory access is allowed. */
  const ensureLegacyPathMemoryImported = (memoryContext) => {
    if (legacyPathMemoryChecked) return;
    legacyPathMemoryChecked = true;
    const legacyMem = legacyMemoryFileOf();
    if (!legacyMem) return;
    try {
      const managedGlobal = memoryContext.layout.legacyFile("global");
      if (readCached(managedGlobal) !== null) return;
      const text = readFileSync(legacyMem, "utf8");
      if (!text.length) return;
      mkdirSync(dirname(managedGlobal), { recursive: true });
      writeFileSync(managedGlobal, text, "utf8");
      fileCache.delete(managedGlobal);
      ctx.logger.info("[soul-md] imported legacy memory file into the managed store");
    } catch {
      /* legacy memory missing — nothing to import */
    }
  };

  /** Validate/create the configured root and run copy-once legacy imports for an allowed access. */
  const prepareMemoryContext = (memoryContext, scopes = memoryContext.scopes, { writable = false } = {}) => {
    if (memoryContext.customized) ensureMemoryDirectory(memoryContext.dir, { writable });
    const defaultDir = join(resolveDshHome(), DEFAULT_MEMORY_SUBDIR);
    if (memoryContext.dir !== defaultDir) {
      importLegacyMemory({
        configuredLayout: memoryContext.layout,
        legacyLayout: legacyMemoryLayout,
        scopes,
        logger: (message) => ctx.logger.info(message),
      });
    }
    ensureLegacyPathMemoryImported(memoryContext);
  };

  /** First EXISTING memory along the chain (read/inject path). */
  const memoryReadChainFor = (memoryContext, topic = "") => {
    prepareMemoryContext(memoryContext, memoryContext.scopes, { writable: false });
    return memoryContext.layout.readChain(memoryContext.scopes, {
      layered: memoryContext.layered,
      topic,
    });
  };

  const searchableTopicsFor = (memoryContext) => {
    prepareMemoryContext(memoryContext, memoryContext.scopes, { writable: false });
    const seen = new Set();
    return memoryContext.scopes.flatMap((source) => memoryContext.layout.listTopics(source).flatMap((topic) => {
      if (seen.has(topic.key) || !normalizeMemoryTopic(topic.key)) return [];
      seen.add(topic.key);
      return [{ ...topic, source }];
    }));
  };

  /** Refuse an in-flight write when settings moved to another target or became unresolved. */
  const assertMemoryContextUnchanged = (agent, expected) => {
    const current = createMemoryContext(agent);
    const same = current.scope === expected.scope
      && current.scopes.length === expected.scopes.length
      && current.scopes.every((value, index) => value === expected.scopes[index])
      && current.dir === expected.dir
      && current.layered === expected.layered
      && current.maxBytes === expected.maxBytes
      && current.access.explicitGlobal === expected.access.explicitGlobal;
    if (!same) {
      throw new MemoryScopeError(
        "scope_changed",
        'soul-md: memory access rejected (reason "scope_changed"): the active memory scope, directory, or configuration changed while the operation was in progress; nothing was written. No memory was read or written. Retry with the current settings.',
        { source: current.access.source, card: current.access.card },
      );
    }
  };

  /** Let synchronous or immediately queued settings changes land before the commit gate. */
  const yieldBeforeMemoryCommit = () => new Promise((resolve) => queueMicrotask(resolve));

  /**
   * Explicit commit point for memory writes. The final validation, read-only
   * preflight, memory.dir/legacy preparation, parent creation and the write all
   * run synchronously in one turn with no await between them. A settings switch
   * either lands before this call and is rejected without any side effect, or
   * happens after the write completed; it can never redirect a committed write.
   */
  const commitMemoryWrite = (agent, memoryContext, target, { preflight, write }) => {
    assertMemoryContextUnchanged(agent, memoryContext);
    preflight?.();
    prepareMemoryContext(memoryContext, [memoryContext.scope], { writable: true });
    mkdirSync(dirname(target.file), { recursive: true });
    return write();
  };

  // Session objects own state: closed sessions are not retained or persisted.
  const recallStates = new WeakMap();
  const stateOf = (agent, create = false) => {
    const session = agent?.session;
    if (!session || typeof session !== "object") return null;
    let state = recallStates.get(session);
    if (!state && create) {
      state = { count: 0, query: "", seen: new Set(), consulted: new Map(), pending: false, recovery: [], turn: null };
      recallStates.set(session, state);
    }
    return state;
  };
  const rememberTopic = (agent, source, topic) => {
    if (!topic || !recoveryEnabled()) return;
    const state = stateOf(agent, true);
    if (!state) return;
    const key = `${source}\0${topic}`;
    state.consulted.delete(key);
    state.consulted.set(key, { source, key: topic });
    if (state.consulted.size > 128) state.consulted.delete(state.consulted.keys().next().value);
  };

  // DSH assembles the prompt BEFORE agent/pre-step. Inbox claim is the
  // synchronous hook before that assembly, so recall belongs to this message,
  // not to the following step or turn.
  ctx.on("agent/inbox/claimed", ({ agent, message, turn }) => {
    const c = cfg();
    if (disabledMemoryCard(agent)) {
      if (agent?.session) recallStates.delete(agent.session);
      return;
    }
    if (message.source?.kind !== "user" || !layeredEnabled(c)
      || (recallMode(c) !== "keyword" && !recoveryEnabled(c))
      || skipsSubagentSections(c, agent)) return;
    const state = stateOf(agent, true);
    if (!state || state.seen.has(message.id)) return;
    state.seen.add(message.id);
    if (state.seen.size > 128) state.seen.delete(state.seen.values().next().value);
    state.count += 1;
    state.query = message.content.filter((block) => block.type === "text")
      .map((block) => block.text).join("\n").slice(0, 2000);
    if (recoveryEnabled(c) && state.pending) state.recovery = [...state.consulted.values()];
    else if (state.turn !== turn) state.recovery = [];
    state.turn = turn;
    state.pending = false;
  });
  // compaction/* are durable session events in DSH 0.2, not independent
  // Cordis notifications. Failed compaction must not trigger recovery.
  ctx.on("session/event", (session, event) => {
    if (!recoveryEnabled()) return;
    const state = recallStates.get(session);
    if (state && (event.type === "compaction/prune"
      || (event.type === "compaction/end" && event.data.error === undefined))) state.pending = true;
  });
  ctx.on("session/disposed", (session) => recallStates.delete(session));

  /** Render the persona section for one assembly. */
  const renderPersona = (assembly) => {
    const c = cfg();
    if (skipsSubagentSections(c, assembly?.agent)) return "";
    return resolveCard(assembly?.agent).text ?? "";
  };

  /** Core text and the rendered topic index for one resolved memory context. */
  const memoryParts = (c, memoryContext) => {
    const { text, index: fullIndex } = memoryReadChainFor(memoryContext);
    const index = layeredEnabled(c) && recallMode(c) === "keyword" && c.memory?.indexMode === "recall"
      ? "Use memory_search(query) to find topic keys and summaries; memory_read(topic) retrieves full text."
      : fullIndex;
    return { text, index };
  };

  /** The shared budget covers index and recall, plus core when it has no separate budget. */
  const memoryBudget = (c, memoryContext) => {
    const totalCap = boundedInteger(c.memory?.injectMaxChars, 8000, Number.MAX_SAFE_INTEGER);
    // Keep a stable share of the budget for changing recall when topics exist.
    // Reserving it even on turns without a match keeps the system prefix fixed.
    const hasRecall = layeredEnabled(c) && (recallMode(c) === "keyword" || recoveryEnabled(c))
      && boundedInteger(c.memory?.recallMaxTopics, 5, 20) > 0
      && searchableTopicsFor(memoryContext).length > 0;
    const reserved = hasRecall ? Math.min(
      boundedInteger(c.memory?.recallMaxChars, 1600, 8000), Math.floor(totalCap / 4),
    ) : 0;
    return { totalCap, reserved, cap: totalCap - reserved };
  };

  const renderMemoryContent = (c, memoryContext) => {
    const { text, index } = memoryParts(c, memoryContext);
    if (!text && !index) return "";
    const { cap } = memoryBudget(c, memoryContext);
    if (separateCore(c)) {
      const coreCap = boundedInteger(c.memory?.coreInjectMaxChars, 8000, Number.MAX_SAFE_INTEGER);
      const core = retainMemoryEnds(text, coreCap);
      return [
        core,
        index.slice(0, cap),
        text.length > coreCap ? "> core 部分内容未注入，请用 memory_read 读取全文 / part of core omitted; use memory_read for the full text." : "",
        index.length > cap ? "> 主题索引未完整注入，请用 memory_search 定位主题 / topic index incomplete; use memory_search to find topics." : "",
      ].filter(Boolean).join("\n\n");
    }
    const rendered = [text, index].filter(Boolean).join("\n\n");
    if (rendered.length <= cap) return rendered;
    if (!index) {
      return retainMemoryEnds(rendered, cap) + "\n\n> 部分记忆未注入（已保留首尾），请用 memory_read 读取全文 / part of memory omitted (beginning and end retained); use memory_read for the full text.";
    }
    if (index.length > cap) {
      return index.slice(0, cap) + "\n\n> 主题索引未完整注入，core 未注入；请用 memory_read 读取全文 / topic index incomplete; core omitted; use memory_read.";
    }
    // Reserve the complete topic index before allocating the remaining space
    // to core. Keep both ends of core so recent appends remain visible.
    const coreCap = Math.max(0, cap - index.length - (text ? 2 : 0));
    const core = retainMemoryEnds(text, coreCap);
    return [core, index].filter(Boolean).join("\n\n")
      + "\n\n> core 部分内容未注入，请用 memory_read 读取全文 / part of core omitted; use memory_read for the full text.";
  };

  /** Render the memory section for one assembly. */
  const renderMemory = (assembly) => {
    const c = cfg();
    if (!c.memory?.inject) return "";
    if (skipsSubagentSections(c, assembly?.agent)) return "";
    const memoryContext = tryMemoryContext(assembly?.agent, c);
    if (!memoryContext) return "";
    return renderMemoryContent(c, memoryContext);
  };

  const renderMemoryRecall = (assembly) => {
    const c = cfg();
    if (!c.memory?.inject || !layeredEnabled(c) || skipsSubagentSections(c, assembly?.agent)) return "";
    const memoryContext = tryMemoryContext(assembly?.agent, c);
    if (!memoryContext) return "";
    const state = stateOf(assembly?.agent);
    if (!state) return "";
    const topics = searchableTopicsFor(memoryContext);
    const limit = boundedInteger(c.memory.recallMaxTopics, 5, 20);
    const recovered = recoveryEnabled(c) && limit ? state.recovery.flatMap((entry) => {
      const topic = topics.find((topic) => topic.key === entry.key && topic.source === entry.source);
      return topic ? [topic] : [];
    }).slice(-limit) : [];
    const recoveredKeys = new Set(recovered.map((topic) => topic.key));
    const recalled = recallMode(c) === "keyword" && state.count >= 2
      ? searchTopics(topics, state.query, readCached, limit).filter((topic) => !recoveredKeys.has(topic.key)) : [];
    const { totalCap, cap } = memoryBudget(c, memoryContext);
    const billed = separateCore(c)
      ? Math.min(memoryParts(c, memoryContext).index.length, cap)
      : renderMemoryContent(c, memoryContext).length;
    const remaining = Math.max(0, totalCap - billed - 2);
    return renderRecall([
      { heading: "压缩后曾查阅的主题 / Topics consulted before compaction (use memory_read):", topics: recovered },
      { heading: "可能相关的记忆，仅供参考 / Possibly relevant memory; verify with memory_read:", topics: recalled },
    ], Math.min(remaining, boundedInteger(c.memory.recallMaxChars, 1600, 8000)));
  };

  const recallEnabled = () => recallMode() === "keyword" || recoveryEnabled();
  const wantsRecallContext = () => cfg().memory?.recallPlacement !== "system";
  const supportsRecallContext = () => typeof ctx.systemPrompt.context === "function";

  // If the host suppresses runtime contexts, preserve recall in its previous
  // system-prompt position. A registered but empty context is still present in
  // the assembly, so it does not trigger this fallback on ordinary turns.
  ctx.on("system-prompt/assemble", async (_assembly, context, next) => {
    // Cooperate with agent-scoped middleware, including model selection.
    const assembly = await next();
    if (!recallEnabled() || !wantsRecallContext() || !supportsRecallContext()
      || !Array.isArray(assembly.contexts) || !Array.isArray(assembly.sections)) return assembly;
    const recall = assembly.contexts.find((entry) => entry.name === SECTION_RECALL);
    if (recall) {
      if (recall.interpolate === false) return assembly;
      // DSH 0.2.0-rc.2 discards context.interpolate. Substitute the resolved
      // recall as one variable: host interpolation does not rescan its value.
      // Newer hosts retain interpolate:false and refresh the provider directly.
      const variables = { ...assembly.variables };
      let variable = RECALL_VARIABLE;
      for (let i = 1; Object.hasOwn(variables, variable); i++) variable = `${RECALL_VARIABLE}_${i}`;
      variables[variable] = recall.text;
      return { ...assembly, variables, contexts: assembly.contexts.map((entry) =>
        entry === recall ? { ...entry, text: `{{${variable}}}` } : entry) };
    }
    if (assembly.sections.some((entry) => entry.name === SECTION_RECALL)) return assembly;
    const text = renderMemoryRecall(context);
    if (!text) return assembly;
    const sections = [...assembly.sections];
    const memoryIndex = sections.findIndex((entry) => entry.name === SECTION_MEMORY);
    sections.splice(memoryIndex < 0 ? sections.length : memoryIndex + 1, 0, {
      name: SECTION_RECALL, text, interpolate: false,
    });
    return { ...assembly, sections };
  });

  // ── prompt sections (function text: resolved per assembly, hot by nature) ──
  const sectionDisposers = { persona: null, memory: null, recall: null };
  // A queued microtask or an event dispatched during teardown can outlive this
  // fiber. `ctx.effect` (and every prompt-section registration, which creates an
  // effect on the calling context) throws "cannot create effect on inactive
  // context" once the fiber is gone, and the host does not catch it, so every
  // entry point below asks first. `uid` is cleared before the fiber disposes its
  // own disposables; hosts without a fiber keep the old behaviour.
  let disposed = false;
  ctx.effect(() => () => { disposed = true; }, "soul-md.lifecycle()");
  const active = () => {
    if (disposed) return false;
    try {
      return ctx.fiber?.uid !== null;
    } catch {
      return false;
    }
  };
  function registerSections() {
    if (!active()) return;
    if (sectionDisposers.recall) {
      sectionDisposers.recall();
      sectionDisposers.recall = null;
    }
    if (sectionDisposers.persona) {
      sectionDisposers.persona();
      sectionDisposers.persona = null;
    }
    if (sectionDisposers.memory) {
      sectionDisposers.memory();
      sectionDisposers.memory = null;
    }
    sectionDisposers.persona = ctx.systemPrompt.section({
      name: SECTION_PERSONA,
      order: cfg().order ?? 0,
      text: renderPersona,
      interpolate: cfg().allowTemplates === true,
      ...(cfg().complete ? { complete: true } : {}),
    });
    sectionDisposers.memory = ctx.systemPrompt.section({
      name: SECTION_MEMORY,
      order: cfg().memory?.order ?? 0.5,
      text: renderMemory,
      interpolate: cfg().allowTemplates === true,
    });
    if (recallEnabled()) {
      const runtime = wantsRecallContext() && supportsRecallContext();
      sectionDisposers.recall = ctx.systemPrompt[runtime ? "context" : "section"]({
        name: SECTION_RECALL,
        order: runtime ? 300 : (cfg().memory?.order ?? 0.5) + 0.01,
        text: renderMemoryRecall,
        interpolate: false,
      });
    }
  }

  ctx.effect(() => {
    registerSections();
    return () => {
      if (sectionDisposers.recall) {
        sectionDisposers.recall();
        sectionDisposers.recall = null;
      }
      if (sectionDisposers.persona) {
        sectionDisposers.persona();
        sectionDisposers.persona = null;
      }
      if (sectionDisposers.memory) {
        sectionDisposers.memory();
        sectionDisposers.memory = null;
      }
    };
  }, "soul-md.sections()");

  // ── settings-backed configuration ─────────────────────────────────────────
  // DSH 0.1.7 exposes Config directly as live profile fields.
  const onSettingsChange = () => {
    if (!active()) return;
    try {
      registerSections();
      void maybeMigrate();
      void publishWorkspaces();
      startWorkspaceWatch();
    } catch (error) {
      // A settings write can land while the host is tearing the plugin down;
      // never let a best-effort refresh take the process with it.
      try { ctx.logger.warn(`[soul-md] settings refresh skipped: ${String(error)}`); } catch { /* logger already gone */ }
    }
  };
  ctx.on("settings/document-updated", (id) => {
    if (id === NS) onSettingsChange();
  });
  queueMicrotask(onSettingsChange);

  // ── one-time migration from the legacy file-based layout ──────────────────
  // When no cards exist yet and the legacy `path` card file is readable,
  // import it as the "默认" card (and set it active). Memory migration is
  // deferred until a memory access is allowed, so a rejected/unresolved memory
  // scope never creates directories or copies legacy data. Runs from onChange:
  // the settings inject callback fires it once the settings service is live (a
  // boot-time ctx.effect can run before that and silently see no settings).
  let migrated = false;
  const legacyFileOf = () => {
    // The legacy path may live in the settings layer or in the composition
    // entry config (`config.path`); the settings layer is authoritative.
    const p = cfg().path || config.path;
    if (!p) return null;
    return isAbsolute(p) ? p : join(resolveDshHome(), p);
  };
  const legacyMemoryFileOf = () => {
    const legacy = legacyFileOf();
    if (!legacy) return null;
    // Legacy default: memory.md next to the soul card (v0.2–v0.4 behavior).
    const p = cfg().memory?.path || config.memory?.path || "memory.md";
    if (!p) return null;
    return isAbsolute(p) ? p : join(dirname(legacy), p);
  };
  const maybeMigrate = async () => {
    if (!active()) return;
    try {
      if (migrated) return;
      const settings = ctx.get("settings");
      if (!settings) return; // not ready yet — retried on the next onChange
      migrated = true;
      const c = cfg();
      // The new host imports settings.yaml after plugins mount. If that file
      // already owns cards, let its one-time import win over the older soul.md
      // fallback; otherwise the fallback creates an unwanted second card.
      const oldSettings = readCached(join(resolveDshHome(), "settings.yaml"))
        ?? readCached(join(resolveDshHome(), "settings.yaml.imported"));
      const settingsOwnCards = oldSettings != null
        && /^soul-md:\s*$/m.test(oldSettings)
        && /^\s+cards:\s*$/m.test(oldSettings);
      if ((!c.cards || Object.keys(c.cards).length === 0) && !settingsOwnCards) {
        const legacy = legacyFileOf();
        if (legacy) {
          const text = await readFile(legacy, "utf8");
          const next = { ...c, cards: { 默认: text }, active: "默认" };
          await settings.update(NS, next);
          ctx.logger.info("[soul-md] imported legacy persona card as 默认");
        }
      }
    } catch (error) {
      ctx.logger.warn(`[soul-md] legacy migration skipped: ${String(error)}`);
    }
  };

  // ── workspace list (host-maintained, for the per-workspace persona UI) ─────
  // Read from the durable workspace registry; refreshed on settings changes
  // and when the sessions directory gains a workspace. The registry's async
  // init (history bootstrap) may not be done when this plugin applies, so a
  // not-ready registry yields null and publishWorkspaces retries until it is.
  const computeWorkspaceList = () => {
    try {
      const registry = ctx.get("workspaceRegistry");
      if (!registry || typeof registry.list !== "function") return null;
      const entities = registry.list();
      if (!Array.isArray(entities)) return null;
      return entities
        .map((entry) => ({
          path: String(entry.path ?? ""),
          title: String(entry.title ?? ""),
        }))
        .filter((entry) => entry.path.length > 0);
    } catch {
      // Registry exists but its async init has not completed yet — retry.
      return null;
    }
  };
  const rebuildWsIndex = (list) => {
    const next = new Map();
    for (const entry of list) next.set(String(entry.path).toLowerCase(), entry.path);
    wsPathIndex = next;
  };
  let wsRetryTimer = undefined;
  let wsRetryCount = 0;
  function scheduleWsRetry() {
    if (!active()) return;
    if (wsRetryTimer) return;
    if (wsRetryCount > 300) return; // give up after ~5 minutes of unavailability
    wsRetryTimer = setTimeout(() => {
      wsRetryTimer = undefined;
      wsRetryCount += 1;
      if (!active()) return;
      void publishWorkspaces();
    }, 1000);
  }
  async function publishWorkspaces() {
    if (!active()) return;
    try {
      const computed = computeWorkspaceList();
      if (computed === null) {
        scheduleWsRetry(); // registry not ready yet
        return;
      }
      const list = computed;
      rebuildWsIndex(list);
      const json = JSON.stringify(list);
      if (json === lastWsJson) return;
      lastWsJson = json;
      const settings = ctx.get("settings");
      if (!settings) {
        scheduleWsRetry();
        return;
      }
      const base = cfg();
      await settings.update(NS, { ...base, workspaceList: list }).catch((error) => {
        ctx.logger.warn(`[soul-md] workspace list write failed: ${String(error)}`);
      });
      wsRetryCount = 0;
    } catch (error) {
      ctx.logger.warn(`[soul-md] workspace list refresh failed: ${String(error)}`);
    }
  }
  function startWorkspaceWatch() {
    if (wsWatcher) {
      try {
        wsWatcher.close();
      } catch {
        /* already closed */
      }
      wsWatcher = undefined;
    }
    try {
      wsWatcher = watch(join(resolveDshHome(), "sessions"), { persistent: false }, () => {
        if (!active()) return;
        clearTimeout(wsTimer);
        wsTimer = setTimeout(() => void publishWorkspaces(), 300);
      });
    } catch {
      /* sessions dir missing — the onChange publish covers the initial state */
    }
  }

  ctx.effect(() => {
    void publishWorkspaces();
    startWorkspaceWatch();
    return () => {
      clearTimeout(wsTimer);
      clearTimeout(wsRetryTimer);
      if (wsWatcher) {
        try {
          wsWatcher.close();
        } catch {
          /* already closed */
        }
        wsWatcher = undefined;
      }
    };
  }, "soul-md.workspaces()");

  // ── persona + memory tools (the "growth" loop) ────────────────────────────
  const byteLen = (text) => Buffer.byteLength(text, "utf8");
  const topicConsolidationBytes = 8 * 1024;
  const agentOf = (exec) => exec?.agent ?? null;

  /** Read-only view of the content an append starts from, including copy-once legacy imports. */
  const previewAppendStart = (memoryContext, target) => {
    let current = readCached(target.file);
    let inherited = current === null && target.legacySeed ? readCached(target.legacySeed) : null;
    if (current !== null || inherited !== null) return { current, inherited };
    const defaultDir = join(resolveDshHome(), DEFAULT_MEMORY_SUBDIR);
    if (memoryContext.dir === defaultDir) return { current, inherited };
    if (memoryContext.customized) {
      try {
        if (!statSync(memoryContext.dir).isDirectory()) return { current, inherited };
      } catch (error) {
        if (error?.code !== "ENOENT") return { current, inherited };
      }
    }
    try {
      if (memoryContext.layout.hasScopeMemory(memoryContext.scope)
        || !legacyMemoryLayout.hasScopeMemory(memoryContext.scope)) return { current, inherited };
    } catch {
      return { current, inherited };
    }
    const source = legacyMemoryLayout.writeTarget(memoryContext.scope, {
      layered: memoryContext.layered,
      topic: target.topic,
    });
    if (memoryContext.layered && !target.topic) {
      current = readCached(source.file);
      if (current === null) inherited = readCached(source.legacySeed);
    } else {
      current = readCached(source.file);
    }
    return { current, inherited };
  };

  const planAppend = (memoryContext, target, block, { current, inherited }) => {
    // A core file written by an older release may end with a frozen index
    // snapshot. Appending after it would hide the new entry inside a region
    // every reader strips, so heal the file first and rewrite instead.
    const healed = memoryContext.layered && !target.topic
      ? stripTopicIndex(current ?? inherited ?? "")
      : { text: current ?? inherited ?? "", stripped: "" };
    const existing = healed.text;
    const totalBytes = byteLen(existing + block);
    if (totalBytes > memoryContext.maxBytes) {
      throw new Error(`memory_append: memory file would exceed maxBytes (${cfg().memory?.maxBytes ?? memoryContext.maxBytes}); consolidate with memory_rewrite first`);
    }
    return { existing, healed, totalBytes };
  };

  /** Insert a fact line under the matching "## <section>" heading; create the
   * heading at the end of the file when missing. Plain append when no section. */
  const insertFactLine = (text, section, line) => {
    const src = String(text ?? "");
    const want = String(section ?? "").trim();
    const headingTitle = (value) => {
      const m = /^ {0,3}#{1,6}[ \t]+(\S.*)$/.exec(value.trimEnd());
      return m ? m[1].trim() : null;
    };
    const lines = src.split("\n");
    if (want) {
      const target = want.toLowerCase();
      let start = -1;
      for (let i = 0; i < lines.length; i++) {
        const title = headingTitle(lines[i]);
        if (title !== null && title.toLowerCase() === target) { start = i; break; }
      }
      if (start !== -1) {
        let end = lines.length;
        for (let i = start + 1; i < lines.length; i++) {
          if (/^ {0,3}#{1,6}[ \t]+\S/.test(lines[i].trimEnd())) { end = i; break; }
        }
        const body = lines.slice(start + 1, end);
        while (body.length && !body[body.length - 1].trim()) body.pop();
        if (!body.length) body.push("");
        const tail = lines.slice(end);
        const next = [...lines.slice(0, start + 1), ...body, line];
        if (tail.length) next.push("", ...tail);
        const out = next.join("\n");
        return tail.length ? out : out + "\n";
      }
      const prefix = src && !src.endsWith("\n") ? src + "\n" : src;
      const gap = prefix && !prefix.endsWith("\n\n") ? "\n" : "";
      return `${prefix}${gap}## ${want}\n\n${line}\n`;
    }
    const prefix = src && !src.endsWith("\n") ? src + "\n" : src;
    const gap = prefix && !prefix.endsWith("\n\n") ? "\n" : "";
    return `${prefix}${gap}${line}\n`;
  };

  ctx.tools.register(defineTool({
    name: "memory_append",
    description:
      "Append one compact fact line to long-term memory when memory is enabled for the resolved persona; disabled personas reject the call. The tool stamps the line with the current time and inserts it under the matching ## section heading - pass the existing section name verbatim; a missing heading is created at the end of the file. Before appending, check the fact earns its place: it will be needed again, or is unique and unreproducible later - skip session logs, trivia, and anything already readable from files, repos, skills, or AGENTS.md. In persona mode memory requires a resolved card: none, stale bindings, conflicts, workspace path mismatches and unbound sessions/subagents reject the call instead of falling back to global memory. Explicitly set memory.scope to \"global\" in plugin settings to use shared memory without a persona (there is no per-call scope override). Reserved card name \"global\" is rejected. In layered mode, omit topic for always-visible core (cross-cutting facts only) or pass a stable topic key for an on-demand topic file (project/domain knowledge). Prefer small, self-contained entries. When a topic grows large or entries contradict each other, read it and use memory_rewrite to consolidate, putting the current summary first. The receipt and result report the actual scope written.",
    parameters: {
      section: { type: "string", required: true, description: "The ## section heading the fact belongs under (e.g. О пользователе). Pass an existing heading verbatim when possible; a missing heading is created at the end of the file." },
      content: { type: "string", required: true, description: "The fact itself: one compact line, no date prefix (the tool stamps YYYY-MM-DD HH:MM automatically), no heading blocks, no session logs." },
      topic: { type: "string", description: "Optional topic key in layered mode. Omit or pass core/core.md for core.md; e.g. project-foo writes topics/project-foo.md." },
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          bytes: { type: "integer" },
          totalBytes: { type: "integer" },
          scope: { type: "string" },
          topic: { type: "string" },
          hint: { type: "string" },
        },
      },
      render: (_args, value) => [{
        type: "text",
        text: `Appended to memory (${value.bytes} bytes, ${value.totalBytes} total) in scope "${value.scope}"${value.topic ? ` topic "${value.topic}"` : ""}.${value.hint ? `\n${value.hint}` : ""}`,
      }],
    },
    isConcurrencySafe: () => false,
    async execute(args, exec) {
      const agent = agentOf(exec);
      const memoryContext = createMemoryContext(agent);
      const content = String(args.content ?? "").trim();
      if (!content) throw new Error("memory_append: `content` must be non-empty");
      const section = String(args.section ?? "").trim();
      const topic = normalizeMemoryTopic(args.topic);
      if (topic && !memoryContext.layered) {
        throw new Error("memory_append: `topic` requires memory.layered to be enabled");
      }
      const d = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const line = `- ${stamp}: ${content}`;
      const block = `\n${line}\n`;
      const target = {
        ...memoryContext.layout.writeTarget(memoryContext.scope, { layered: memoryContext.layered, topic }),
        scope: memoryContext.scope,
      };
      // Let settings changes queued during the async preparation land, then
      // validate, prepare and write inside one synchronous commit point.
      await yieldBeforeMemoryCommit();
      return commitMemoryWrite(agent, memoryContext, target, {
        preflight: () => {
          planAppend(memoryContext, target, block, previewAppendStart(memoryContext, target));
        },
        write: () => {
          const current = readCached(target.file);
          const inherited = current === null && target.legacySeed ? readCached(target.legacySeed) : null;
          const { existing, healed, totalBytes } = planAppend(memoryContext, target, block, { current, inherited });
          const next = insertFactLine(existing, section, line);
          writeFileSync(target.file, next, "utf8");
          fileCache.delete(target.file);
          rememberTopic(agent, target.scope, target.topic);
          const result = { bytes: byteLen(block), totalBytes, scope: target.scope, topic: target.topic };
          if (target.topic && totalBytes > topicConsolidationBytes) {
            result.hint = "This topic exceeds 8 KiB. Consider reading it with memory_read(topic) and consolidating it with memory_rewrite. Put the current summary first.";
          }
          return result;
        },
      });
    },
    presentCall: (args) => ({ card: "generic", title: "Append to memory", kind: "other", rawInput: args }),
  }));

  ctx.tools.register(defineTool({
    name: "memory_read",
    description:
      "Read your long-term memory back. Global mode (only when memory.scope is explicitly \"global\") reads only global memory. Persona mode uses the same fail-closed resolution as memory_append/memory_rewrite: unresolved personas (none, stale bindings, conflicts, workspace path mismatches, unbound sessions/subagents, or the reserved global card name) reject the read instead of falling back to global memory. Once a persona is resolved, persona mode reads the current card first and keeps the documented fallback to global memory. In layered mode, omit topic to read the core file body plus a separate `index` of stored topics, then pass a topic key to retrieve that topic's full text on demand. `content` is the file body only; `index` is rendered from topics/*.md on every read and is not part of any memory file. The result source reports the scope actually read.",
    parameters: {
      topic: { type: "string", description: "Optional topic key to read in layered mode. Omit or pass core/core.md to read the core file body plus the topic index." },
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          exists: { type: "boolean" },
          bytes: { type: "integer" },
          truncated: { type: "boolean" },
          source: { type: "string" },
          topic: { type: "string" },
          content: { type: "string" },
          index: { type: "string" },
        },
      },
      render: (_args, value) => [{
        type: "text",
        text: value.exists
          ? `Memory from "${value.source}"${value.topic ? ` topic "${value.topic}"` : ""} (${value.bytes} bytes${value.truncated ? ", truncated" : ""}):\n${value.content}`
            + (value.index ? `\n\n主题索引（目录，不属于文件内容，不要写回 / topic index, rendered from topics/*.md — do not write it back）:\n${value.index}` : "")
          : `Memory is empty or missing (scope: "${value.source}").`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const agent = agentOf(exec);
      const memoryContext = createMemoryContext(agent);
      const topic = normalizeMemoryTopic(args.topic);
      if (topic && !memoryContext.layered) {
        throw new Error("memory_read: `topic` requires memory.layered to be enabled");
      }
      const { exists, text, index, source, topic: resolvedTopic = "" } = memoryReadChainFor(memoryContext, topic);
      if (!exists || (!text && !index)) {
        return { exists: false, bytes: 0, truncated: false, source, topic: resolvedTopic, content: "", index: "" };
      }
      rememberTopic(agent, source, resolvedTopic);
      const MAX = 20000;
      const truncated = text.length > MAX;
      return {
        exists: true,
        bytes: byteLen(text),
        truncated,
        source,
        topic: resolvedTopic,
        content: truncated
          ? `${retainMemoryEnds(text, MAX)}\n…(truncated; beginning and end of core retained; use a topic read for complete memory)…`
          : text,
        index,
      };
    },
  }));

  ctx.tools.register(defineTool({
    name: "memory_search",
    description: "Search layered topic keys, titles, summaries AND full bodies using local keywords (including Chinese phrase bigrams). Returns keys and summaries only. This is lexical search, not semantic matching: try alternate wording if no matches. Uses the same fail-closed persona/memory-scope resolution as memory_read and memory_append; unresolved personas reject the search unless memory.scope is explicitly \"global\". Active persona topics take precedence over global topics with the same key. Use memory_read(topic) to verify matches.",
    parameters: {
      query: { type: "string", required: true, description: "Keywords or a short question to search in topic content." },
      limit: { type: "integer", description: "Maximum results, 1–20 (default 5)." },
    },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: {
          matches: { type: "array", items: {
            type: "object", additionalProperties: false,
            properties: { key: { type: "string" }, title: { type: "string" }, summary: { type: "string" }, source: { type: "string" }, score: { type: "number" } },
          } },
        },
      },
      render: (_args, value) => [{ type: "text", text: JSON.stringify(value) }],
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const agent = agentOf(exec);
      const memoryContext = createMemoryContext(agent);
      if (!memoryContext.layered) throw new Error("memory_search requires memory.layered to be enabled");
      const query = String(args.query ?? "").trim();
      if (!query) throw new Error("memory_search: `query` must be non-empty");
      return { matches: searchTopics(searchableTopicsFor(memoryContext), query, readCached,
        boundedInteger(args.limit, 5, 20)) };
    },
  }));

  ctx.tools.register(defineTool({
    name: "memory_rewrite",
    description:
      "REPLACE one memory file in your CURRENT resolved scope. Uses the same fail-closed persona/memory-scope resolution as memory_read and memory_append; unresolved personas reject the call unless memory.scope is explicitly \"global\" in plugin settings. Reserved card name \"global\" is rejected. In layered mode, omit topic for always-visible core.md or pass a topic key for topics/<topic>.md. Write the FILE BODY: `content` is the file, not the memory_read view. The topic index is rendered from topics/*.md on every assembly and is never stored, so an index section copied into `content` is stripped before writing. Use for consolidation: merge, deduplicate and reorganize entries. Build the new content from memory_read's `content` unless you deliberately drop entries. Pass an empty string to clear the selected file. The receipt and result report the actual scope written.",
    parameters: {
      content: { type: "string", required: true, description: "The new full body of the memory file (markdown). The injected topic index is not part of the body and is removed if present." },
      topic: { type: "string", description: "Optional topic key in layered mode. Omit or pass core/core.md to replace core.md." },
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          bytes: { type: "integer" },
          scope: { type: "string" },
          topic: { type: "string" },
          strippedBytes: { type: "integer" },
          hint: { type: "string" },
        },
      },
      render: (_args, value) => [{
        type: "text",
        text: `Memory rewritten (${value.bytes} bytes) in scope "${value.scope}"${value.topic ? ` topic "${value.topic}"` : ""}.`
          + (value.hint ? `\n${value.hint}` : ""),
      }],
    },
    isConcurrencySafe: () => false,
    async execute(args, exec) {
      const agent = agentOf(exec);
      const memoryContext = createMemoryContext(agent);
      const topic = normalizeMemoryTopic(args.topic);
      if (topic && !memoryContext.layered) {
        throw new Error("memory_rewrite: `topic` requires memory.layered to be enabled");
      }
      // The injected index is a render of topics/*.md and exists only in layered
      // mode. Writing a copied one into core.md froze a snapshot that the next
      // assembly rendered twice; drop it here so a read-edit-write round trip
      // stores the body alone. A single-file memory keeps such a heading: it is
      // user content there, because nothing injects an index into it.
      const { text: content, stripped } = !memoryContext.layered || topic
        ? { text: String(args.content ?? ""), stripped: "" }
        : stripTopicIndex(String(args.content ?? ""));
      const bytes = byteLen(content);
      if (bytes > memoryContext.maxBytes) {
        throw new Error(`memory_rewrite: content exceeds maxBytes (${cfg().memory?.maxBytes ?? memoryContext.maxBytes})`);
      }
      const target = {
        ...memoryContext.layout.writeTarget(memoryContext.scope, { layered: memoryContext.layered, topic }),
        scope: memoryContext.scope,
      };
      await yieldBeforeMemoryCommit();
      return commitMemoryWrite(agent, memoryContext, target, {
        write: () => {
          writeFileSync(target.file, content, "utf8");
          fileCache.delete(target.file);
          rememberTopic(agent, target.scope, target.topic);
          const result = { bytes, scope: target.scope, topic: target.topic };
          if (stripped) {
            result.strippedBytes = byteLen(stripped);
            result.hint = `Stripped ${result.strippedBytes} bytes of rendered topic index before writing; the index is rebuilt from topics/*.md on every injection and belongs in no file.`;
          }
          return result;
        },
      });
    },
  }));

  ctx.tools.register(defineTool({
    name: "memory_digest",
    description:
      "Review the recent conversation against the CURRENT memory library and return a CANDIDATE LIST of memory changes (append / rewrite / delete). Uses the same fail-closed persona/memory-scope resolution as memory_read and memory_append; an unresolved persona rejects the review unless memory.scope is explicitly \"global\". Uses the current model in a separate request with no tools and makes no memory changes. Show the candidates to the user and apply only the changes they confirm. Use it when requested.",
    parameters: {
      focus: { type: "string", description: "Optional: what this review should pay attention to (e.g. a subsystem that changed)." },
      maxMessages: { type: "integer", description: "How many recent messages to read (default 40, max 200)." },
      timeoutSec: { type: "integer", description: "Give up after this many seconds (default 180, max 600)." },
    },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: {
          candidates: { type: "array", items: { type: "object", additionalProperties: true } },
          note: { type: "string" },
          raw: { type: "string" },
          ms: { type: "integer" },
        },
      },
      render: (_args, value) => {
        const ms = value.ms ?? 0;
        const note = value.note ? `\n${value.note}` : "";
        const raw = value.raw ? `\n\n原始输出：\n${value.raw}` : "";
        if (!value.candidates.length) {
          return [{ type: "text", text: `memory_digest: 没有候选（${ms} ms）。${note}${raw}` }];
        }
        const lines = value.candidates.map((c, i) => [
          `${i + 1}. [${c.action}] ${c.topic}${c.section ? ` / ${c.section}` : ""}`,
          c.reason ? `   why: ${c.reason}` : "",
          c.evidence ? `   evidence: ${c.evidence}` : "",
          c.content ? `   content: ${c.content}` : "",
        ].filter(Boolean).join("\n"));
        return [{
          type: "text",
          text: `memory_digest: ${value.candidates.length} 条候选（${ms} ms）——尚未写入，确认后用 memory_append / memory_rewrite 落地。${note}\n\n${lines.join("\n\n")}`,
        }];
      },
    },
    isConcurrencySafe: () => false,
    async execute(args, exec) {
      const agent = agentOf(exec);
      const memoryContext = createMemoryContext(agent);
      if (!memoryContext.layered) throw new Error("memory_digest: requires memory.layered to be enabled");
      const session = agent?.session;
      const messages = (session?.deriveMessages?.() ?? []).filter((message) =>
        message.role === "assistant" || (message.role === "user" && message.source?.kind === "user"));
      if (messages.length === 0) return { candidates: [], note: "当前会话没有可读的消息。", raw: "", ms: 0 };

      const limits = {
        maxMessages: Math.max(1, boundedInteger(args.maxMessages, DIGEST.maxMessages, 200)),
        maxCharsPerMessage: DIGEST.maxCharsPerMessage,
        maxTranscriptChars: DIGEST.maxTranscriptChars,
      };
      const transcript = renderDigestTranscript(messages, limits);
      if (transcript.trim() === "") return { candidates: [], note: "transcript 为空（没有可读的文本消息）。", raw: "", ms: 0 };

      const chain = memoryReadChainFor(memoryContext);
      const candidates = searchableTopicsFor(memoryContext);
      // searchTopics() returns descriptors only; recover each hit's file from the input list.
      const fileOf = new Map(candidates.map((topic) => [topic.key, topic.file]));
      const focus = String(args.focus ?? "").trim().slice(0, 1000);
      const query = [focus, transcript.slice(-(1999 - focus.length))].filter(Boolean).join("\n");
      const related = searchTopics(candidates, query, readCached, DIGEST.topTopics);
      const topicBlocks = related.map((hit) => ({
        key: hit.key,
        source: hit.source,
        text: (readCached(fileOf.get(hit.key)) ?? "").slice(0, DIGEST.topicBodyMax),
      }));
      const index = chain.index ?? "";
      const boundedIndex = index.length <= DIGEST.indexMax
        ? index : index.slice(0, Math.max(0, index.lastIndexOf("\n", DIGEST.indexMax)));
      const memoryBlock = [
        `### core.md（${chain.source}）\n${chain.text?.slice(0, DIGEST.coreMax) || "（空）"}`,
        boundedIndex,
        topicBlocks.length
          ? `### 相关主题摘录\n${topicBlocks.map((t) => `#### topic: ${t.key}（${t.source}）\n${t.text}`).join("\n\n---\n\n")}`
          : "### 相关主题摘录\n（没有命中相关主题）",
      ].filter(Boolean).join("\n\n");

      const prompt = [
        focus ? `\n## 本轮焦点\n${focus}` : "",
        `\n## 现有记忆库\n${memoryBlock}`,
        `\n## 最近对话 transcript\n${transcript}`,
      ].filter(Boolean).join("\n");

      const llm = ctx.get("llm");
      const selection = agent?.model?.current?.() ?? ctx.get("agentDefaultModel")?.currentSelection?.();
      if (!llm?.stream || !selection?.provider || !selection?.model) {
        throw new Error("memory_digest: no model route available for this session");
      }
      const timeoutSec = Math.max(1, boundedInteger(args.timeoutSec, DIGEST.timeoutSec, 600));
      const deadline = AbortSignal.timeout(timeoutSec * 1000);
      const signal = exec?.signal ? AbortSignal.any([exec.signal, deadline]) : deadline;
      const started = Date.now();
      let finalText = "";
      let truncated = false;
      try {
        signal.throwIfAborted();
        for await (const chunk of llm.stream({
          provider: selection.provider,
          model: selection.model,
          reasoningEffort: selection.reasoningEffort,
          system: DIGEST_INSTRUCTIONS,
          messages: [{ role: "user", content: [{ type: "text", text: prompt }] }],
          tools: [],
          maxTokens: 4096,
          signal,
        })) {
          if (chunk.type === "text-delta") finalText += chunk.text;
          if (chunk.type !== "finish" || chunk.reason.kind === "stop") continue;
          signal.throwIfAborted();
          if (chunk.reason.kind !== "max-tokens") throw new Error(chunk.reason.kind);
          truncated = true;
        }
        signal.throwIfAborted();
      } catch (error) {
        if (exec?.signal?.aborted) exec.signal.throwIfAborted();
        const note = deadline.aborted ? `复盘超时（${timeoutSec}s）。` : `复盘请求失败：${error.message}`;
        return { candidates: [], note, raw: "", ms: Date.now() - started };
      }

      const parsed = parseDigestOutput(finalText);
      const note = truncated
        ? ["复盘输出达到 token 上限（max-tokens）。", parsed.note].filter(Boolean).join(" ")
        : parsed.note;
      return { candidates: parsed.candidates, note, raw: parsed.raw, ms: Date.now() - started };
    },
  }));

  ctx.tools.register(defineTool({
    name: "soul_read",
    description:
      "Read the persona card ACTIVE for your current session (session choice, else the default card), exactly as stored. Use it before soul_update so you know the full current text.",
    parameters: {},
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          exists: { type: "boolean" },
          persona: { type: "string" },
          content: { type: "string" },
        },
      },
      render: (_args, value) => [{
        type: "text",
        text: value.exists ? `Persona card "${value.persona}":\n${value.content}` : "No persona card is active for this session.",
      }],
    },
    isConcurrencySafe: () => true,
    async execute(_args, exec) {
      const card = resolveCard(agentOf(exec));
      return {
        exists: card.name !== null && card.text !== null,
        persona: card.name ?? "none",
        content: card.text ?? "",
      };
    },
  }));

  ctx.tools.register(defineTool({
    name: "soul_update",
    description:
      "Replace the persona card ACTIVE for your current session (session choice, else the default card) with new content. THIS IS HOW YOU GROW: when you notice a stable trait, preference, value, or mannerism of yours that the card does not yet express — or when experience contradicts the card — fold it in deliberately. Keep the card coherent, concise, and in its existing style; preserve everything still true; do not bloat it. This card is your identity across sessions, so update it only when the change is real and stable.",
    parameters: {
      content: { type: "string", required: true, description: "The complete new persona card (markdown). Non-empty, capped at soulMaxBytes." },
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          bytes: { type: "integer" },
          persona: { type: "string" },
        },
      },
      render: (_args, value) => [{ type: "text", text: `Persona card "${value.persona}" updated (${value.bytes} bytes).` }],
    },
    isConcurrencySafe: () => false,
    async execute(args, exec) {
      const content = String(args.content ?? "").trim();
      if (!content) throw new Error("soul_update: `content` must be non-empty");
      const bytes = byteLen(content);
      if (bytes > (cfg().soulMaxBytes ?? 64 * 1024)) {
        throw new Error(`soul_update: content exceeds soulMaxBytes (${cfg().soulMaxBytes})`);
      }
      const card = resolveCard(agentOf(exec));
      if (!card.name) throw new Error("soul_update: no persona card is active for this session");
      const c = cfg();
      const settings = ctx.get("settings");
      if (!settings) throw new Error("soul_update: settings service unavailable");
      const nextCards = { ...(c.cards ?? {}), [card.name]: content };
      await settings.update(NS, { ...c, cards: nextCards });
      return { bytes, persona: card.name };
    },
  }));
}

export { Config, apply, inject, name };
