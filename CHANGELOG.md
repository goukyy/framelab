# 更新日志

发版时要同步五处版本信息：页脚文案（`i18n.js` 的 `foot.right`）、`device.js` 诊断报告的 `app` 字段、`android/AndroidManifest.xml` 的 `versionCode` / `versionName`、`android/build-apk.py` 的 `VERSION_CODE` / `VERSION_NAME`；`sw.js` 的 `CACHE` 名单独递增。改了网页代码后记得重跑 `android/build-apk.py`，APK 里的 `assets/www` 是快照。

## v0.8 — 2026-11-20

修掉「目标圈有时能选位置、有时不能移动」的手势冲突，把推荐理由说清楚，并补上前后置切换与自拍构图引导。

**新增 / 改动**
- **目标圈交互统一**：点圈内从当前位置续拖，点圈外直接把圈移到该点——任何一次点击都能定位，不再出现「点几次后就不动了」。人工指定的主体位置由 `figure.mode` 单一状态持有，`analyze()` 每帧不再覆盖它。
- **智能 / 人工双模式**：顶部胶囊显示「智能引导」时，圈固定在该场景的推荐构图点，不随主体每帧跳动，箭头只负责把主体带进圈；点画面或拖动圈即切「人工指定」，圈只跟手走；再点胶囊一键回推荐点。原「点画面指定主体」改成独立按钮，不再和移动目标圈抢手势。
- **场景化引导与推荐理由**：新增人物、景物、动植物、建筑物、动态场景、广角、自拍 7 套配置，各自有推荐构图法则、目标点、圈径、理由与动作提示；理由常驻在圈上方，说明「为什么这样引导」。场景切换留在下拉抽屉的横向条里，保留人工改构图 / 圈位 / 目标点的能力。
- **前后置与自拍**：专注页加前后置切换按钮；前置 / 后置各自记住场景，切到前置默认进入自拍引导（脸放在上三分、手臂伸直、背景留上方），此前手动挑过的场景仍被尊重。状态角标随切换即时更新。
- **三语与说明**：`i18n.js` 新增 `V08_EXT`，场景名、理由、动作提示、模式切换、自拍引导与 5 条 toast 全三语；说明页 FAQ 增到 10 条，新增「目标圈有时自己换位置、有时不动，怎么区分」。
- 版本号统一 v0.8（页脚 / 诊断 / 应用清单 / 构建脚本）；SW 缓存升 `framelab-shell-v9`。

**验证**
- 4 个 JS `node --check`、3 个 PY 语法检查通过；259 个静态 / 动态 i18n 键三语无缺失。
- Edge + CDP 伪摄像头 33 项回归全通过：智能模式目标点稳定、**连续 6 次点选目标圈都准确移动**、拖动跟随、一键切回推荐点、7 场景切换同步构图 / 圈径 / 理由、前后置切换与自拍引导、指定主体不抢手势、三语互异、FAQ 10 条、390px 无溢出、零运行时错误与非 2xx 请求。
- 截图复核顶部控件、理由条与圆形圈不重叠。

## v0.7 — 2026-11-20

按手机相机的用法重排取景界面：默认只留画面，功能收进下拉抽屉；目标提示由人形轮廓改成圆形目标圈。

**新增 / 改动**
- **专注取景（默认）**：全屏实时取景 + 圆形目标圈 + 悬浮快门 + 顶部「调整 ⌄」。topbar、页脚、工具条、评分 HUD、水平仪、引导气泡、首次横幅与成片条全部收起；画布叠加只画目标圈。`index.html` 的 `<head>` 内联脚本在首屏就决定模式，避免完整面板闪一下再收起。
- **下拉调整抽屉**：点「调整」、从顶部边缘下滑，或按 `?` 打开；六个原有功能页（构图 / 参数 / 光线 / 设备 / 日志 / 说明）与新增快捷工具条（摄像头、翻转、补光、扫描、存入日志、语言、安装、帮助、完整面板）都在里面。遮罩点击、头部上滑、Escape 与安卓返回键（`history.pushState` + `popstate`）收起；打开时压一条历史，返回键先收抽屉，再按才是原来的「再按一次退出」。
- **完整面板**：一键回到原来的双栏视图，网格 / HUD / 引导箭头 / 文字气泡按各自开关原样恢复；偏好存 `framelab.ui.v1`。这是显隐切换，不改也不删任何功能状态。
- **圆形目标圈**：`drawFigure()` 换成 `drawTargetRing()`，单个虚线圆 + 中心十字 + 四向短刻度，命中变实线绿；直径按屏幕**短边**计算（竖屏手机约屏宽四成），避免横贯整屏。命中判定改用像素距离对比半径，拖动命中区、引导箭头终点与文字气泡间距同步按圆半径换算。
- **三语文案**：主词典与 v0.4 说明增量里所有「人形轮廓 / 虚线框」改为「圆形目标圈 / 目标圈直径」；新增 `V07_EXT`（`focus.*`、`toast.focusOn/Off`、`help.faqFocus`、v0.7 页脚）。说明页新增第 9 条 FAQ「默认页面是不是把功能删掉了」，8 步上手的第 1 / 2 / 5 步同步重写。
- 版本号：三语页脚、诊断 `app` 字段、`android/build-apk.py` 的 `VERSION_NAME` / `VERSION_CODE` 统一 v0.7；SW 缓存升 `framelab-shell-v8`；APK 内 `assets/www` 重新同步。
- 中英 README、发布指南、贡献清单、隐私说明与机型兼容矩阵同步；历史归档快照（v0.4～v0.6）保持不动。

**验证**
- 4 个 JS `node --check` 通过；287 个静态 / 动态 i18n 键三语无真实缺失（63 条为正则把 CSS class 名与动态键前缀误判）。
- Edge + CDP 伪摄像头实测：默认专注态、点击 / 下滑 / 返回键收放抽屉、完整面板回归、桌面 1440 与手机 390 无横向溢出、三语文案与页脚、快门自动保存 JPG、9 条 FAQ、`drawFigure` 已从源码移除、零运行时错误；截图复核提示气泡不遮挡目标圈与快门。
- 本地预览服务与浏览器自动化只用于验证，验证脚本与截图未进发布包。

## v0.6 — 2026-11-08

给没装 Chrome 的安卓用户提供一个可以直接安装的 APK，并顺手把「成片进相册」这块浏览器能力边界补上。

**新增**
- `android/` 原生 WebView 壳：单文件 `MainActivity.java`，只用 framework API，零 AndroidX / Gradle / 第三方库。整份网页资源放在 `assets/www`，由 `shouldInterceptRequest` 映射到 `https://appassets.androidplatform.net` 安全源，`getUserMedia` 在 WebView 内可用；不声明 `INTERNET` 权限，外域请求在原生层直接拦断，完全离线。
- `window.FrameLabNative` 桥：按快门时 JS 把 JPEG base64 按 256 KB 分片送进原生层，边收边写 MediaStore 的「FrameLab」相簿（Android 10+ 用 `IS_PENDING`，9 及以下写 `Pictures/FrameLab` 并触发媒体扫描）；写入失败自动回退浏览器下载。分片避免 4K 成片一次性跨 JS 桥占用十几 MB。
- 原生壳适配：检测到桥即隐藏「装到手机」按钮与安装章节、跳过 Service Worker 注册、显示 APK 专属 FAQ；系统 CAMERA 运行时权限 + `onPermissionRequest` 只授予视频采集；`onShowFileChooser` 桥接导入样张 / 参考图；`onResume` 派发 `framelab:nativeresume` 触发摄像头重连，权限被拒派发 `framelab:nativepermission` 显示三语引导。
- `android/build-apk.py`：零 Gradle 构建（同步网页资源 → aapt2 compile/link → javac `--release 11` → d8 → zipalign → apksigner v1/v2/v3 → verify），首次自动下载官方 build-tools 35.0.1 与 platform-35；ZIP 条目时间戳固定，同源码同密钥可复现构建（两次构建 SHA-256 一致）。
- `android/make_icons.py` 生成 5 档密度启动图标 + adaptive icon；`.github/workflows/build-apk.yml` 支持 Actions 一键出包与 Release 附件（可选从 Secrets 还原签名密钥）。
- `docs/BUILD_APK.md`：安装步骤、权限清单、签名与覆盖升级、重新构建、CI、故障排查与诚实边界。

**改动**
- `app.js` 增 `nativeBridge()` / `nativeSavePhoto()`，`autoSaveShot()` 优先走相册写入；`syncLastShotSave()` 按 `savedVia` 显示去向，快门 toast 区分相册与下载。`i18n.js` 增 `V06_EXT` 三语词条（相册文案、权限提示、APK FAQ），并更新「成片存到哪里」的答案，网页版与 APK 版都成立。
- 三语页脚、诊断 `app` 字段、清单版本统一 v0.6；SW 缓存升 `framelab-shell-v7`；README / README.en / PRIVACY / CONTRIBUTING / 发布指南同步；`.gitignore` 排除 APK、SDK 缓存与签名私钥。

**验证**
- APK：`aapt2 dump badging` 确认 minSdk 24 / targetSdk 34、仅 CAMERA 与 `WRITE_EXTERNAL_STORAGE(maxSdk=28)`、无 INTERNET；`apksigner verify` v1/v2/v3 全通过；35 个条目、12 个内置网页资源与源文件逐字节一致；dex 内含全部桥接方法与生命周期事件名，无 AndroidX 引用。
- 浏览器模拟原生桥：安装入口隐藏、SW 未注册、成片走相册分片（700 KB base64 → 3 片 262144/262144/175712，拼接无损）、JPEG 头 `ffd8ffe0` 正确、三语文案切换、权限拒绝提示、回前台重连后 `source=camera` 且健康、390px 无溢出、零运行时错误；未注入桥时 PWA 回归仍走 JPG 下载且显示安装按钮。
- 4 个 JS `node --check` 通过；新增三语键全部存在。

**已知限制**
- APK 仍跑在 WebView 里，不是原生相机；过旧或深度定制的 Android System WebView 内核可能不支持 `getUserMedia`，此时仍需 Chrome 打开在线版。
- 自签名包需允许「未知来源」；覆盖升级必须复用同一密钥，私钥不进公开仓库。
- 没有应用商店自动更新；APK 的台账与网页 / PWA 版不互通。

## v0.5 — 2026-11-08

修掉「装到手机后重开取景掉线」，并让成片保存、安装入口符合手机上的实际使用方式。

**新增**
- 摄像头会话恢复：把「是否想用实时取景」持久化到 `framelab.camera.v1`；`visibilitychange` / `pageshow` / `focus` 回前台时先 `play()`，再检查 `track.readyState` + `video.readyState`，不健康就重建整条流并按 0.7s / 1.5s / 3s / 6s 退避重试。`loop()` 每 90 帧做一次健康采样，连续两次异常才重建。
- 顶部重连条：连续失败后出现「重新连接摄像头」常驻按钮，并把失败原因写进提示；`framelab:deviceended` 不再直接放弃，而是触发自动重连。
- `device.js` 增 `openSeq` 令牌：`open()` / `close()` 自增，作废仍挂在 `await getUserMedia` 里的旧请求，避免新旧流互相覆盖；`snapshot()` 增加 `trackState` / `muted`。
- 手动摄像头按钮改为：流真的活着才「关闭摄像头」，否则一律强制重建；角标与按钮文案同步显示「正在重连」，不再出现「按钮写着关闭、点了却没反应」。
- 成片自动保存：按快门后把 Canvas 同步转 `Blob` 并触发 `blob:` JPG 下载，文件名 `FrameLab_*.jpg`；手动「下载 JPG」按钮移除。缩略位改放全分辨率图，iOS 可长按「存储到照片」。`lastshot` 增加三语保存状态说明（按平台显示去向）。
- 安装态识别：`display-mode: standalone / minimal-ui / fullscreen / window-controls-overlay`、`navigator.standalone`、`android-app://` referrer、`appinstalled` 事件与 `localStorage` 标记；已安装时隐藏右上「装到手机」按钮、安装浮层与「说明」页安装章节。`beforeinstallprompt` 会清掉过期标记，浏览器里仍正常显示。
- 「说明」页新增 2 条 FAQ（成片去向 / 重开后摄像头恢复），三语共 8 步 + 8 条 FAQ。

**修复**
- 已安装 PWA 关闭再打开后，视频窗停帧并误画成演示风景：`<video>` 去掉 `hidden`（`display:none` 在部分安卓 WebView / PWA 恢复时会停止解码），改为 1px 离屏渲染；`renderFrame()` 在摄像头会话存在但首帧未到时只留暗底，不再误显示演示图。
- 权限弹窗期间或系统延迟释放摄像头导致的首次 `NotReadableError / NotAllowedError`，不再一次失败就永久停在演示画面。
- 三语页脚、诊断 `app` 字段、SW 缓存升到 `framelab-shell-v6`；README / README.en / PRIVACY / CONTRIBUTING / 两份发布指南同步。

**已知限制**
- 浏览器没有写入系统相册（Android MediaStore / iOS Photos）的标准接口：自动保存落到系统「下载」目录，多数安卓相册会收录该目录；iOS 落到「文件」App 下载项，另可长按成片存入照片。首次保存浏览器可能弹一次下载确认。严格写入相册需要原生容器（Capacitor / Cordova）媒体库插件。
- 测试期在线链接仍带访问码鉴权，PWA 安装校验会失败；发布到公开 HTTPS 地址后即可正常安装。

## v0.4 — 2026-11-07

引导可读性与操作说明，顺带修好 PWA 可安装性判定。

**新增**
- 「说明」页：8 步操作说明 + 6 条 FAQ，简 / 繁 / 英三语，右上角 `?` 随时打开；首次使用弹一条不遮挡取景的横幅引导。
- 引导线旁的文字气泡：与底部引导条共用同一份机位建议（转向 / 抬高 / 压低 / 靠近 / 退后 / 摆水平），带方向符号与细引线，对齐后变绿提示按快门；可在「构图」页单独关掉。
- 修复「仅文字」引导档位原本什么都不显示的问题：现在 strength=0 只出气泡、不出箭头。
- PWA 图标补齐 `icon-192.png` / `icon-512.png` / `icon-maskable-512.png` / `apple-touch-icon.png`，manifest 补 `id` / `scope` / `start_url` / `categories` / `display_override`，HTML 补 Apple 与移动端元信息。
- `docs/PUBLISH_GITHUB.md`：GitHub / Pages 发布指南，含可安装性诊断记录、三种发布方式、子路径注意事项与验证清单。
- `docs/GITHUB_FIRST_RELEASE.md`：给第一次用 GitHub 的人的网页上传手把手指引，逐屏点哪里、字段填什么、常见报错与安全提醒（不接收账号密码 / Token）。
- `FrameLab-v0.4.zip`：23 个文件的干净发布包，已排除本地元数据、`.git` 与用户内容。

**改进**
- 人形引导从几何虚线框改成一条连续闭合的**人形轮廓线**（贝塞尔曲线勾出头、肩、手臂、躯干、腿、脚），带淡填充与肩 / 腰辅助线；修掉手臂与躯干在腰部交叉的视觉问题。
- 首次引导改为顶部内联横幅，不再用浮层遮挡手机上的取景器与面板。
- 顶部规则引擎标签去掉易混淆的 `v0.1` 版本号。
- 离线缓存升级 v5（文案修订后刷新即时生效），PNG 图标纳入外壳清单并走 network-first。
- 界面文案统一为本体功能描述：「机位复刻」角标改为「半透明对齐 / Overlay align」，各处说明改为正向功能表述，简 / 繁 / 英三语同步。

**已知限制**
- 测试期在线链接带访问码鉴权，浏览器 PWA 安装校验仍会失败（代码侧已修好，本地 `installabilityErrors: []`）。测试期请用菜单的「创建快捷方式」，或按 `docs/PUBLISH_GITHUB.md` 发布到公开 HTTPS 地址后正常安装。

## v0.3 — 2026-11-06

设备能力层与开源就绪。

**新增**
- `device.js`：独立的设备能力层，零依赖、纯标准 API、ES2017 语法基线。
- 6 档画质协商（自动 / 4K / 1080P / 720P / 720P 60帧 / 省电），`ideal` 请求 + `getSettings()` 回读真实值，显示「已自动降级」。
- 约束逐级降级（精确 → 去掉 deviceId → 宽松 → `video: true`），失败记录进诊断报告。
- 多摄枚举与选择、前后置切换后自动重置镜头选择。
- 闪光灯 / 补光：常亮、拍摄瞬间、关闭三种模式，能力缺失或调用失败自动禁用并说明原因。
- 变焦与曝光补偿：`getCapabilities()` 暴露时才显示滑块，按机型实际范围生成。
- 点击取景画面时，机型支持 `pointsOfInterest` 则顺带下发点测光 / 对焦。
- 原生分辨率成片：`ImageCapture.takePhoto()` + 按取景比例裁切，失败静默降级为 Canvas 抓帧。
- JPEG 质量三档；成片记录分辨率、画质档、补光模式、协商值。
- 「设备」页：能力矩阵（17 项实测）、实际协商值、机型诊断摘要、8 条已知机型差异（三语）。
- 诊断报告：一键复制 / 导出 JSON，含 UA、可用 API、约束、协商结果、能力矩阵与降级记录，`deviceId` 哈希脱敏。
- 三语覆盖全部新增文案，含设备差异说明。
- 离线缓存升级 v3，外壳改 network-first，测试期改版即时生效、断网仍可回退。

**改进**
- 台账持久化与 JSON 导出剔除整图 base64，只留元数据与缩略图，避免 4K 成片撑爆 `localStorage`。
- 视频流归属收敛到 `device.js`，`app.js` 只管 UI 状态。
- 系统释放摄像头（`track.ended`）、设备插拔（`devicechange`）都有对应处理。
- 设备 label 等来自系统 API 的文本统一转义后再进 `innerHTML`。

**开源配套**
- MIT 许可证、中英 README、贡献指南、隐私说明、安卓机型兼容矩阵、设备兼容 issue 模板、`.gitignore`。

## v0.2 — 2026-11-06

- 默认开启真实摄像头实时取景，无权限时静默回退演示画面；去掉合成人形剪影，改为可拖动 / 缩放 / 吸附的虚线人形轮廓框。
- 简体中文 / 繁體中文 / English 三语切换，静态与动态文案统一走 `i18n.js`，选择持久化。
- 发布为在线 PWA 链接，供手机测试与添加到主屏幕；`sw.js` 缓存升级 v2。
- 修复演示模式误报「人物已进入虚线框」；语言切换时清空旧提示。

## v0.1 — 2026-11-06

首个可跑原型。

- 6 种构图辅助线、主体显著性检测、AR 引导与机位移动提示、水平仪。
- 机位复刻（参考图半透明叠加 + 对齐度）、启发式画面评分。
- 6 款胶片滤镜、快门成片与 JPG 下载。
- 参数学习卡、黄金 / 蓝调时刻时间轴、本地拍摄台账与 JSON 导出。

- 本地 git 提交后自动同步到 origin/main（post-commit hook）。
