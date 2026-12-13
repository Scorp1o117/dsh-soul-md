# issue #33：角色卡封面「横版 / 竖版」验收

## 环境

- 本地打包 `dsh-soul-md-0.16.0.tgz`（`npm pack`），用官方 DSH CLI 0.2.2-rc.2 装进隔离 profile `$DSH_HOME/profiles/qa33`（从 `web` 模板新建，未复用日常 profile）。
- 启动命令：`dsh --profile qa33 --no-open --port 33180`，日志留在 `node_modules/.persona-qa/web.stdout.log`。
- 浏览器：Orca 内置浏览器（同一页面），宽屏视口 1103 × 900 与 1600 × 980；宿主默认深色主题，另用设置页「浅色」复核。
- 宿主当前为深色，因此除 `library-portrait-light.png` 外截图均为深色主题。

## 验收数据

三张角色卡，封面分别覆盖「内置 CSS 封面」「横版上传图」「竖版上传图」：

| 角色卡 | 封面 | 说明 |
| --- | --- | --- |
| 内置封面角色 | 内置 `dawn` | 六张内置封面是百分比定位的 CSS 构图，用来检查两种比例下的观感 |
| 横版封面角色 | 上传 `800×500` PNG | 左右两条色带（绿／琥珀）用于检查是否还裁左右 |
| 竖版封面角色 | 上传 `600×800` PNG | 上下两条色带（红／蓝）＋四角标记用于检查是否还裁头脚 |

## 结果

- 上传：两张图都按长边 512 等比缩放，`naturalWidth/naturalHeight` 分别为 `512×320` 与 `384×512`，比例完整保留；切换版式、刷新页面后仍是这两个尺寸，没有被重新裁切。上传区提示改成了「图片按原始比例完整保留，按长边缩到 512 像素，不再裁剪」。
- 展示：卡库、编辑器预览、默认角色行、封面色板均实测 `object-fit: contain`，留白填充 `var(--sm-paper, #f7f4ed)`（跟随主题纸色）。默认角色行 54×54，封面色板 27×27，仍是一比一缩略图，但图片完整显示。
- 横版：`.sm-library[data-card-layout=landscape]`，卡库 `.sm-card .sm-cover` 实测 `199×146`（1.36），编辑器预览 `1.36`。
- 竖版：`.sm-library[data-card-layout=portrait]`，卡库封面 3:4，编辑器预览实测 `227×303`（0.75），竖版上传图在编辑器里几乎铺满框，横版上传图上下留白且左右色带完整。
- 内置 CSS 封面在 3:4 下构图仍成立（太阳、山脊、第二层山丘都在框内），没有额外微调百分比。
- 设置页：外观分组新增「角色卡版式 / 框型」下拉（横版、竖版），改动即时写入 `["cardLayout"]`，状态显示「已保存」；刷新后 `data-card-layout` 仍为 `portrait`。分组说明同步为「角色卡版式、主题和自定义配色」。

## 留白跟随主题（复核后补的一轮）

写死 `#f7f4ed` 在宿主深色主题下会在卡片外露出一圈亮奶油边，因此把 `.sm-cover-image` 的留白色改成 `var(--sm-paper, #f7f4ed)`。用同一张 `800×500` 深紫夜景横图（非奶油底）放进竖版 3:4 框复核：

| 主题 | `--sm-paper` | 图片元素实测背景 | 观感 |
| --- | --- | --- | --- |
| 深色（跟随 DSH） | `#18181c` | `rgb(24, 24, 28)` | 留白与卡库页底色一致，卡片外不再有亮边 |
| 浅色 | `#fcfcfd` | `rgb(252, 252, 253)` | 留白恢复浅色纸面，和浅色界面一致 |

帧尺寸未变（编辑器 227×303，3:4），图片仍是 `512×320`（长边 512、比例完整）。同一张图换主题只改留白色：

- 深色主题：卡库 [letterbox-dark-theme-library.png](letterbox-dark-theme-library.png)、编辑器 [letterbox-dark-theme-editor.png](letterbox-dark-theme-editor.png)
- 浅色主题：卡库 [letterbox-light-theme-library.png](letterbox-light-theme-library.png)、编辑器 [letterbox-light-theme-editor.png](letterbox-light-theme-editor.png)

## 截图

- 横版卡库：[library-landscape.png](library-landscape.png)、宽屏含默认角色行 [library-landscape-wide.png](library-landscape-wide.png)
- 竖版卡库：[library-portrait.png](library-portrait.png)、宽屏 [library-portrait-wide.png](library-portrait-wide.png)、浅色 [library-portrait-light.png](library-portrait-light.png)
- 编辑器预览：横版框里的竖版上传图 [editor-landscape-portrait-upload.png](editor-landscape-portrait-upload.png)、竖版 3:4 [editor-portrait.png](editor-portrait.png)
- 设置页：[settings-landscape.png](settings-landscape.png)、[settings-portrait.png](settings-portrait.png)

## 未验证到

- 原生 Windows Desktop 窗口内的交互（仍是隔离 Web profile）。
- 真实 9:16 手机截图：用 3:4 竖版图验证了同一路径，未单独截 9:16。
- 上传压缩在真实浏览器里只走了 `webp` 成功的路径；`jpeg` 回退与失败分支仍由单元测试覆盖，没有在浏览器里制造失败。
