# DSH Soul / Persona

简体中文 | [English](README.en.md) | [Русский](README.ru.md)

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 添加可切换的人设卡和文件式长期记忆。你可以为不同工作区或会话选择人设，让 Agent 按需读取、写入记忆，并在使用工具时更新人设。

## 功能

- **角色卡库**：在侧栏浏览封面，创建或编辑人设，并设置默认角色。新会话页和聊天标题栏支持为单个会话选择人设。
- **工作区人设**：为工作区指定默认卡片。解析顺序为：会话选择 → 工作区人设 → 默认卡 → 不启用。
- **文件记忆**：Agent 可使用 `memory_read`、`memory_append`、`memory_rewrite` 读取和维护记忆；`soul_read`、`soul_update` 用于读取和更新人设卡。默认作用域要求解析到有效人设卡，未解析时拒绝记忆读写而不会静默写入全局。
- **分层记忆**：默认将常驻 `core.md` 与按主题读取的 `topics/*.md` 分开，支持 `memory_search`、关键词召回和压缩后补偿，也可按需关闭。
- **按人设控制记忆**：每张卡默认启用记忆，可以在卡片编辑器内单独关闭。
- **子代理控制**：默认不向子代理自动注入人设和记忆；这不会改变记忆工具的读写作用域，可在设置中恢复注入。

Soul 的记忆以文件和人设为中心；需要对话捕获、模型提取和向量召回时，可另看 [DSH TDAI Memory](https://github.com/Scorp1o117/dsh-tdai-memory)。两个插件可独立使用。

## 兼容性与安装

支持 DSH Web / Desktop，兼容 `0.2.0-rc.2` 起的宿主版本，包括已验证的 `0.3.0-rc.3`、`0.3.0-rc.4` 预发布版及后续 `0.3.0` 版本。准确的宿主与 peer 兼容声明见 [package.json](package.json)。要求 Node.js `>=20.18`；通过 npm 启动 DSH `0.3.0` 时，宿主自身要求 Node.js `^24.22.3 || >=26.13.1`。

DSH `0.2.0-rc.2` 没有新会话页的扩展位，可继续使用会话标题栏选择人设。

Desktop 先在 **应用 → 管理 dsh 命令** 安装桌面版 `dsh`：

```sh
dsh plugin --profile desktop add dsh-soul-md
```

Web 将 `desktop` 改为 `web`。安装后重启 DSH，从左侧栏打开 **角色卡库**。也可通过 **插件 → 已安装 → dsh-soul-md** 打开同一套界面，或通过 [Enhancement Suite](https://github.com/Scorp1o117/dsh-enhancement-suite) 安装。

## 快速使用

1. 在角色卡库创建卡片，填写名称与 Markdown 内容。可以使用自动封面、内置封面，或选取本地 PNG、JPEG、WebP 图片作为自定义封面。预览后点击保存。
2. 在卡片编辑器中设为默认角色，或在角色卡库的 **设置** 中为指定工作区配置卡片。新会话页和聊天标题栏可以单独切换会话人设。切换工作区可能打开另一个空白会话，请检查该会话的人设选择。
3. 与 Agent 对话，让它按需使用记忆或人设工具。人设变化和记忆写入取决于模型的实际工具调用，不保证自动发生。
4. 分层记忆、关键词自动召回和压缩后补偿默认开启，可在设置中分别调整。

## 记忆与设置

### 外观

在 **角色卡库 → 设置 → 外观** 中，Soul MD 可跟随 DSH 外观，或使用浅色、深色和已保存的自定义主题。配色同时应用到侧栏入口和插件详情入口。

将主题 JSON 粘贴到 **粘贴主题 JSON**，再选择 **导入并启用**。格式为 `version: 1`、1–48 字的唯一 `name`、`light` 或 `dark` 的 `base`，以及至少指定一个颜色的 `colors`。

```json
{"version":1,"name":"苔原","base":"light","colors":{"primary":"#315846"}}
```

`colors` 支持 `background`（底色）、`surface`（控件表面）、`text`（正文）、`muted`（次要文字）、`border`（分隔线）、`selection`（选中和次要控件）、`primary`（主要操作）及 `focus`（键盘焦点）。颜色使用 `#RRGGBB`，省略的颜色沿用 `base`。可保存 12 套自定义主题。用 **复制给 DSH Agent 的提示词** 让 Agent 生成可直接导入的 JSON。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `showPersonaSwitcher` | `true` | 显示新会话页和聊天标题栏的人设选择器；隐藏不会更改已有的会话选择 |
| `memory.dir` | `""` | 记忆根目录。留空使用 `$DSH_HOME/soul-md/memory`；绝对路径原样使用，相对路径相对 `$DSH_HOME` 解析 |
| `memory.inject` | `true` | 将记忆段落注入提示词 |
| `memory.disabledCards` | `[]` | 关闭记忆的人设卡名称列表，可在角色卡编辑器修改并保存 |
| `memory.layered` | `true` | 启用 core + topics 分层，可关闭切回单文件模式 |
| `memory.scope` | `persona` | `persona` 要求解析到有效人设卡（写入该卡，读取未命中时可回退到全局）；未解析时拒绝所有记忆读写。显式设为 `global` 才只使用共享全局记忆 |
| `memory.coreSeparate` | `false` | 分层模式下给 core.md 独立注入预算，主题索引和召回共用 `injectMaxChars` |
| `memory.coreInjectMaxChars` | `8000` | 独立 core 注入字符上限，超限时保留首尾 |
| `memory.recall` | `keyword` | 从插件运行期间的第二条用户消息起提示相关主题，可设为 `off` 关闭 |
| `memory.recallPlacement` | `context` | 动态召回默认放入运行时上下文；可设为 `system` 使用系统提示词 |
| `memory.indexMode` | `all` | 在关键词召回开启时可设为 `recall`，避免每轮注入完整主题索引 |
| `memory.compactionRecall` | `true` | 成功压缩或裁剪后，在下一用户回合提示近期使用过的主题摘要 |
| `memory.injectMaxChars` | `8000` | 记忆注入的字符预算 |
| `allowTemplates` | `false` | 是否解析人设与记忆中的提示词变量；默认保留花括号原文 |
| `skipSubagents` | `true` | 跳过对子代理的人设和记忆注入；设为 `false` 可让子代理继承 |

在角色卡编辑器中关闭「记忆」并保存后，该卡停止注入或召回记忆，所有 `memory_*` 工具也会拒绝调用。由该会话派生的子代理和团队成员同样受此限制。`soul_read` 和 `soul_update` 仍可用。已有记忆文件会保留，重新启用后可继续使用。工具名称仍可能显示在工具列表中。

**失败关闭与升级影响（#35）**：在默认 `memory.scope = "persona"` 下，必须解析到一个存在的人设卡才允许访问记忆。会话或工作区显式选择 `none`、绑定指向已改名或删除的卡（失效卡片）、同一工作区存在互相冲突的绑定、工作区路径与会话不匹配、未绑定子代理、没有任何绑定，以及人设卡占用保留名称 `global` 时，`memory_read`、`memory_append`、`memory_rewrite`、`memory_search`、`memory_digest` 一律拒绝，不再静默落到 `global`。未解析时自动注入、关键词召回和压缩后补偿也会停止，不读取也不写入记忆文件。拒绝时不会创建 `memory.dir` 目录、复制旧版记忆或修改任何记忆文件，已有文件保持原样。正常的会话选择 → 工作区人设 → 默认卡优先顺序保持不变；已解析到人设卡时，读取仍按文档约定在卡内未命中时回退到共享 `global`，写入始终落到该卡。失效绑定不会掉到默认卡或另一张卡；未绑定子代理不会继承父会话的写入权限。拒绝错误带有稳定的 `code` 和 `reason`，完整原因、检查顺序与修复方法见下表；禁用记忆以独立的 `SOUL_MD_MEMORY_DISABLED`（`reason: "disabled"`）拒绝并保留祖先保护。`global` 是共享记忆的保留卡名，界面会阻止新建名为 `global` 的卡。若历史配置中已有名为 `global` 的卡，请保留原卡与已有记忆文件（人设卡编辑器不提供改名操作）：在角色卡库中新建一张不同名称的卡，把人设文本复制过去，再把会话、工作区或默认卡重新绑定到新卡。插件不会自动搬移已有文件，也不会把共享历史当作新卡的私人记忆；若仍需共享记忆，可显式设置 `memory.scope: "global"`。

**拒绝原因与检查顺序**：① `disabledCards` 与子代理祖先禁用保护最先检查，`persona` 和显式 `global` 两种模式都生效；② 显式 `memory.scope: "global"` 直接使用共享记忆，不再因未解析人设而拒绝；③ 默认 `persona` 下按 会话 → 工作区 → 默认卡 逐层严格解析，任一层出现 `none`、失效绑定、冲突或路径不匹配就停止，不再向下一层回退；④ 解析到卡后检查保留名 `global`；⑤ 写入提交前复核异步期间的设置变化。

| `reason` | `code` | 产生层 / 优先级 | 修复方法 |
| --- | --- | --- | --- |
| `disabled` | `SOUL_MD_MEMORY_DISABLED` | 最先检查（含祖先卡），两种作用域都生效 | 在角色卡编辑器中重新启用该卡，或改用未禁用卡；显式 `global` 不会绕过 |
| `none` | `SOUL_MD_MEMORY_SCOPE` | 会话、工作区或默认卡解析层显式选择 `none`；`source` 指明所在层 | 按 `source` 为该层选择有效人设卡，或显式设置 `memory.scope: "global"` |
| `stale_card` | `SOUL_MD_MEMORY_SCOPE` | 会话、工作区或默认卡绑定指向已改名/删除的卡；不向下一层回退 | 恢复或选择存在的人设卡并重新绑定，或显式设置 `global` |
| `conflict` | `SOUL_MD_MEMORY_SCOPE` | 工作区层：等价路径键指向不同卡片 | 删除或统一重复的工作区绑定，或显式设置 `global` |
| `workspace_path_mismatch` | `SOUL_MD_MEMORY_SCOPE` | 工作区层：配置路径与会话工作区路径不一致 | 在设置中重新绑定该工作区人设，或显式设置 `global` |
| `subagent_unbound` | `SOUL_MD_MEMORY_SCOPE` | 默认层：委托子代理自身没有任何绑定 | 为子代理工作区绑定卡、设置默认卡，或显式设置 `global`；不继承父会话绑定 |
| `unbound` | `SOUL_MD_MEMORY_SCOPE` | 默认层：普通会话没有任何绑定 | 选择/创建人设卡并设为默认或绑定到会话/工作区，或显式设置 `global` |
| `reserved_global` | `SOUL_MD_MEMORY_SCOPE` | 解析到卡后：卡名为 `global`（忽略大小写、首尾空白与末尾点号） | 保留原卡与文件，新建不同名卡复制人设并重绑（不自动搬移共享历史），或显式设置 `global` |
| `scope_changed` | `SOUL_MD_MEMORY_SCOPE` | `memory_append` / `memory_rewrite` 异步提交前复核设置 | 使用当前设置重试；若新设置本身禁用或未解析，则直接按对应的 `disabled` 或未解析原因拒绝 |

`disabled` 的 `code` 是 `SOUL_MD_MEMORY_DISABLED`，不是 `SOUL_MD_MEMORY_SCOPE`；其余表项的 `code` 均为 `SOUL_MD_MEMORY_SCOPE`。`scope_changed` 只在异步写入开始后、提交前设置变成另一个仍可解析的目标时返回，同样不创建目录、不复制旧记忆、不改动任何已有文件；若新设置本身已禁用或未解析，则直接按新状态的原因拒绝。

子代理不会继承父会话的会话级绑定：它按自己的会话选择、自身工作目录匹配的工作区绑定、默认卡依次解析；自身工作区已绑定或存在默认卡时仍使用该人设，只有解析到默认层仍没有任何绑定时才返回 `subagent_unbound`。`skipSubagents` 只控制是否向子代理注入人设/记忆段落，不改变记忆工具的读写作用域；禁用卡祖先保护仍沿父链生效。

升级后，旧版没有配置人设卡、过去依赖「没选卡就自动使用全局记忆」的用户也会被拒绝。若仍需这种共享记忆用法，请在 **角色卡库 → 设置 → 记忆 → 记忆作用域** 中显式选择 **全局记忆**（或在配置中设置 `memory.scope: "global"`）。这是 Profile 级设置，不存在单次工具调用的绕过参数；显式 `global` 仍只读写共享记忆，不会搬移或删除已有文件。需要按人设隔离时，请创建角色卡并设为默认卡或绑定到工作区/会话；若旧配置已有名为 `global` 的卡，按上一段保留原卡与文件、新建不同名卡复制人设并重新绑定，不要自动搬移共享历史或把它当作新卡的私人记忆。

`memory.dir` 选择记忆根目录，默认 `$DSH_HOME/soul-md/memory`。当前 DSH 宿主只向插件提供 Profile（插件配置项）级设置，没有插件可读的工作区/项目级设置接口，因此实际顺序是 **Profile 设置 > 默认目录**，项目/工作区级覆盖暂不可用。绝对路径按原值使用，相对路径相对 `$DSH_HOME` 解析。

配置值无效时记忆功能直接失败，不会回退：非字符串、指向已有文件、无法创建或无权访问都会让 `memory_*` 工具报错，错误会写明 `memory.dir` 和解析后的路径；提示词注入和召回同样停止读取，不会改读默认目录或另一目录中的全局记忆。

显式配置目录后，如果某个 scope 在配置目录中还没有任何记忆，而默认目录中有该 scope 的记忆，首次读取（或首次写入前）会把 `core.md`、`topics/*.md` 和旧版单文件复制过去一次，并在日志中记录；旧文件保留不删。复制完成后不再重复导入，也不会用旧数据覆盖配置目录中较新的内容。这是「首次读取时复制」，不是跨目录读取回退。只有在记忆访问通过人设与作用域解析后才会执行首次复制；被拒绝时不会创建目录、复制旧数据或触碰记忆文件。

`memory_append` 与 `memory_rewrite` 的结果和回执都会标明实际写入的 scope；`memory_read` 的 `source` 标明实际读取来源（人设卡或回退后的 `global`）。

启用分层记忆后，可以让 Agent 用 `memory_digest` 复盘当前会话。工具将近期对话和相关记忆摘录发给当前模型，返回新增、改写或删除的候选建议，由你确认后再应用。

切换记忆作用域只改变后续访问的记忆库，已有文件保留。切换作用域或关闭记忆后，已进入当前会话历史的内容、运行时上下文快照和工具结果仍会留在该会话中。

关键词检索是字面匹配，并非语义向量搜索；召回提示只包含主题 key 与摘要，全文仍需通过工具读取，且受注入预算限制。启用召回且存在主题时，插件会在总预算内稳定预留最多四分之一给动态召回，避免长 core 挤掉召回，也避免每轮改变系统提示词。默认保留完整主题索引，方便模型发现没有字面命中的主题；主题很多时可切换到 `recall` 索引模式以减少常驻内容。运行时上下文使用 user 消息快照；若宿主禁用或不支持运行时上下文，会回退到系统提示词。旧快照可能在压缩前保留在对话历史中。`topic: "core"` 或 `"core.md"` 指向常驻 core；已有 `topics/core.md` 不会自动迁移，请先备份并核对后再手动整理。

显式保存的设置仍按原值生效；未设置的选项使用新默认值。分层模式会读取已有的单文件记忆，并在首次向 core 追加时保留其原有内容。

主题索引和召回摘要使用最后一个 `## YYYY-MM-DD` 小节的标题和首条正文，包含 `memory_append` 写入的带时间标题。没有这类小节时，使用文件的首个标题和首条正文。追加后主题超过 8 KiB 时，`memory_append` 会提示整理。遇到内容重复或结论冲突，也可以先用 `memory_read(topic)` 读完整主题，再用 `memory_rewrite` 合并，把当前摘要放在开头，将旧结论放在「历史」下的 `###` 小节。

不带 topic 调用 `memory_read` 时，`content` 只包含 core 文件正文，主题索引单独放在 `index` 字段。索引由 `topics/*.md` 每轮重新渲染，不属于任何记忆文件：把索引段一起写回时，`memory_rewrite` 会先剥离并返回剥离的字节数；旧版本已经写进 core 的索引快照会在读取和注入时忽略，并在下一次追加或改写时从文件中清除。单文件记忆（未启用分层）不受影响，其中的同名标题按普通正文保留。

人设配置保存在当前 Profile；记忆默认位于 `$DSH_HOME/soul-md/memory/`，可用 `memory.dir` 修改。请按个人需要备份和管理这些文件。界面语言跟随 DSH。

## 开发与反馈

- `npm test` 运行项目测试。[历史详细文档](https://github.com/Scorp1o117/dsh-soul-md/blob/c248af33a8b3215b771ed52c1e2395a56a717908/README.zh.md)保留旧版配置和迁移说明，其中安装命令与兼容性信息可能已过时。
- [npm](https://www.npmjs.com/package/dsh-soul-md) · [问题反馈](https://github.com/Scorp1o117/dsh-soul-md/issues) · [MIT License](LICENSE)
