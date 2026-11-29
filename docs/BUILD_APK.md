# 安卓 APK：安装、边界与重新构建

给**没有装 Chrome、也不想折腾 PWA 安装**的安卓用户准备的安装包。它把同一份网页资源整包打进 APK，用系统自带的 WebView 运行，不依赖 Chrome、不依赖联网。

成品：`FrameLab-v0.8.apk`（约 267 KB），随交付 ZIP 一起分发。

---

## 一、直接装（给使用者）

1. 把 `FrameLab-v0.8.apk` 传到手机：数据线、微信 / QQ 文件传输、网盘、扫码下载都行。
2. 在手机上点开 APK。系统会提示「**未知来源的应用**」或「禁止安装未知应用」——点「设置」→ 允许本次来源 → 返回继续。这是因为 APK 是自签名的测试包，不是应用商店签名，属正常现象。
3. 部分国产 ROM 还会拦一道「纯净模式 / 安装监控 / 安全守护」，临时关闭或选「仍要安装」即可。
4. 装好打开，**首次启动允许「相机」权限**。之后实时取景会自动开始。
5. 按快门，成片自动进入系统相册的 **FrameLab** 相簿（Android 10+）或 `Pictures/FrameLab`（Android 7–9）。

要求：**Android 7.0（API 24）及以上**。应用只依赖系统自带的 Android System WebView，不需要 Chrome、不需要 Google 服务、不需要登录、不需要网络。

> 如果打开后一直黑屏或反复重连摄像头：先到「系统设置 → 应用 → FrameLab → 权限」确认相机已允许；仍不行就去应用商店把 **Android System WebView** 更新到最新版（2018 年之后的内核才支持网页调用摄像头）。

### 与网页 / PWA 版的区别

| | 网页 / PWA | 安卓 APK |
| --- | --- | --- |
| 安装方式 | iPhone Safari 添加到主屏 / 安卓 Chrome 安装应用 | 直接安装 APK，不需要 Chrome |
| 是否需要联网 | 首次打开需要，之后可离线 | 完全离线，**未申请 INTERNET 权限** |
| 摄像头权限 | 浏览器权限弹窗 | 系统「相机」权限 + WebView 权限桥接 |
| 成片去向 | 「下载」目录（多数相册会收录）；iOS 在「文件」App | **直接写入系统相册的 FrameLab 相簿** |
| 升级 | Service Worker 自动更新 | 需覆盖安装同签名的新 APK |
| 数据与台账 | 存在该浏览器 / PWA 的存储里 | 独立沙箱，**与 PWA 台账不互通** |
| 三语、构图引导、机位复刻、评分、设备适配、台账 | ✅ | ✅ 完全一致（同一份 `app.js` / `device.js`） |

APK 里的「装到手机」按钮与「说明」页安装章节会自动隐藏；「说明」页会多出一条 APK 专属 FAQ。

---

## 二、权限与隐私

`AndroidManifest.xml` 只声明两项权限：

| 权限 | 用途 |
| --- | --- |
| `android.permission.CAMERA` | 实时取景。不给会自动退避重试并显示重连条，其余功能照常可用 |
| `WRITE_EXTERNAL_STORAGE`（`maxSdkVersion=28`） | 仅 Android 9 及以下把成片写进公共相册；Android 10+ 走 MediaStore 分区存储，不需要任何存储权限 |

**没有** `INTERNET`、定位、通讯录、录音、读取媒体、后台自启、推送，也没有任何第三方 SDK。网页资源全部内置在 `assets/www`，运行时由 `shouldInterceptRequest` 从本地映射到 `https://appassets.androidplatform.net` 这个安全源（为了让 `getUserMedia` 可用），所有外域请求在原生层直接拦断、不会出网。JS 桥也只对这份内置页面注入，外部链接一律交给系统浏览器打开，不会在应用内加载第三方页面。

成片写入由原生层完成：JS 把 JPEG 的 base64 按 256 KB 分片送过来，边收边写 MediaStore，避免 4K 成片一次性占用十几 MB 内存。

---

## 三、签名与升级（分发前请看）

- 测试密钥：`android/keystore/framelab.jks`（PKCS12），别名 / 口令均为 `framelab` / `framelab2026`，证书 SHA-256 `a3b26058863cb6e158a062d2bf65a7bc5b9cd467b00d678d69b0f4b6b488a17a`。
- **覆盖升级必须用同一把密钥签名**。换了密钥，安卓会拒绝安装（提示「应用未安装」），只能先卸载旧版——台账会随之清空。
- 该密钥**只随交付 ZIP 私下分发，不提交到公开 Git 仓库**（已在 `.gitignore` 排除）。如果要把仓库开源，请自己生成新密钥、私钥绝不上传，并给正式发布版本单独签名。任何人拿到私钥都能签出「可覆盖安装」的同包名应用，这一点别大意。
- 自签名包在部分手机上会被 Play Protect 提示「未知开发者」，属正常；点「仍要安装」即可。

---

## 四、自己重新构建

只需要 **Python 3.8+、JDK 11+**，不需要 Android Studio、不需要 Gradle、不需要 AndroidX。首次构建会自动从 `dl.google.com` 下载官方 build-tools 35.0.1 与 platform-35（约 130 MB，缓存在项目同级目录 `_android_sdk/`）。

```bash
# Windows
python android/build-apk.py

# macOS / Linux
python3 android/build-apk.py
```

产物写在项目根目录 `FrameLab-v0.8.apk`。脚本步骤：

1. 把根目录的 12 个静态文件同步到 `android/assets/www/`（APK 里是快照，**改完网页代码必须重新构建**）
2. `aapt2 compile / link`：编译资源与清单、生成 `R.java`、打入 assets
3. `javac --release 11` + `d8`：生成 `classes.dex`
4. 组装 → `zipalign` → `apksigner` v1/v2/v3 签名 → `verify`
5. 打印 APK 的 SHA-256 与签名证书指纹

常用参数：

| 参数 | 说明 |
| --- | --- |
| `--sdk DIR` | 指定 SDK 缓存目录（也可设环境变量 `FRAMELAB_SDK`），支持标准 sdkmanager 布局 |
| `--out FILE` | 自定义输出路径 |
| `--no-sync` | 不刷新 `assets/www`，用现有快照构建 |
| 环境变量 `FRAMELAB_KEY_PASS` | 覆盖签名口令（CI 用） |

同样源码 + 同样密钥的两次构建字节一致（ZIP 条目时间戳已固定），便于核对 SHA-256。

发新版时要同步五处版本信息：`android/AndroidManifest.xml` 的 `versionCode` / `versionName`、`android/build-apk.py` 的 `VERSION_CODE` / `VERSION_NAME`、`i18n.js` 的 `foot.right`、`device.js` 诊断报告的 `app` 字段、`sw.js` 的 `CACHE` 名。改了图标源文件就跑一次 `python android/make_icons.py`（需要 Pillow，生成的 PNG 已提交，构建时不需要）。

### GitHub Actions 自动出包

仓库里已带 `.github/workflows/build-apk.yml`。上传到 GitHub 后：

- 在 **Actions → Build Android APK → Run workflow** 手动触发，产物在 Artifacts 里下载；
- 或推一个 `v*` 标签，自动把 APK 附到 Release。

CI 默认每次生成临时密钥，**签名不同、不能覆盖升级**。要稳定签名，把 keystore 的 base64 存进仓库 Secret `FRAMELAB_KEYSTORE_B64`、口令存进 `FRAMELAB_KEYSTORE_PASS`，workflow 会自动还原密钥再构建：

```bash
# 打印 keystore 的 base64，整段贴进 Secret
python -c "import base64; print(base64.b64encode(open('android/keystore/framelab.jks','rb').read()).decode())"
```

---

## 五、故障排查

| 现象 | 处理 |
| --- | --- |
| 提示「禁止安装未知应用」 | 允许该来源；国产 ROM 另关「纯净模式 / 安装监控」 |
| 提示「应用未安装」 | 已装旧版且签名不同：复用原密钥重建，或卸载旧版后重装 |
| 打开白屏 | Android System WebView 过旧，去应用商店更新它 |
| 取景黑屏 / 一直「正在重连」 | 系统设置里给 FrameLab 开相机权限；仍失败用「设备」页导出诊断报告 |
| 相册里找不到成片 | 找「FrameLab」相簿；Android 7–9 在 `文件/Pictures/FrameLab`，可重启一次触发媒体扫描 |
| 补光 / 变焦控件置灰 | 该机型 WebView 未暴露 `torch` / `zoom` 能力，能力探测按实测结果禁用，不是故障 |
| 导入样张点了没反应 | 确认系统有文件选择器（少数极简 ROM 会裁掉），或改用实时取景 |

## 六、诚实边界

- 这仍是 WebView 里运行的网页，**不是原生相机**。摄像头能力取决于系统 WebView 内核；过旧或深度定制的内核可能不支持 `getUserMedia`，这种情况下仍需用 Chrome 打开在线版。
- 没有应用商店上架、没有自动更新、没有推送。
- 没有云同步：台账存在本机 WebView 的 `localStorage`，卸载即清空，且不与 PWA 版互通。
- 三语界面、构图引导、评分、台账等功能与网页版完全一致；差异只在安装方式、相册写入和离线能力。
