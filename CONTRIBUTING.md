# 贡献指南

先说最重要的：**这是个零构建项目**。没有 `npm install`，没有打包器，改完源码刷新页面就能看到效果。请不要为了加一个小功能引入框架或 CDN 依赖 —— 离线可用和低端安卓 WebView 兼容性比开发便利性更优先。

## 开发约定

| 约定 | 原因 |
| --- | --- |
| 语法基线 ES2017 | 刻意不用 `?.`、`??`、`replaceAll`、`structuredClone`，兼容国内常见的老版 Android WebView |
| 无外部依赖、无 CDN、无远程字体 | 离线可用；页面不向第三方域名发请求 |
| 所有新增文案走 `i18n.js` | 三语必须同时落地，历史台账存语言无关的 key |
| 设备 API 只写在 `device.js` | 上层 UI 只消费 `snapshot()`，机型差异不散落到业务代码 |
| 能力探测优先于显示 | 不支持的控件要禁用并说明原因，不要静默失败 |
| 系统返回的文本进 `innerHTML` 前转义 | 设备 label、诊断文案走 `esc()` |
| 画面数据不落盘、不上传 | 台账只存元数据 + 缩略图，见 [PRIVACY.md](PRIVACY.md) |

## 代码地图

- `app.js` —— 状态 `S`、取景渲染、构图引导、评分、快门、日志、太阳位置算法、所有面板的渲染与事件绑定。
- `device.js` —— 画质档 `PRESETS`、约束构造与降级、`torch`、变焦 / 曝光、`ImageCapture`、能力矩阵、`KNOWN_QUIRKS`、诊断报告。公开 API 在文件末尾 `window.FrameLabDevice`。
- `i18n.js` —— 三个主词典 `ZH` / `TW` / `EN`，以及 v0.3 起的 `DEVICE_EXT` 增量词条（深合并进主词典）。`t()` 取字符串，`d()` 取对象 / 数组。
- `index.html` —— 静态文案用 `data-i18n` 标记，动态文案由 `t()` 生成。
- `sw.js` —— 测试期外壳 network-first；改了 js/html 记得升 `CACHE` 版本号。
- `docs/DEVICE_COMPAT.md` —— 机型兼容矩阵，实测数据来自社区 issue。

## 常见改动

**加一档画质**
1. `device.js` → `PRESETS` 加一项，`PRESET_ORDER` 加 key。
2. `index.html` → `#qualityModes` 加一个 `data-quality` 按钮。
3. `i18n.js` → `DEVICE_EXT` 三语的 `device.presets.<key>`。
4. 更新 `docs/DEVICE_COMPAT.md` 与 `CHANGELOG.md`。

**加一种语言**
1. `i18n.js` → 新增主词典，加入 `DICTS` / `LOCALES` / `I18N.languages`，并在 `DEVICE_EXT` 补一份设备词条。
2. `KNOWN_QUIRKS` 在 `device.js`，如需本地化就在每条上加对应字段，并在 `renderDevicePanel()` 的 `qk` 逻辑里接上。
3. `index.html` → `#langSel` 加 option。

**补一条机型差异**
1. `device.js` → `KNOWN_QUIRKS` 加 `{ id, level, targets, zh, tw, en }`。
2. `docs/DEVICE_COMPAT.md` 同步一行。
3. 最好在 issue 里附上该机型的诊断报告作为依据。

**加一个设备能力控件**
在 `device.js` 的 `CAP_KEYS` 注册能力名，用 `capRange()` / `setAdvanced()` 操作；UI 侧在 `renderLensControls()` 里按探测结果决定显示与否。**不要先画按钮再判断**。

## 本地验证清单

提交前至少跑一遍：

```bash
python -m http.server 8777
```

- [ ] 桌面（≥1280px）与手机（390px）两种宽度，面板无横向溢出。
- [ ] 三语逐一切换，新增词条没有出现裸 key（如 `device.foo`）。
- [ ] 不给摄像头权限 → 静默回退演示画面，引导、评分、扫描、台账、导出都正常。
- [ ] 给摄像头权限（Chrome 可用 `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`）→ 自动开启实时取景。
- [ ] 切换画质档 / 镜头 / 前后置后，画面仍在且「实际协商」更新。
- [ ] 快门 → 自动触发一次 JPG 下载（文件名 `FrameLab_*.jpg`）→ 存入日志 → 语言切换后台账文案跟着变 → 导出 JSON；界面上没有手动下载按钮。
- [ ] 已安装态（standalone / `navigator.standalone` / `localStorage['framelab.installed.v1']`）下，右上「装到手机」与「说明」页安装章节都隐藏；浏览器里正常显示。
- [ ] 模拟切后台 / 释放摄像头后回前台，画面自动恢复；`S.source === 'camera'` 但流已死时点摄像头按钮能强制重连。
- [ ] 默认进入专注取景：只有取景框、圆形目标圈、快门与顶部「调整」；点击、顶部下滑能打开抽屉，遮罩 / 上滑 / Escape / 返回键能收起。
- [ ] 点「完整面板」后网格、HUD、引导箭头与文字气泡按原开关恢复；再切回专注取景，相机 / 快门 / 自动保存行为一致。
- [ ] 圆形目标圈在竖屏手机上约屏宽四成，拖动命中区、扫描箭头与文字气泡不压圈；说明页有第 9 条「功能是否删减」与第 10 条「目标圈模式」FAQ。
- [ ] 智能模式下圈固定在场景推荐点：改变检测主体位置后圈不跳；点画面圈外一次即移到该点，**连续 6 次点选都准确**；拖动圈持续跟随。
- [ ] 点画面后胶囊变「人工指定」，点胶囊回「智能引导」且圈回到推荐点；「指定主体」按钮不移动圈，只把主体改成手动。
- [ ] 抽屉顶部 7 个场景切换后，构图法则、圈径、推荐理由与动作提示同步更新；切换后仍可人工改构图与位置。
- [ ] 专注页前后置切换可用，状态角标即时更新；切到前置默认自拍场景与自拍提示，切回后置恢复之前挑过的场景。
- [ ] 浏览器控制台零运行时错误。
- [ ] 注入 mock 的 `window.FrameLabNative`（`saveStart` / `saveChunk` / `saveEnd`）后：成片走相册分片写入、安装入口隐藏、不注册 Service Worker、「说明」页出现 APK FAQ；不注入时 PWA 仍走 JPG 下载。

带 `?debug=1` 会在 `window.FrameLabDebug` 暴露 `S`、`DEV`、`figurePos`、`capture`、`startCamera`、`recoverCamera`、`cameraHealthy`、`syncInstallUI`、`autoSaveShot`、`renderDevicePanel`、`drawTargetRing`、`isFocusMode`、`drawerIsOpen`、`openDrawer`、`closeDrawer`、`applyUIMode`、`activeGuideScene`、`guideCfg`、`guideAim`、`setFigureMode`、`applyGuideScene`、`renderSceneBar`、`renderFocusMode`，方便自动化脚本验证。

### 改了网页代码，记得重建 APK

APK 里的 `android/assets/www/` 是网页资源的**快照**，改完 `app.js` / `i18n.js` / `style.css` 等文件后必须重跑：

```bash
python android/build-apk.py        # macOS / Linux 用 python3
```

它会同步 12 个静态文件、重新编译并用同一密钥签名，然后打印 SHA-256 与签名指纹。改了图标源文件先跑 `python android/make_icons.py`（需要 Pillow）。构建只需要 Python 3 + JDK 11，不需要 Android Studio / Gradle。发新版时同步 `AndroidManifest.xml` 与 `build-apk.py` 里的版本号，细节见 [安卓 APK 文档](docs/BUILD_APK.md)。

**签名私钥 `android/keystore/` 已在 `.gitignore` 里，绝不提交到公开仓库**；CI 要稳定签名请走 GitHub Secrets（`FRAMELAB_KEYSTORE_B64` / `FRAMELAB_KEYSTORE_PASS`）。

## 提 issue

- **兼容问题**：请走 [设备兼容模板](.github/ISSUE_TEMPLATE/device-compat.yml)，务必附「设备」页导出的诊断报告。没有报告的机型结论我们不会写进兼容矩阵。
- **功能建议**：说清要解决的具体拍摄痛点，而不是控件长什么样。
- **翻译**：直接改 `i18n.js` 提 PR，说明是哪种语言、哪几个键。

## 提交规范

- commit message 用简短的中文或英文祈使句，例如 `fix: 4K 切档后补光状态丢失`。
- 一个 PR 只做一件事；改了 `sw.js` 缓存内容就同时升版本号。
- 不要提交 `.workbuddy/`、`*.genie`、本地截图或测试产物（已在 `.gitignore` 里）。

## 行为准则

友善、就事论事。兼容问题绝大多数是浏览器实现差异，不要归因于「某厂商就是不行」—— 用诊断报告说话。

## 许可证

贡献即视为同意以 [MIT](LICENSE) 许可证发布。
