
## 2026-10-17: 0.10.1, DSH 0.2.1-rc.1

- Full npm test command passed in a fresh npm dependency tree using the published DSH 0.2.1-rc.1 packages (42 Node test-runner cases, plus any script assertions). No skipped test-runner cases.
- Packed package installed with the official DSH CLI into an isolated Web profile. Configuration composition succeeded; the Web service started and authenticated HTTP returned 200. All six plugin bundles appeared enabled in the running UI.
- engines.dsh and every DSH peer range accept 0.2.0-rc.2 and 0.2.1-rc.1; unverified 0.2.1 alpha releases remain excluded.
- Reasoning page was opened, left, reopened, edited, saved, and refreshed. The saved value persisted and automatic reasoning augmentation remained off. Backend regressions cover repeated reconciliation after native removal, explicit opt-in, preserved custom declarations, and gateway-only writes.
- New packaged Desktop 0.2.1 was not exercised; these results verify Web. Motion UI was excluded from the adaptation.

## 2026-10-17: 0.10.2, DSH 0.2.1-rc.2

- Full npm test passed in fresh dependencies using published DSH 0.2.1-rc.2 packages: 42 Node test-runner cases plus script assertions, with no failed or skipped cases.
- Official CLI installed the packed plugins in an isolated Web profile. Configuration composition, service startup and authenticated HTTP 200 passed.
- engines.dsh and DSH peer ranges accept 0.2.0-rc.2, 0.2.1-rc.1 and 0.2.1-rc.2, while unverified alpha releases remain excluded.
- Source comparison found no change to the tool, system-prompt, settings or pi-ai interfaces used by these plugins. Native reasoning settings retain the opt-in augmentation policy.
- This verification covers Web. Motion UI and the Desktop application are handled separately. No real-model generation was requested.

## 2026-10-24: 0.10.3, DSH 0.2.1-rc.3

- Full npm test passed in fresh dependencies using published DSH 0.2.1-rc.3 packages: 42 Node test-runner cases plus script assertions, with no failed or skipped cases.
- Official CLI installed the packed plugin in an isolated Web profile built from the shipped web template. Configuration composition, service startup and authenticated HTTP 200 passed.
- engines.dsh and DSH peer ranges accept 0.2.0-rc.2, 0.2.1-rc.1, 0.2.1-rc.2 and 0.2.1-rc.3, while unverified alpha releases remain excluded.
- Source comparison of dsh-v0.2.1-rc.2...dsh-v0.2.1-rc.3 found no change to the tool, system-prompt, settings or pi-ai interfaces used by this plugin; the removed ctx.layout.entryVisibility and agentPresetNavigation APIs were not in use.
- This verification covers Web. The Desktop application was not exercised. No real-model generation was requested.

## 2026-10-31: DSH 0.2.1-rc.4 / rc.5 (local, unreleased)

- `npm test` passed. The directly declared DSH development SDKs resolve to 0.2.1-rc.5.
- Local package tarballs for all seven plugins installed into separate isolated Web profiles built from the official rc.4 and rc.5 templates. Each host started, served the authenticated Web UI, and showed all seven plugin pages as running without browser page exceptions.
- DSH rc.3→rc.5 source comparison found a changed reasoning Body slot, which these plugins do not use. DSH compatibility and SDK peer ranges accept rc.4 and rc.5 while retaining prior declared versions; 0.2.2-alpha.2 is not claimed.
- Issue #15: the header selector defaults to visible and can be hidden or restored in settings. React tests cover live updates, persistence across remounts, existing session choices, pending writes, and rejected writes; the settings switch was also hidden, reloaded, and restored in both rc.4 and rc.5 Web hosts.
- Native Desktop, external model calls, publication, and deployment were not exercised.

## 2026-10-31: 0.10.5, new-session persona selection

- The full `npm test` suite passed: 54 cases across the three Node test-runner invocations. Coverage includes both selectors, shared visibility, concurrent writes, failed saves, composer-block ownership, workspace/session changes, and first-prompt persona priority.
- The packed plugin was installed with the official CLI into isolated Web profiles using DSH 0.2.1-rc.4 and 0.2.1-rc.5. In both hosts, browser checks created a persona, selected it on the new-session page, switched between two workspaces with independent session selections, changed the Agent preset, and hid and restored the selectors. A delayed settings request kept the composer disabled until the save completed; the layout was also checked at a 640 px viewport.
- The 0.2.0-rc.2 Web host loaded the packed plugin, saved a card, and switched the visibility setting off and on without browser exceptions. That host does not declare the new-session slot; the existing header registration remains in place.
- These checks did not exercise native Desktop or send a real model request.

## 2026-11-01: 0.11.0, runtime recall and defaults

- The full `npm test` suite passed, including placement switching, the new default settings, preserved explicit settings, old single-file memory seeding, long-core recall budget and user-interface defaults.
- The actual DSH system-prompt assemblers from 0.2.0-rc.2, 0.2.1-rc.3 and 0.2.1-rc.5 were exercised against the plugin. Tests cover literal braces, a stable system prefix as recall changes, context refresh on hosts that support it, and system fallback when runtime context is suppressed. These are assembler integration tests, not full-host tests for every version.
- The packed plugin installed with the official rc.5 DSH CLI into a fresh isolated Web profile; profile composition succeeded and the authenticated Web root returned HTTP 200. The default settings were also rendered and exercised in the component tests.
- The MiniMax synthetic cache comparison that motivated the change is documented separately in the local benchmark. Native Desktop and a real-model request through this packaged plugin were not exercised for this release.

## 2026-11-04: 0.12.0, per-card memory and model switching

- `npm test` passed all 69 cases. Coverage includes per-card defaults and live changes, rejection before memory-file I/O, no global fallback, unaffected persona tools, delegated ancestry, settings persistence and refused writes.
- Real DSH system-prompt assemblers from 0.2.0-rc.2, 0.2.1-rc.3 and 0.2.1-rc.5 passed the integration suite, including agent-scoped model selection for context, system and disabled recall configurations. These are assembler tests, not full-host tests for every version.
- An isolated 0.2.1-rc.5 Web host with a synthetic provider received the newly selected model and provider after same-provider and cross-provider switches. The packaged plugin passed the same tests. A separate synthetic host verified disabled and enabled cards, the four memory tools, persona injection and tool access, and preservation of global memory.
- The tarball installed through the official CLI into an isolated Web profile, composed successfully and served an authenticated HTTP 200 response. Component tests cover the settings controls; native Desktop and real cloud model calls were not exercised.

## 2026-11-30: 0.13.0, Character Library

- Official DSH Web 0.2.2-rc.5 loaded the packed plugin in an isolated profile and opened **Character Library** from the actual sidebar. Browser checks covered searching, keyboard navigation, Markdown and cover edits, per-card memory, default selection, settings writes and persistence after reload. The Plugins detail page opened the same library with the saved data.
- Official DSH Web 0.2.0-rc.2 opened the same sidebar panel and retained a synthetic persona and its cover after reload. The installed official Windows Desktop 0.2.2-rc.5 package contains the same `sidebar.panellist`, `main` and `plugins.bundle.config` extension points. Interactive Desktop verification was not performed.
- Both Web versions previewed a local PNG as a 512 px compressed custom cover, confirmed the save, and showed the image in the gallery and editor after reload. The oldest Web version also restored an automatic cover after saving and reloading.
- The final polish was exercised in DSH Web 0.2.2-rc.5 in wide and narrow layouts. Browser checks covered keyboard editing and saving, restoring focus when returning to the gallery, visible save feedback, and reduced motion in the dark theme. The [verification report](evidence/issue-30/report.md) includes the screenshots and results from each pass.
- `npm test` passed 109 tests, including failed and conflicting saves that preserve the draft. The packed tarball contains `client.js`, `index.js`, and the Kubai MIT notice.

## 2026-11-30 · 0.14.0 Character Library redesign and themes

- The approved redesign was exercised in official DSH Web 0.2.2-rc.5. Checks covered the wide settings categories, narrow category selector and editor, keyboard navigation, cover and persona saves, and focus restoration. The appearance checks covered following DSH, explicit light and dark modes, custom JSON import and persistence, invalid input, shared settings across both entry points, and copying the Agent prompt in Chinese and English.
- Official DSH Web 0.2.0-rc.2 was exercised from the sidebar. Search, editing, saving and reloading, explicit dark mode persistence, and switching back to follow DSH passed. Native Windows Desktop window interaction was not tested.
- The [visual review report](evidence/maiwork-redesign/report.md) includes the screenshots and details for both Web hosts.

## 2026-12-11 · 0.15.0 Configurable memory directory (#31)

- `npm test` passed all 126 cases across the four Node test-runner invocations (14 + 101 + 2 + 9), with no failed or skipped cases. The new coverage resolves the default, blank, absolute, relative, wrong-type, existing-file and uncreatable forms of `memory.dir`; checks fail-closed tool reads/writes and prompt injection; imports legacy memory once without deleting old files or overwriting newer data; and exercises layered, single-file and global-fallback layouts under a configured root.
- Host API inspection used the installed `@deepseek-ai/dsh-*` 0.2.2-rc.2 packages. Settings are exposed per profile plugin entry (`ctx.settings`, `SettingsForms`, `ConfigEditor` and the profile patch); `dsh-workspace` records path/title/session membership only, and `dsh-working-directory` tracks the session directory. No plugin-readable per-workspace/project settings surface exists, so `memory.dir` is resolved as profile setting > default and no project override was invented.
- The legacy copy is copy-on-first-read (also before the first write) into the configured root. The old default directory is never modified or deleted, and a repeat run skips a scope that already has any memory in the configured root.
- Not verified: a packaged real DSH host with `memory.dir` set (the tests use the plugin host stand-in), native Desktop, and a real permission-denied directory. The uncreatable test uses a regular file as the parent path, which exercises the same clear error path as a failed `mkdir`.

## 2026-12-13 · 0.16.0 角色卡封面横版/竖版与上传不裁切 (#33)

- `npm test` passed all 132 cases across the four Node test-runner invocations (14 + 101 + 2 + 15), with no failed or skipped cases. The new `tests/card-layout.test.mjs` covers the `cardLayout` schema default, the crop-free long-edge cover pipeline, `object-fit: contain`, both layout frame ratios, the appearance row that writes `["cardLayout"]`, and aligned zh/en copy.
- Uploaded covers now keep the whole image: a `800×500` upload lands as `512×320` and a `600×800` upload as `384×512`, and both keep those dimensions after layout switches and a page reload. `prepareCover` no longer contains any center-crop math; the visible image is letterboxed on the theme paper tone (`var(--sm-paper, #f7f4ed)`, `#18181c` in the dark theme, `#fcfcfd` in light).
- An isolated DSH Web profile built from the shipped 0.2.2-rc.2 `web` template with the packed 0.16.0 tarball exercised both layouts in the real sidebar entry. `data-card-layout` was verified as `portrait` after reload, gallery cards measured `199×146` (landscape) and 3:4 (portrait), the editor preview `1.36` and `227×303` respectively, and the default-role row (54 px) and cover swatches (27 px) kept `object-fit: contain`.
- Screenshots and the layout measurements are in the [issue #33 report](evidence/issue-33/report.md); a same-image dark/light pair there shows the letterbox following the theme paper tone. Not verified: native Desktop, a real 9:16 upload, and the browser-side `jpeg` fallback path.

## 2026-12-24 · 0.18.0 DSH 0.3.0 compatibility (#38)

- `npm test` passed all 151 cases across the four Node test-runner invocations (14 + 120 + 2 + 15), with no failed or skipped cases. The new compatibility regression tests assert that `0.3.0-rc.3` through `0.3.0` satisfy `engines.dsh` and every DSH peer range under both plain semver and DSH's `{ includePrerelease: true }` evaluation, and that the installed DSH 0.3.0 `evaluatePluginCompatibility` accepts both `engines.dsh` and the DSH peer fallback. The new integration tests mount the real 0.3.0 `SystemPrompt`, `ToolsService`, and `NativeToolRegistry`, register all seven persona/memory tools, execute `soul_read`/`soul_update`/`memory_append`/`memory_read`, and assemble the persona/memory prompt sections. `section-render.test.mjs` now supplies the `sessionProjections` service that DSH 0.3.0's `SystemPrompt` injects, and the suite runs against React 19.3.1.
- The packed 0.18.0 tarball was installed into isolated profiles built from the published `@deepseek-ai/dsh` 0.3.0-rc.3 and 0.3.0-rc.4 Web templates. Both hosts registered `memory_append`, `memory_read`, `memory_search`, `memory_rewrite`, `memory_digest`, `soul_read`, and `soul_update`; the Plugins page listed the bundle; and browser checks opened **Character Library**, created, saved, reloaded, and retained a card in the selector with no console or page errors.
- Root cause: `0.17.0` declared `>=0.2.0-rc.2 || >=0.2.1-rc.1 || >=0.2.2-rc.1` ranges, which standard semver does not match for `0.3.0-rc.3` prereleases, so plain-semver peer and metadata checks rejected the bundle. DSH does not read `dshReleases` or `dsh.compatibility` at runtime, so editing those entries alone could not fix it; the installed 0.3.0 app-boot gate itself passes because it uses `includePrerelease: true`, and no plugin runtime API breakage was found on rc.3/rc.4. The fix makes the ranges match 0.3.0 prereleases under both semantics, widens React peers to include 19, and pins the test seams to 0.3.0-rc.4.
- Not verified: interactive native Windows Desktop Electron. The Web hosts from the same published 0.3.0-rc.3/rc.4 packages verified the host runtime, client bundle, and extension slots. DSH 0.3.0 itself requires host Node `^24.22.3 || >=26.13.1`; the plugin's own `engines.node` remains `>=20.18`.
