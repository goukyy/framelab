# 安卓机型兼容矩阵

> **数据说明**：下表是对 W3C / Chromium 公开实现情况与本项目 `device.js` 内 `KNOWN_QUIRKS` 的概括，**不是逐机型实测结论**。具体某台机器支持什么，以应用「设备」页的 `getCapabilities()` 实测矩阵为准。欢迎用诊断报告补充实测数据（见文末）。

## 一、适配策略

不同安卓 ROM / 浏览器内核对摄像头约束的实现差异极大。FrameLab 不维护「机型白名单」，而是走四步通用策略：

| 步骤 | 做法 | 对应代码 |
| --- | --- | --- |
| 1. 探测 | `getCapabilities()` / `getSettings()` / `enumerateDevices()` 实测，生成能力矩阵 | `refreshCaps()`、`capabilityMatrix()` |
| 2. 协商 | 请求一律用 `ideal`（不用 `exact`），浏览器给什么档就显示什么档 | `buildConstraints()`、`readNegotiated()` |
| 3. 降级 | 精确约束失败 → 去掉 `deviceId` → 仅 `facingMode` → `video: true`，全程记录 | `open()`、`fallbacks` |
| 4. 兜底 | 能力缺失禁用控件、`ImageCapture` 失败改用 Canvas 抓帧、`track.ended` 自动回演示画面 | `setTorch()`、`grabHighRes()`、`onEnded()` |

这样即使是一台从未见过的机型，最差情况也只是「控件少几个、画质自动降一档」，不会出现点了没反应或白屏。

## 二、能力支持概况

标记：✅ 通常可用 · ⚠️ 部分机型 / 版本 · ❌ 通常不可用 · — 取决于硬件

| 能力 / API | Chrome Android | iOS Safari | 微信 / 厂商内置 WebView | 备注 |
| --- | --- | --- | --- | --- |
| `getUserMedia` 实时取景 | ✅ | ✅ | ⚠️ 部分内核禁用 | 一律要求 HTTPS / localhost |
| `getCapabilities()` | ✅ | ⚠️ 返回字段少 | ⚠️ 可能返回空对象 | 空对象会在能力矩阵里标出来 |
| `getSettings()` 回读分辨率 | ✅ | ⚠️ | ⚠️ | 拿不到时面板显示占位，不伪造数值 |
| `torch` 常亮补光 | ⚠️ 后置主摄常见 | ❌ | ❌ 居多 | 网页只有常亮补光，没有闪光同步 |
| `torch` 状态回读验证 | ⚠️ | ❌ | ❌ | 不报错但灯没亮的情况存在，UI 会注明「无法验证硬件」 |
| `zoom` | ⚠️ Pixel / 部分三星 | ❌ | ❌ 居多 | 多数安卓网页拿不到光学变焦 |
| `exposureCompensation` | ⚠️ | ❌ | ❌ 居多 | 范围由 `getCapabilities()` 给出 |
| `pointsOfInterest` 点对焦 / 测光 | ⚠️ | ❌ | ❌ | 支持时点击取景画面会顺带下发 |
| `ImageCapture.takePhoto()` | ⚠️ | ❌ | ⚠️ | 部分机型短暂冻结预览或抛错，已做静默降级 |
| `enumerateDevices()` 多摄列表 | ✅ | ✅ | ⚠️ label 常为空 | 逻辑摄像头与物理镜头可能混列 |
| 4K 预览 | ⚠️ 中端机易掉帧 / 被降级 | ⚠️ | ⚠️ | 显示协商后的真实值，不显示请求值冒充结果 |
| 60fps 档 | ⚠️ | ⚠️ | ❌ | 用 `ideal` + `max`，拿不到就回到 30fps |
| `facingMode: exact` | ❌ 易抛 `OverconstrainedError` | ❌ | ❌ | 本项目统一用 `ideal` |
| PWA 添加到主屏幕 | ✅ | ✅ | ⚠️ 视宿主 | 安装后离线可用，安装入口自动隐藏 |
| PWA 切后台 / 重开后摄像头恢复 | ✅ | ✅ | ⚠️ 视宿主 | v0.5 自动 `play()` + 重建流；`display:none` 视频源已改为离屏渲染 |

### 安卓 APK（v0.6 起；v0.7 起默认专注取景，v0.8 起支持场景引导与自拍构图，APK 与网页同步）

APK 不跑在 Chrome 里，而是跑在系统自带的 **Android System WebView** 上，能力同样取决于内核版本：

- 网页资源内置在 `assets/www`，由原生层映射到 `https://appassets.androidplatform.net` 这个安全源，因此 `getUserMedia` 可用；应用没有 `INTERNET` 权限，完全离线。
- 摄像头要过两道：系统运行时 CAMERA 权限 + WebView 的 `onPermissionRequest`（只授予视频采集）。回前台派发 `framelab:nativeresume`，沿用 v0.5 的重建逻辑。
- 能力探测 / 协商 / 降级与网页版共用 `device.js`：`torch`、`zoom`、`ImageCapture` 是否可用仍由内核决定，不支持的控件照旧置灰并说明原因。
- 成片不走浏览器下载，由原生层写 MediaStore 的「FrameLab」相簿。
- **2018 年之后的 Chromium WebView 内核才普遍支持 `getUserMedia`**。过旧或深度定制的内核可能一直黑屏 / 反复重连：先到应用商店更新 Android System WebView，仍不行就用 Chrome 打开在线版。安装与签名细节见 [安卓 APK 文档](BUILD_APK.md)。

## 三、已知差异清单

与 `device.js` 的 `KNOWN_QUIRKS` 一一对应，应用「设备」页底部「已知机型差异」可展开查看三语版本。

| id | 影响范围 | 摘要 |
| --- | --- | --- |
| `torch` | Chrome Android / iOS Safari / WebView | torch 主要由 Chromium 系实现且多在后置主摄；缺失时禁用开关而非静默失败 |
| `torch-verify` | 部分国产 ROM | 调用成功但灯不亮、`getSettings()` 也不回读，只能如实标注无法验证 |
| `zoom` | Pixel / 部分三星 / 其余多数 | 光学变焦极少暴露，参数卡因此建议换机位而非给滑块 |
| `uhd` | 中端安卓 | 4K 预览可能掉帧、发热或被降到 1080P |
| `imagecapture` | Chrome Android / WebView | `takePhoto()` 可能冻结预览或抛错，已降级为 Canvas |
| `devices` | 国产 ROM 多摄 | 逻辑 / 物理镜头混列、label 为空 |
| `facing` | 老 WebView | `facingMode: exact` 触发 `OverconstrainedError` |
| `ended` | 全平台 | 切后台 / 系统回收相机触发 `ended`，或视频停帧但会话仍在；v0.5 回前台先 `play()` 再查健康状态，自动重建整条流，连续失败才给常驻重连条 |
| `apk-webview` | 安卓 APK / 系统 WebView | 摄像头能力由 Android System WebView 内核版本决定；旧内核可能不支持 `getUserMedia`，需更新 WebView 或改用 Chrome 在线版 |

## 四、在一台新机型上自测

1. 用手机浏览器打开 HTTPS 链接，允许摄像头权限。
2. 进入「设备」页，看**实际协商**：请求值与实际值是否一致、是否标注「已自动降级」。
3. 逐个切画质档（自动 → 4K → 1080P → 720P → 60帧 → 省电），确认画面不黑、协商值更新。
4. 看**补光状态标签**：`不支持` / `已关闭` / `常亮中`。若显示可用，切到「常亮」并肉眼确认灯是否真的亮了。
5. 看**能力矩阵**哪些亮起；变焦 / 曝光滑块只在能力存在时出现。
6. 按快门 → 看「最近成片」里的分辨率与保存去向，判断走的是原生高分辨率还是预览帧降级，并到系统「下载」/相册确认 JPG 已自动落盘。
7. 切到别的应用再切回来、或关掉已安装的 app 重开 → 确认实时取景自动恢复；若连续失败，看顶部重连条与提示原因。
8. 点「导出 JSON」保存诊断报告。
9. 如果测的是安卓 APK：另外确认「装到手机」按钮已隐藏、成片出现在系统相册的 FrameLab 相簿、飞行模式下仍能打开并取景、切后台再回来自动重连。

## 五、诊断报告字段

| 字段 | 内容 | 隐私处理 |
| --- | --- | --- |
| `ua` / `uaData` / `platform` / `screen` | 浏览器与屏幕信息 | 原样，用于判断内核与机型 |
| `secureContext` / `standalone` | 是否 HTTPS、是否已安装为 PWA | 无敏感信息 |
| `api` | 各标准 API 是否可用 | 布尔清单 |
| `devices` | 摄像头 label 与朝向 | `deviceId` 转 6 位哈希 |
| `active.requested` / `negotiated` | 请求与实际协商的宽高 / 帧率 / 朝向 | `deviceId` 哈希 |
| `active.fallbacks` | 每次约束失败的层级与错误名 | 无敏感信息 |
| `capabilities` | 17 项能力的实测支持情况与取值范围 | 无敏感信息 |
| `active.torch` / `active.hiRes` | 补光与高分辨率成片的状态 / 错误名 | 无敏感信息 |

报告不含任何画面、参考图、台账内容或精确位置。生成方式、复制与导出路径见 [PRIVACY.md](../PRIVACY.md)。

## 六、贡献实测数据

我们只接受**带诊断报告**的机型结论，不采纳「某某品牌都不行」这类推断。

1. 按上面第四节跑一遍。
2. 在仓库 Issues 里选「设备兼容问题 / Device compatibility」模板（`.github/ISSUE_TEMPLATE/device-compat.yml`），填机型、系统、浏览器 / WebView、现象，粘贴诊断报告。
3. 维护者核对后更新本表与 `KNOWN_QUIRKS`，并在 `CHANGELOG.md` 记一笔。

如果你能直接提 PR：改 `device.js` 的 `KNOWN_QUIRKS` 与本文件，PR 描述里附诊断报告摘要即可。
