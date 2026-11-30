# Soul MD 角色卡库与设置改版

## 前后对照

截图来自官方 DSH Web 0.2.2-rc.5，发布版基线为 `78aa0760f20ff466201d0cb502e6f3f48e00fa9d`。桌面对照使用同一批 6 张测试角色卡、同一默认角色与 1440 × 1020 视口。

| 场景 | v0.13.0 | 改版 |
| --- | --- | --- |
| 角色卡库 | [发布版](baseline-library.png) | [亮色](after-library.png) · [宿主深色](after-dark-library.png) · [无搜索结果](after-empty-search.png) |
| 设置 | [发布版](baseline-settings.png) | [角色设置](after-settings.png) · [记忆](after-memory.png) · [宿主深色](after-dark-settings.png) |
| 编辑与封面 | 见发布版卡库右栏 | [编辑器](after-editor.png) · [重载后的自定义封面](after-custom-cover.png) |
| 窄栏 | | [卡库](after-narrow-library.png) · [编辑与底部保存](after-narrow-editor.png) |
| 外观 | | [自定义主题与复制成功](after-appearance-custom.png) · [非法输入](after-theme-invalid.png) · [剪贴板失败时手动复制](after-copy-fallback.png) |

## 参考与取舍

- 设置沿用 DSH 自己的左侧栏。Soul MD 用轻分隔线划出中央阅读区和真正的右侧目录，分类是 Kubai 双层图标、短标题、弱化说明。角色、工作区、记忆、召回、容量和外观各自使用一组柔和双色，图形实际可见尺寸约 28–30 px。图标随浅色或深色基底切换，分类文字、选中底色和焦点环继续使用当前主题的颜色。[MaiWork 设置](https://github.com/CharTyr/MaiWork/blob/30ea5a4561cf85fcd81defce66ca36e11de36de4/docs/images/settings.png)
- 卡库用大标题、数量、搜索和横向留白组织阅读顺序，默认角色在右栏，封面是主要色彩来源。进入编辑后，中轴给 Markdown 和角色记忆，右栏给封面与角色操作。[MaiWork 资讯](https://github.com/CharTyr/MaiWork/blob/30ea5a4561cf85fcd81defce66ca36e11de36de4/docs/images/news.png)
- 插件区宽度低于 820 px 时收为单栏，设置目录换成原生选择器，编辑器保留底部保存。分段选择只滑动底部胶囊。面板进退短动效遵循系统减少动态效果。Esc、返回和撤销都有可预测的焦点落点。[MaiWork 移动版](https://github.com/CharTyr/MaiWork/blob/30ea5a4561cf85fcd81defce66ca36e11de36de4/docs/images/mobile.png) · [样式](https://github.com/CharTyr/MaiWork/blob/30ea5a4561cf85fcd81defce66ca36e11de36de4/maiwork/console/static/style.css) · [面板交互](https://github.com/CharTyr/MaiWork/blob/30ea5a4561cf85fcd81defce66ca36e11de36de4/maiwork/console/static/js/sheet.js)
- 两个入口共享 Soul MD 的配色设置。跟随宿主是默认选项。自定义主题仅接受第 1 版 JSON 的已知颜色字段，值为六位十六进制颜色。中英文复制提示词请 Agent 生成可粘贴的 JSON，由用户在实际外观页导入并启用。

## 实测

- **0.2.2-rc.5** 用打包产物安装到隔离配置。真实侧栏打开、搜索、有无结果、键盘打开、焦点回归、编辑和重载、本地 PNG 预览与持久化、默认和工作区角色、记忆范围均实测。宽屏插件区 1160 px，1030 px 视口带宿主侧栏时插件区 750 px。393 px 视口下宽度检查通过，保存按钮在视口内。
- 宿主深色由 Chromium 媒体首选项驱动。验证了显式浅／深色、恢复跟随、自定义导入和重载、无效颜色拒绝、已保存主题再次选用、插件详情入口双向共享、中文和英文真实剪贴板写入。手动复制路径使用模拟的剪贴板拒绝验证。
- 设置右栏双色图标复验使用同一 0.2.2-rc.5 隔离配置。刷新了亮色角色设置、亮色记忆、深色记忆及自定义主题截图。核对了图标双色、主题文字和焦点环，并在 393 px 视口用键盘切换原生分类选择器。
- **0.2.0-rc.2** 用同一打包产物从真实侧栏打开，验证了搜索、编辑、保存／重载、显式深色重载以及恢复跟随。
- `npm test` 共 110 项通过。JavaScript 语法检查、`npm pack --dry-run`、包内 Kubai MIT 许可、UTF-8 BOM 扫描和 `git diff --check` 通过。原生 Windows Desktop 窗口未参与交互测试。

## 本机预览

此 Orca 工作树的预览标签页已停在 **角色卡库 → 设置**。服务运行在本机 `127.0.0.1:33319`。需要重启时，在本工作树打开 PowerShell，启动已经装好新版插件的隔离 Web 配置，再访问命令打印的本地登录 URL。首次进入后可以关闭 DSH 的引导，再点击左侧 **角色卡库**。

```powershell
$env:DSH_HOME = Join-Path $env:LOCALAPPDATA 'Temp/soul-md-maiwork-qa/redesign'
dsh --profile web --host 127.0.0.1 --port 33319 --no-open
```

本地安装包位于 `%LOCALAPPDATA%\Temp\soul-md-maiwork-qa\dsh-soul-md-color-rail.tgz`。所有修改和截图留在独立工作树，供视觉验收。
