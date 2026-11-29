# iOS 分发说明：能不能给一个「完全封装的单一安装文件」

**一句话结论：不能。** 安卓 APK 那种「资源全内置、发给任何人、点一下就装」的单一文件，在 iOS 上没有合规等价物。技术上能做出 `.ipa`，但普通用户拿不到一个可以直接安装的文件——iOS 要求每个 App 都必须由 Apple 签名并在安装时校验，安卓的「允许未知来源」开关在 iOS 上不存在。

本文说明限制、可走的路径，以及本项目里已经准备好的两样东西。

---

## 一、为什么 iOS 不行

- iOS 上所有第三方 App，无论从哪来，都必须带 Apple 签发的签名；系统在运行前校验。签名要么绑定 App Store / TestFlight，要么绑定开发者账号下预先登记的设备（UDID），要么绑定企业账号。
- 安卓的自签名 APK 靠「允许未知来源」放行；iOS 没有这个开关。
- 因此「一个文件 + 发给谁都能装」这件事，被签名机制从根上挡住了，不是打包方式或工具的问题。

## 二、2026 年可用的分发路径（事实核对）

| 路径 | 谁能装 | 需要什么 | 主要限制 | 算「单一文件」吗 |
| --- | --- | --- | --- | --- |
| App Store | 所有用户 | Apple Developer Program（**$99/年**）+ App Review | 要过审、要准备截图与隐私说明 | 否，商店下载 |
| TestFlight | 受邀测试者 | $99/年 + App Store Connect | 内部 100 人／外部最多 **10,000 人**，外部首个构建需 Beta 审核，**构建 90 天过期**，用户要装 TestFlight App | 否 |
| Ad Hoc `.ipa` | 预先登记 UDID 的设备 | $99/年 + 收集每台设备 UDID | **每类设备每年 100 台**，删除设备不释放名额 | 是 `.ipa`，但只能装在这 100 台 |
| 免费 Apple ID 自签（AltStore / Sideloadly 等） | 自己的设备 | 免费 Apple ID + 一台电脑 | **7 天过期**、同时最多 3 个自签 App、需连电脑重签 | 是，但会失效 |
| 企业签 | 仅限企业**内部员工** | Enterprise Program（**$299/年**，100+ 员工企业） | 对外分发违反协议，Apple 会吊销证书、已装 App 全部打不开 | 形式上可以，**不合规、不建议** |
| 欧盟／日本／巴西的替代市场与 Web Distribution | 当地用户 | Apple 公证（notarization）+ 开发者资格 | Apple 账户地区**且本人身在当地**；中国大陆用户不适用 | 是，但仅限这些地区 |

> 中国大陆的普通 iOS 用户不在上述地区豁免范围内。对他们来说，能合规走通的只有：App Store、TestFlight、开发者自签（7 天），以及下面的「添加到主屏幕」。
>
> 参考：Apple Developer Program（$99/年、TestFlight 10,000 人）、Xcode 分发方式（Ad Hoc 100 台/设备类型/年）、Apple「Changes for apps in the European Union」（2026-08 协议更新、2026-10-01 生效）、Apple「About alternative app distribution」（EU／日本／巴西）。

## 三、本项目对 iOS 已经支持到什么程度

`index.html` 已带全套 Apple 主屏元信息：`apple-touch-icon`（180×180）、`apple-mobile-web-app-capable=yes`、状态栏样式、主屏标题；`manifest.webmanifest` 里声明了 `display: standalone`、图标、相对路径的 `start_url`。

- **主屏形态**：Safari「分享 → 添加到主屏幕」即可生成独立图标、全屏打开、无地址栏。iOS 26 起，添加到主屏的网站默认以 Web App 形式打开（即使没有清单）。
- **摄像头**：`getUserMedia` 需要 HTTPS 或 localhost；测试链接与公开 Pages 地址都满足。主屏全屏模式下的具体表现仍建议真机确认。
- **补光**：Safari 不暴露 `torch` 常亮补光，设备能力层会自动禁用开关，不会给一个点了没反应的控件。
- **成片**：网页没有写入「照片」的接口，按快门自动下载 JPG 到「文件」App 的下载项；也可长按左下角成片选「存储到照片」。安卓 APK 版那种静默写入系统相册，只有原生 `.ipa` 才能做到。
- **离线**：Service Worker 从 iOS 11.3 起可用，能缓存应用外壳；但 WebKit 有存储配额，空间紧张时可能回收。台账存在 `localStorage`，请定期「导出 JSON」留底，别把它当唯一副本。

> 关于 iOS 上 PWA 的稳定性，不同资料说法有分歧：官方与兼容性清单确认 SW、主屏安装、清单图标可用，也有第三方文章称 2024 年后部分能力被削弱、主屏更接近 Web Clip。**以真机实测为准**，本项目没有 iPhone 可做实测。

## 四、能立刻交付的「单一文件」：主屏入口描述文件

`ios/FrameLab-WebClip.mobileconfig` 是一个 iOS 配置描述文件：安装后主屏出现 FrameLab 图标，点开全屏运行。它**不需要 Apple 开发者账号、不需要电脑、不需要上架**。

**但它不是「完全封装」**：图标只是入口，网页内容仍从所选网址加载，需要联网；首次打开也仍依赖 HTTPS 与摄像头授权。

安装方式（缺一不可）：

1. 把文件发到 iPhone（AirDrop、邮件附件，或托管在 HTTPS 上用 Safari 打开；微信内直接点通常打不开描述文件）。
2. 在「设置 → 通用 → VPN 与设备管理」里找到它，点「安装」并确认。
3. 描述文件**未签名**，iOS 会显示「未签名」提示——这是自签证书体系下无法避免的，需要用户手动确认。

重新生成（换正式地址后必做）：

```bash
python ios/make_webclip.py --url https://用户名.github.io/framelab/
python ios/make_webclip.py --url https://你的域名/ --label "取景台" --output ios/自定义名称.mobileconfig
```

脚本只用 Python 3 标准库，固定 UUID，同一参数生成结果一致；入口必须是 HTTPS。测试链接带访问码，换到公开地址后旧描述文件里的入口会失效，务必重新生成。

> **对普通用户，更省事的做法其实是 Safari「添加到主屏幕」**：三步完成，不用装描述文件、不用去「设置」里信任。描述文件更适合需要统一下发图标／名称的小范围测试。

## 五、如果一定要真正「完全封装」的 `.ipa`

可以做，形态与安卓壳对等：一个 `WKWebView` 原生壳，把整份 `assets/www` 内置进 App Bundle；`Info.plist` 写 `NSCameraUsageDescription`；用 `WKUIDelegate` 处理摄像头权限；成片通过 `PHPPhotoLibrary` / `UIImageWriteToSavedPhotosAlbum` 直写「照片」。这样才真正离线、不依赖浏览器、可静默存相册。

**但有三个绕不过的前提：**

1. **macOS + Xcode** —— `.ipa` 只能在 macOS 上编译签名。当前工作环境是 Windows，无法构建、也无法验证产物；我只能提供 Xcode 工程源码，不能交付可安装的 `.ipa`。
2. **Apple Developer Program（$99/年）** —— 免费账号只能自签、7 天过期；要给多人稳定分发，必须付费账号。
3. **分发渠道** —— 测试期用 TestFlight（需上传构建、外部测试者需审核），正式发布走 App Store（需 App Review、隐私清单、截图、权限说明）。Ad Hoc 则要先收集每台设备 UDID。

上架还有额外的审核项：相机用途说明、隐私清单、无第三方 SDK 的说明等；本项目零依赖、无联网请求，这部分相对容易说明。

## 六、建议

| 场景 | 建议 |
| --- | --- |
| 测试期给几个 iPhone 用户试用 | Safari 打开链接 → 分享 → 添加到主屏幕（最省事，iOS 26 起默认全屏） |
| 想给测试者发「一个文件」 | `ios/FrameLab-WebClip.mobileconfig`，说清它不是离线封装 |
| 必须完全离线、成片直进相册、大规模分发 | 需要 Mac + $99/年开发者账号 + TestFlight／App Store；可先让我把 Xcode 工程源码准备好 |
| 中国大陆用户、无开发者账号 | 没有合规的 `.ipa` 直装方案，不要考虑企业签或共享证书 |

## 附：为什么不能把所有资源塞进一个 `.html` 文件

把 JS/CSS/图标全部内联成一个 HTML，看起来像「单一文件」，但 iOS 上 `file://` 打开的页面**拿不到摄像头权限**，Service Worker、`localStorage` 也受限——取景这个核心功能会直接失效。所以这条同样走不通。
