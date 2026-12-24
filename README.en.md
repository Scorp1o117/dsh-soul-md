# DSH Soul / Persona

[简体中文](README.md) | English | [Русский](README.ru.md)

Add switchable persona cards and file-based long-term memory to [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). Choose personas per workspace or session, and let the Agent read and write memory or update a persona through its tools.

## Features

- **Character Library:** browse covers, create and edit persona cards, and pick a default from the sidebar. The new-session page and conversation header let you choose a persona for one session.
- **Workspace personas:** assign a default card to a workspace. Resolution order is session selection → workspace persona → default card → disabled.
- **File memory:** the Agent can use `memory_read`, `memory_append` and `memory_rewrite`; `soul_read` and `soul_update` read and update persona cards. The default persona scope requires a resolved card and rejects memory access when unresolved instead of silently falling back to global memory.
- **Layered memory:** separate a resident `core.md` from on-demand `topics/*.md`, with `memory_search`, keyword recall and post-compaction recall enabled by default; each can be turned off.
- **Per-persona memory:** memory is enabled for each card by default and can be turned off independently without disabling the persona.
- **Subagent control:** skip automatic persona and memory injection for subagents by default without changing the memory tools' scope; inheritance can be enabled in settings.

Soul centers memory on files and personas. For conversation capture, model-based extraction and vector recall, see [DSH TDAI Memory](https://github.com/Scorp1o117/dsh-tdai-memory). The plugins can be used independently.

## Compatibility and installation

DSH Web / Desktop is supported from `0.2.0-rc.2` onward, including the verified `0.3.0-rc.3` and `0.3.0-rc.4` prereleases and later `0.3.0` releases. See [package.json](package.json) for the exact host and peer compatibility declaration. Node.js `>=20.18` is required; DSH `0.3.0` itself requires Node.js `^24.22.3 || >=26.13.1` when started from npm.

DSH `0.2.0-rc.2` does not have the new-session extension slot; use the conversation header selector there.

For Desktop, install its `dsh` command through **Application → Manage dsh Command** first:

```sh
dsh plugin --profile desktop add dsh-soul-md
```

Replace `desktop` with `web` for Web. Restart DSH and open **Character Library** from the left sidebar. The same interface is available under **Plugins → Installed → dsh-soul-md**. You can also install it through the [Enhancement Suite](https://github.com/Scorp1o117/dsh-enhancement-suite).

## Quick start

1. Create a card in the Character Library and enter a name and Markdown content. Choose an automatic cover, a built-in design, or a local PNG, JPEG or WebP image. Preview the cover and save.
2. Set the card as the default in the editor, or assign it to a workspace in the library's **Settings**. The new-session page and chat header can override the persona for one session. Switching workspaces can open another blank session, so check that session's selection.
3. Talk to the Agent and let it use memory or persona tools as needed. Persona updates and memory writes depend on actual model tool calls and are not guaranteed to happen automatically.
4. Layered memory, keyword recall and post-compaction recall are enabled by default and can be adjusted independently in settings.

## Memory and settings

### Appearance

Under **Character Library → Settings → Appearance**, Soul MD can follow the DSH theme or use explicit light, dark, and saved custom themes. The choice applies to both the sidebar library and the plugin details entry.

Paste a theme into **Paste theme JSON** and select **Import and activate**. A theme has `version: 1`, a unique `name` of 1–48 characters, a `base` of `light` or `dark`, and a `colors` object with at least one color.

```json
{"version":1,"name":"Tundra","base":"light","colors":{"primary":"#315846"}}
```

Supported color keys are `background`, `surface`, `text`, `muted`, `border`, `selection` (selected and secondary controls), `primary` (primary action), and `focus`. Use `#RRGGBB` for each color. Omitted colors inherit from `base`. You can save up to 12 custom themes. **Copy prompt for DSH Agent** copies instructions for generating JSON you can import.

| Setting | Default | Purpose |
| --- | --- | --- |
| `showPersonaSwitcher` | `true` | Show the new-session and conversation-header selectors; hiding them preserves existing session choices |
| `memory.dir` | `""` | Memory root. Empty uses `$DSH_HOME/soul-md/memory`; absolute paths are used as-is and relative paths resolve under `$DSH_HOME` |
| `memory.inject` | `true` | Inject the memory section into the prompt |
| `memory.disabledCards` | `[]` | Persona card names with memory disabled. Change and save the switch in the card editor |
| `memory.layered` | `true` | Enable core + topics; turn off for single-file memory |
| `memory.scope` | `persona` | `persona` requires a resolved card (writes to that card; reads can fall back to global memory when the card has no match) and rejects all memory reads/writes when unresolved. Explicit `global` uses only shared memory |
| `memory.coreSeparate` | `false` | Give core.md its own injection budget in layered mode. The topic index and recall share `injectMaxChars` |
| `memory.coreInjectMaxChars` | `8000` | Character limit for the separate core budget. Truncation retains both ends |
| `memory.recall` | `keyword` | Suggest related topics starting with the second user message processed during this plugin run; set to `off` to disable |
| `memory.recallPlacement` | `context` | Put changing recall in runtime context by default; choose `system` for the system prompt |
| `memory.indexMode` | `all` | With keyword recall enabled, `recall` avoids injecting the full topic index every turn |
| `memory.compactionRecall` | `true` | After successful compaction or trimming, suggest recently used topic summaries on the next user turn |
| `memory.injectMaxChars` | `8000` | Character budget for memory injection |
| `allowTemplates` | `false` | Resolve prompt variables in personas and memories; by default braces are preserved literally |
| `skipSubagents` | `true` | Skip persona and memory prompt injection for subagents; set to `false` to let them inherit |

Turn off **Memory** in the card editor and save to stop memory injection and recall for that card. All `memory_*` tools reject calls for that card, including from delegated subagents and team members. `soul_read` and `soul_update` still work. Memory files are kept and become available again when memory is re-enabled. Tool names may still appear in the tool list.

**Fail-closed memory and upgrade impact (#35):** With the default `memory.scope = "persona"`, memory access requires a resolved existing persona card. An explicit `none` session or workspace choice, stale bindings to a renamed or deleted card, conflicting bindings for the same workspace, a workspace path mismatch, an unbound subagent, no binding at all, and the reserved card name `global` all reject `memory_read`, `memory_append`, `memory_rewrite`, `memory_search`, and `memory_digest` instead of silently writing or reading `global`. Automatic injection, keyword recall, and post-compaction recovery also stop when unresolved and do not read or write memory files. Rejection never creates the `memory.dir` directory, copies legacy data, or touches any memory file; existing files stay unchanged. The normal session choice → workspace persona → default card precedence still applies. Once a card is resolved, reads keep the documented fallback to shared `global` when the card has no matching memory, while writes always go to that card. Stale bindings never fall through to the default or another card, and an unbound subagent does not inherit its parent's write permission. Refusal errors carry a stable `code` and `reason`; see the table below for every reason, check order, and fix. Disabled memory rejects with its separate `SOUL_MD_MEMORY_DISABLED` (`reason: "disabled"`) code and retains ancestor protection. `global` is reserved as the shared-memory scope card name, and the Character Library prevents creating a new card with that name. If an existing card is named `global`, keep the original card and its existing files (the card editor has no rename control): create a new card with a different name, copy the persona text into it, and rebind sessions, workspaces, or the default to the new card. The plugin does not automatically move existing files or treat shared history as private memory for the new card. To keep using shared memory, explicitly set `memory.scope: "global"`.

**Refusal reasons and check order:** (1) `disabledCards` and delegated-ancestor disabled protection are checked first, in both `persona` and explicit `global` modes; (2) explicit `memory.scope: "global"` uses shared memory directly and no longer rejects on unresolved persona bindings; (3) in default `persona` mode, session → workspace → default card resolves strictly layer by layer, stopping at the first `none`, stale binding, conflict, or path mismatch without falling through; (4) after a card resolves, the reserved name `global` is checked; (5) writes recheck settings after the async window and before commit.

| `reason` | `code` | Layer / precedence | Fix |
| --- | --- | --- | --- |
| `disabled` | `SOUL_MD_MEMORY_DISABLED` | Checked first (including delegated ancestors), in both scopes | Re-enable memory for the card in the card editor, or use a card with memory enabled; explicit `global` does not bypass it |
| `none` | `SOUL_MD_MEMORY_SCOPE` | Explicit `none` at the session, workspace, or default layer; `source` names the layer | Choose a valid persona card for that layer (per `source`), or explicitly set `memory.scope: "global"` |
| `stale_card` | `SOUL_MD_MEMORY_SCOPE` | Session, workspace, or default binding references a missing card; never falls through | Restore or choose an existing card and rebind, or explicitly set `global` |
| `conflict` | `SOUL_MD_MEMORY_SCOPE` | Workspace layer: equivalent path keys disagree | Remove or align the duplicate workspace bindings, or explicitly set `global` |
| `workspace_path_mismatch` | `SOUL_MD_MEMORY_SCOPE` | Workspace layer: configured path does not match the session workspace path | Reassign the workspace persona in settings, or explicitly set `global` |
| `subagent_unbound` | `SOUL_MD_MEMORY_SCOPE` | Default layer: delegated child has no binding of its own | Bind a card to the child's workspace, set a default card, or explicitly set `global`; parent session bindings are not inherited |
| `unbound` | `SOUL_MD_MEMORY_SCOPE` | Default layer: a regular session has no binding at all | Choose/create a card as default or bind it to the session/workspace, or explicitly set `global` |
| `reserved_global` | `SOUL_MD_MEMORY_SCOPE` | After resolving a card: card name is `global` (case-insensitive, ignoring surrounding whitespace and trailing dots) | Keep the original card/files, create a different-name card, copy the persona, and rebind (no automatic move of shared history), or explicitly set `global` |
| `scope_changed` | `SOUL_MD_MEMORY_SCOPE` | `memory_append` / `memory_rewrite` pre-commit recheck after the async window | Retry with current settings; if the new settings are disabled or unresolved, rejection uses that `disabled` or unresolved reason instead |

`disabled` uses code `SOUL_MD_MEMORY_DISABLED`, not `SOUL_MD_MEMORY_SCOPE`; every other row uses `SOUL_MD_MEMORY_SCOPE`. `scope_changed` is returned only when settings move to another resolvable target after an async write starts and before commit; it likewise creates no directory, copies no legacy memory, and changes no existing file. If the new settings are themselves disabled or unresolved, rejection uses that new state's reason instead.

Delegated children do not inherit their parent's session-level binding: they resolve against their own session choice, a workspace binding matching their own working directory, then the default card. A child with its own workspace binding or a default card still uses that persona; `subagent_unbound` is returned only when resolution reaches the default layer with no binding at all. `skipSubagents` only controls whether persona/memory sections are injected into child prompts and does not change the memory tools' scope; disabled-card ancestor protection still walks the parent chain.

After upgrading, older users with no persona cards who relied on the previous implicit fallback to shared memory are rejected too. To keep that shared-memory workflow, explicitly select **Global memory** under **Character Library → Settings → Memory → Memory scope** (or set `memory.scope: "global"` in configuration). This is a profile-wide setting; there is no per-call bypass parameter. Explicit `global` still reads and writes only shared memory and never moves or deletes existing files. For persona isolation, create a card and set it as the default or bind it to a workspace/session; if an existing configuration has a card named `global`, keep the original card and files as described above, create a different-name card, copy the persona, and rebind it. Do not automatically move shared history or treat it as private memory for the new card.

`memory.dir` selects the memory root and defaults to `$DSH_HOME/soul-md/memory`. The current DSH host exposes settings only per profile plugin entry and has no workspace/project settings API a plugin can read, so the effective order is **profile setting > default directory**; a project-level override is not available. Absolute values are used as-is and relative values resolve under `$DSH_HOME`.

An invalid value fails closed. A non-string, a path that is an existing file, or a path that cannot be created or accessed makes every `memory_*` tool reject with an error naming `memory.dir` and the resolved path; prompt injection and recall also stop instead of reading the default directory or global memory from another directory.

With an explicit root, when a scope has no memory there but the default root has some, the first read (or the first write, before it appends) copies `core.md`, `topics/*.md` and the legacy single file once and logs the import. Old files are kept. Later runs do not import again and never overwrite newer data in the configured root. This is copy-on-first-read, not a cross-directory read fallback. The copy runs only after memory access passes persona/scope resolution; rejected access never creates the directory, imports legacy data, or touches memory files.

`memory_append` and `memory_rewrite` results and receipts report the actual scope written; `memory_read` reports the actual read `source` (the resolved card or the fallback `global`).

With layered memory enabled, ask the agent to review the current conversation with `memory_digest`. It sends recent conversation text and relevant memory excerpts to the current model and returns proposed additions, rewrites, or deletions for your review.

Switching memory scope changes which files later requests can access. Existing memory files stay in place. Content already in conversation history, runtime-context snapshots, or tool results stays in the session after a scope change or after memory is turned off.

Keyword search is lexical, not semantic vector search. Recall supplies topic keys and summaries only; full text requires a tool read, and the injection budget still applies. With recall enabled and topics present, up to one quarter of the total budget is reserved for dynamic recall, so a long core does not crowd it out and the system prefix remains stable. The full topic index remains enabled by default so the model can discover topics without a lexical match; with many topics, `recall` index mode reduces resident content. Runtime context uses user-message snapshots. If the host disables or does not support runtime context, recall falls back to the system prompt. Older snapshots may remain in conversation history until compaction. `topic: "core"` or `"core.md"` targets resident core; existing `topics/core.md` is not moved automatically. Back it up and inspect it before manually reorganizing.

Explicitly saved settings keep their values; options not set use the new defaults. Layered memory reads existing single-file memory and preserves its contents when first appending to core.

The topic index and recall summaries use the heading and first body line of the last `## YYYY-MM-DD` section, including the timestamped headings written by `memory_append`. Without a dated section, they use the file's first heading and first body line. `memory_append` suggests consolidation when a topic exceeds 8 KiB after an append. To merge duplicates or resolve conflicting conclusions, read the whole topic with `memory_read(topic)`, then use `memory_rewrite` to put the current summary first and move old conclusions into `###` subsections under History.

With no `topic`, `memory_read` returns the core file body in `content` and the topic index in a separate `index` field. The index is rendered from `topics/*.md` on every assembly and belongs to no memory file: `memory_rewrite` strips a copied index section before writing and reports the stripped byte count, an index snapshot stored in `core.md` by an older release is ignored on read and injection, and the next append or rewrite clears it from the file. Single-file memory (layered mode off) is untouched, so a heading of that name stays ordinary content there.

Persona settings live in the current profile; memory defaults to `$DSH_HOME/soul-md/memory/` and can be changed with `memory.dir`. Back up and manage those files as needed. The interface follows the DSH language setting.

## Development and feedback

- `npm test` runs the project tests. The [historical detailed documentation](https://github.com/Scorp1o117/dsh-soul-md/blob/c248af33a8b3215b771ed52c1e2395a56a717908/README.md) preserves older configuration and migration details; install commands and compatibility information may be outdated.
- [npm](https://www.npmjs.com/package/dsh-soul-md) · [Issues](https://github.com/Scorp1o117/dsh-soul-md/issues) · [MIT License](LICENSE)
