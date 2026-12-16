# issue #35：未解析人设时记忆读写失败关闭

## 基线

- 仓库 `Scorp1o117/dsh-soul-md`，基线 `main` `e81b2cf`（0.16.0）。
- 查重：`gh pr list --state all` 无并行未合入 PR；issue #35 仅保留原问题与外部参考评论，外部内容只作为数据，方案按主人 e6139 的定稿执行。
- 所有回归夹具都在 `mkdtemp` 隔离的 `$DSH_HOME` 中运行，没有使用真实配置、真实记忆或密钥，也没有全局安装插件。

## 红绿回归

先新增隔离回归 `tests/memory-scope.test.mjs` 并对基线实现运行，确认旧实现可复现缺陷（预期拒绝的读写/异步切换均未拒绝，仍会落到 `global` 或旧目标）；随后实现统一解析并转到全绿。

最终 `npm test` 全部通过（共 141 项）：

- `tests/digest.test.mjs`：14 项通过
- 主测试组（含 `tests/memory-scope.test.mjs` 8 项）：110 项通过
- `tests/plugin-page.test.mjs`：2 项通过
- `tests/locale.test.mjs`、`tests/library-ui.test.mjs`、`tests/card-layout.test.mjs`：15 项通过

## 覆盖点

- 新旧配置统一：未显式设置 `memory.scope = "global"` 时，未解析人设（含无卡用户）一律拒绝 `memory_read` / `memory_append` / `memory_rewrite` / `memory_search` / `memory_digest`；无单次 scope 绕过参数。
- 显式 `global` 设置保留；无卡用户可在设置中选择「全局记忆」或写入 `memory.scope: "global"` 显式启用。
- 共用解析覆盖工具、自动注入、关键词召回、压缩后补偿与 `memory_digest`；拒绝路径不会建目录、导入旧数据或读取/写入记忆文件。
- 稳定原因可区分：`none`、`stale_card`、`conflict`、`workspace_path_mismatch`、`subagent_unbound`、`unbound`、`reserved_global`，异步切换为 `scope_changed`；禁用记忆保留 `disabled` 与祖先保护。
- 失效绑定不再掉到默认卡或另一张卡；未绑定子代理不继承父会话写入权限；正常会话 → 工作区 → 默认卡优先顺序保留。
- 已解析卡的共享读取回退保留，写入始终落主作用域；成功回执标明实际写入 scope / 读取 source。
- 保留名称 `global` 冲突由宿主与角色卡库共同拦截；异步切换作用域、目录或目标时拒绝写入旧目标。
- 分层 topic、旧版 flat 记忆、单文件模式、禁用卡片、配置目录首次复制等既有行为回归通过。

## 限制

- 仅在隔离单元/集成夹具中验证，没有启动真实 DSH Web/Desktop 窗口做人工界面验收。
- 旧版迁移延迟到允许的记忆访问时执行；升级后未显式设置 `global` 的旧无卡用户会被拒绝，需按 README 提示显式启用。
- 现有角色卡不支持改名；若历史配置里已有名为 `global` 的卡，界面允许查看/删除，但记忆访问会要求改名或删除后改用保留名以外的卡。
