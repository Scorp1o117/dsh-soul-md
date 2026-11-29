# Soul MD 角色卡库本地验收

在当前 Orca worktree 的浏览器标签打开 `http://127.0.0.1:33173/`，从 DSH 左侧栏进入 **角色卡库**。新浏览器会话可复制下方日志显示的本地访问链接。DSH 如显示登录或添加 API Key 的提示，关闭提示即可查看合成测试数据。

```powershell
Get-Content .\node_modules\.persona-qa\web.stdout.log | Select-String 'dsh web:'
```

## 界面与数据

- 卡库按封面展示已有角色和默认角色。可搜索、创建、编辑、设置默认角色，或在 **设置** 中调整工作区分配、会话选择器和长期记忆。
- 角色编辑器可以一起保存 Markdown、封面和单卡记忆设置。保存结果经宿主回读确认，冲突时保留草稿。已有卡片用名称生成稳定的自动封面，可选六张原创内置封面，也可从本地选择 8 MB 内的 PNG、JPEG 或 WebP。图片在浏览器内居中裁剪和压缩，保存后使用可选的 `cardCovers` 元数据。已有卡名继续作为存储标识。
- Bluma 的公开图库提供了整卡可点击、从预览进入详情和尊重减少动态效果偏好的交互参考。界面和封面使用本项目样式实现。其 MCP 需要账号密钥，本地验证使用公开资源。 [Bluma](https://bluma.design/) · [Bluma MCP](https://bluma.design/mcp)
- 书册、搜索、加号、对勾和返回图标取自 `kubai-icons-static` 0.18.0 的线稿，以 React 路径内联，许可证随包保留。 [Kubai 图标技能](https://icons.kubai.design/skill/) · [Kubai MIT 许可说明](https://icons.kubai.design/license/)

## 宿主与验证

- 原生入口使用 `sidebar.panellist` 和同 ID 的 `main` 键 `soul-md-character-library`。**插件 → 已安装插件 → 人设与记忆** 的 `plugins.bundle.config` 继续提供同一个界面，两个入口共享 `soul-md` 设置范围。 [DSH 侧栏扩展](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/client/ui-sidebar/README.md#global-panel-entries) · [DSH 布局](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/client/ui-layout/README.md) · [DSH 组件槽](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/subsystems/slots.md)
- 官方 Web **0.2.2-rc.5** 安装本地打包的插件并完成侧栏打开、六张测试卡创建和浏览、搜索、键盘编辑、默认角色选择、Markdown／封面／单卡记忆联合保存、重载回读、记忆作用域保存回读和插件详情入口。浏览器覆盖 1103 px 宽视图、390 px 窄视图、亮色、暗色和减少动态效果。
- 官方 Web **0.2.0-rc.2** 在另一个隔离配置中实际打开侧栏、保存测试卡和封面，并在重载后再次读取。两版 Web 均验证了自定义 PNG 的预览、保存与重载。0.2.0-rc.2 也验证了切回自动封面并重载。
- 查看了官方 Windows Desktop **0.2.2-rc.5** 的 `app.asar`，内置侧栏、布局和插件管理客户端包含以上扩展点。已运行的 Desktop 应用持有单实例锁，交互验收使用隔离 Web，尚未在原生 Desktop 窗口操作。
- `npm test` 共 103 项通过。打包清单包含浏览器和宿主入口以及 Kubai 的 MIT 许可证。

## 界面打磨（第二轮）

- 卡面：封面比例改为 1.35:1 并加分隔线，标题最多两行，预览在默认标签之前；悬停有阴影抬升，选中卡有浅色底和强调色标题；禁用态降低不透明度。
- 编辑器：标题区下方加分隔，内容、封面、记忆分成三组，封面组有独立底色；保存是实心主按钮，撤销/设为默认是描边次按钮，删除是无边框危险按钮。
- 吸底操作栏：`.sm-editor-actions` 改为 `position:sticky; bottom:0`，宽屏和 390 px 窄屏下滚动时保存/撤销/删除都留在可见区，窄屏按钮等分并预留安全区。
- 主题：所有新增颜色都用 `--sm-*` 令牌和 `color-mix` 推导，暗色继续由宿主的 `body[data-ds-dark-theme]` 切换；补了 `prefers-contrast: more` 时加深边框。
- 键盘：卡片是原生 button，Tab 可聚焦，Enter/Space 打开，3px focus 环；编辑器内 Esc 关闭（有未保存改动时先弹确认），关闭后焦点回到卡片；卡片 aria-label 带"默认角色"，编辑器 form 和操作组带 aria-label，未保存提示是 `role=status`。
- 新增 `tests/library-ui.test.mjs`（3 项），`npm test` 共 106 项通过。

在 DSH Web 0.2.2-rc.5 预览里（1103 px 和 iPhone 12 仿真 390 px）复验：从左侧栏键盘打开角色卡库；Space 打开卡片，修改内容保存后重载仍在，再改回原文；上传 `demo-cover.png` 后编辑器预览出现图片，保存并重载后卡面仍显示自定义封面；Esc 在有改动时弹出放弃确认，确认后回到卡片列表。暗色截图通过给 body 加 `data-ds-dark-theme` 模拟宿主切换，未走宿主设置菜单。原生 Windows Desktop 窗口内的交互仍未验证。
## 截图

- [亮色卡库与编辑器](library-light.png)
- [暗色卡库与编辑器](library-dark.png)
- [保存并重载后的自定义封面](custom-cover-light.png)
- [暗色设置页](settings-dark.png)
- [390 px 卡库](library-narrow.png)
- [390 px 编辑器与键盘焦点](editor-narrow.png)

## 变更文件

- `client.js` 和 `index.js` 提供角色卡库、原生入口、封面存储和保存逻辑。
- `tests/client-write-flow.test.mjs`、`tests/plugin-page.test.mjs` 和 `tests/settings-atomic-write.test.mjs` 覆盖保存冲突、原生入口与插件详情，以及设置写入。
- `README.md`、`README.en.md` 和 `VERIFICATION.md` 记录使用入口与验证。`vendor/KUBAI-LICENSE` 随包保留许可。
