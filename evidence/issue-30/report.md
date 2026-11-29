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
## 动效（第三轮，参考 MaiWork）

- 视图切换：角色卡／设置改为分段控件，只有底下的 `.sm-library-nav-pill` 用 `transform: translateX` 滑动（180 ms），按钮、标签和页面结构不动。分类图标用 Kubai duotone-mono 分层图标（layout-grid、settings），操作仍用线稿。
- 卡片：悬停抬升 3px、加阴影、封面以底边为原点放大到 1.04，只在 `@media (hover: hover)` 下生效；按下 `scale(.985)` 回弹（90 ms）。打开详情：宽屏编辑器 8px 上移加淡入（240 ms），窄屏沿用单栏推进，编辑器从右侧 18px 推入，返回时列表淡入。
- 保存状态：保存按钮所在操作栏里有一个固定高度的状态位，依次显示 有未保存的改动／保存中（转圈）／已保存（对勾弹一下）／保存失败，草稿已保留／有冲突，草稿已保留。详细的错误原因仍在 `role=alert` 提示里。撤销按钮常驻（无改动时禁用），所以保存前后按钮、状态文字、缩略图坐标完全不变（实测宽屏 `[804,740,96,36]`、窄屏 `[31,734,112,36]` 保存前后一致）。保存成功后焦点移到编辑器标题，不会掉到 body。
- 只用 transform/opacity 做过渡。`prefers-reduced-motion: reduce` 下所有 transition/animation 关闭，卡片和封面不做位移缩放；选中态、焦点环和保存结果照常显示。
- 没有使用模态面板：窄屏是单栏推进，所以没有焦点陷阱；Esc 关闭编辑器（有改动先确认），关闭后焦点回到触发的卡片。
- 浮动操作栏试过毛玻璃（backdrop-filter），在 390 px 截图里出现过整栏发白，已去掉，改用不透明表面加顶部阴影。
- 新增图标文件在 `vendor/kubai-icons/`，带 NOTICE 指向 `vendor/KUBAI-LICENSE`。

实测（DSH Web 0.2.2-rc.5，Orca 浏览器，1103 px 和 iPhone 15 仿真 393 px）：键盘 Tab 到卡片、Enter／Space 打开、修改、Enter 保存（显示已保存）、Esc 或返回按钮回到列表且焦点回到原卡片；分段胶囊滑动结束位置与按钮对齐（98px 宽、x=415）；悬停时卡片 `translateY(-3px)`、封面 `scale(1.04)`；减少动态效果下两者都是 `none`，编辑器动画为 `none`，保存仍显示已保存；暗色通过 `orca set media --color-scheme dark` 由宿主切换（`data-ds-dark-theme` 由 DSH 自己加上）。重载后两张自定义封面仍在。测试用改动都已改回原文。失败和冲突两种状态由单元测试（`client-write-flow.test.mjs`）覆盖，没有在浏览器里制造真实冲突。

### 流程截图序列（选角色 → 编辑 → 保存 → 返回）

- 宽屏：[1 选中](flow-1-select.png)、[2 编辑](flow-2-edit.png)、[3 已保存](flow-3-saved.png)、[4 返回](flow-4-back.png)
- 窄屏：[1 选中](flow-narrow-1-select.png)、[2 推入编辑器](flow-narrow-2-editor.png)、[3 已保存](flow-narrow-3-saved.png)、[4 返回](flow-narrow-4-back.png)
- 其他：[设置亮色](settings-light.png)、[设置暗色](settings-dark.png)、[减少动态效果下保存（暗色）](reduced-motion-saved-dark.png)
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
