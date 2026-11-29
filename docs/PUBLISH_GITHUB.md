# 发布到 GitHub / GitHub Pages

这份文档回答一个具体问题：**测试期链接在安卓上能打开、却装不上，正式发布该怎么弄。**

## 为什么测试链接装不上

用 Chrome 内核的 `Page.getInstallabilityErrors` 查过，当前分享链接（`app.workbuddy.host` 带 `?sharecode=...`）报了六条：

```
manifest-parsing-or-network-error
start-url-not-valid
manifest-missing-name-or-short-name
manifest-display-not-supported
manifest-missing-suitable-icon (minimum-icon-size-in-pixels: 144)
no-acceptable-icon
```

其中**图标问题已在 v0.4 修掉**（补了 192×192 / 512×512 PNG 与 maskable 图标、manifest 加 `id` / `scope` / `start_url`）。剩下的是托管机制：这个链接带访问码鉴权，浏览器做 PWA 安装校验时发起的请求不带会话，拿不到 `manifest.webmanifest` 和 `start_url`，于是判定「不可安装」。

本地用普通静态服务器（无访问码）复测，同一份代码得到 `installabilityErrors: []`、`primaryIcon` 正常返回。也就是说：**代码没问题，换一个公开 HTTPS 地址就能装。**

GitHub Pages 正好满足：公开、HTTPS、无需后端、免费，而且和你要开源仓库是同一件事。

> 测试期若还想用原链接：菜单里选**「创建快捷方式」**即可，功能完全一样（离线、摄像头、台账都在），只是以浏览器标签打开、没有独立窗口。

---

## 发布前检查清单

- [ ] 本地 `node --check app.js device.js i18n.js sw.js` 通过
- [ ] 浏览器打开 `http://localhost:8777`，三语切换、扫描、快门、设备页无报错
- [ ] 目录里**没有** `.workbuddy/`、`*.genie`、`*.log`、诊断 JSON、成片 JPG
- [ ] `LICENSE` 里版权名已改成你自己的（当前是占位）
- [ ] `README.md` / `README.en.md` 顶部的测试链接替换为正式 Pages 地址
- [ ] 把文档里的 `OWNER/REPO` 占位替换为实际用户名与仓库名
- [ ] issue 模板与兼容矩阵里的仓库链接替换为实际地址

`.gitignore` 已排除本地元数据。仓库本身是干净的，但**用网页上传 ZIP 时请手工确认**别把隐藏目录带上去。

---

> **第一次在 GitHub 发东西？** 先看 [GITHUB_FIRST_RELEASE.md](GITHUB_FIRST_RELEASE.md)：逐个按钮怎么点、字段填什么、常见报错怎么修，全程浏览器操作，不需要命令行也不需要凭据。下面是速查版。

## 方式 A：零命令行（最省事）

1. 登录 GitHub → 右上角 `+` → **New repository**
   - Repository name：`framelab`（或你喜欢的名字）
   - 选 **Public**，勾选 **Add a README**（也可以不勾，后面会覆盖）
   - Add .gitignore：选 **None**（仓库里已有）
2. 进入新仓库 → **Add file → Upload files**
3. 把项目目录里的文件全部拖进去（可用随附的 `FrameLab-v0.8.zip` 解压后上传）。
   **不要**上传 `.workbuddy/`、`.genie` 文件、`.git/`、`FrameLab-v0.8.apk` 二进制、`android/keystore/` 签名私钥、成片与诊断导出。APK 二进制适合放进 Release 附件，不必塞进源码仓库。
4. Commit changes。
5. **Settings → Pages** → Build and deployment → Source 选 **Deploy from a branch** → Branch 选 `main`、目录选 `/ (root)` → Save。
6. 等 1–2 分钟，Pages 会给出地址：`https://<用户名>.github.io/<仓库名>/`

打开这个地址，手机 Chrome 菜单里应出现「安装应用」；iPhone Safari 用「分享 → 添加到主屏幕」。装好后右上角「装到手机」按钮会自动消失——安装提示只在浏览器里出现，这是预期行为。

没有 Chrome 的安卓用户不用走 Pages：把交付包里的 `FrameLab-v0.8.apk` 直接发给他们即可（也建议放一份到 Release 附件），安装与签名说明见 [安卓 APK 文档](BUILD_APK.md)。

---

## 方式 B：命令行推送

需要本机装了 Git（本项目环境已有 `git 2.55`）。**首次使用要先配置提交身份**，否则 commit 会失败：

```bash
git config --global user.name "你的 GitHub 用户名"
git config --global user.email "你注册 GitHub 的邮箱"
```

然后在项目目录：

```bash
git init
git add .
git commit -m "FrameLab v0.8: scene guide, manual aim, selfie framing"
git branch -M main
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

推送时 GitHub 会要求认证：密码已不可用，需要 **Personal Access Token**（Settings → Developer settings → Personal access tokens → 勾选 `repo`），或用 **GitHub Desktop / VS Code** 的浏览器登录。凭据不要写进代码或提交记录。

之后同样在 **Settings → Pages** 打开 `main / root`。

---

## 方式 C：GitHub CLI

```bash
# 安装并登录一次（会打开浏览器授权）
gh auth login
gh repo create framelab --public --source=. --remote=origin --push
```

然后在网页 Settings → Pages 打开部署，或用 `gh api` 配置。

---

## 子路径部署要注意什么

Pages 项目站点的地址带仓库名（`https://user.github.io/framelab/`），不是根域。本项目已经按子路径友好方式写好：

- `manifest.webmanifest` 里 `id`、`scope`、`start_url`、`icons.src` 全用相对路径 `./`
- `sw.js` 用相对路径注册，作用域自动落在 `/framelab/`
- HTML 里所有资源引用都是相对路径，没有硬编码 `/assets/...`
- 没有路由、没有 history API，刷新任意路径不会 404

如果用**自定义域名**或 `user.github.io` 这类根域站点，同一份代码同样适用，无需改动。

---

## 发布后验证

| 检查项 | 期望结果 |
| --- | --- |
| 地址协议 | `https://`（摄像头前置条件） |
| 手机 Chrome 菜单 | 出现「安装应用」，点击能装成独立窗口 |
| 桌面 DevTools → Application → Manifest | 无报错，能看到 192 / 512 / maskable 三个图标 |
| Lighthouse / CDP `Page.getInstallabilityErrors` | `[]` |
| 首次打开 | 自动请求摄像头；拒绝则自动退避重连或回退演示画面 |
| 已安装后重开 | 摄像头会话自动恢复；右上角不再出现「装到手机」 |
| 快门 | 自动下载 `FrameLab_*.jpg`，界面没有手动下载按钮 |
| 离线 | 断网后仍能打开外壳（SW 缓存 v8）；APK 版本来就完全离线 |
| 「说明」页 | 8 步操作说明 + 8 条 FAQ，三语可切 |
| 隐私 | Network 面板里没有任何上传画面的请求 |

若 Pages 上仍提示不可安装，先查：是否用了自定义域名但证书未生效、是否给仓库加了访问限制、是否有代理把 `manifest.webmanifest` 的响应改成了 HTML。

---

## 让 GitHub 顺带产出安卓 APK

仓库里带 `.github/workflows/build-apk.yml`。推上去之后：

- **Actions → Build Android APK → Run workflow**，构建完在 Artifacts 下载 APK；
- 或推一个 `v*` 标签，APK 会自动附到 Release，链接可直接发给测试用户。

CI 默认用临时密钥签名，只能全新安装。若要和本地交付的 APK 保持同一签名、支持覆盖升级，把 keystore 的 base64 与口令写进仓库 Secrets（`FRAMELAB_KEYSTORE_B64` / `FRAMELAB_KEYSTORE_PASS`），细节见 [安卓 APK 文档](BUILD_APK.md)。**私钥本身不要提交。**

## 后续更新

改完代码 `git push` 即自动重新部署 Pages。`sw.js` 外壳采用 network-first，用户下次打开会拿到新版本；发版时记得：

1. 升 `sw.js` 里的 `CACHE` 版本号（当前 `framelab-shell-v9`）
2. 把 `SHELL` 数组里新增的静态资源补进去
3. 同步版本号：`i18n.js` 的 `foot.right`、`device.js` 诊断报告里的 `app` 字段、`CHANGELOG.md`，以及 `android/AndroidManifest.xml` 与 `android/build-apk.py`（发 APK 时）
4. 改过网页代码就重跑 `python android/build-apk.py`，APK 里的 `assets/www` 是快照

## 别提交这些东西

- `.workbuddy/`、`*.genie`：本地工作区元数据
- `FrameLab-*.apk`：构建产物，放 Release 附件即可
- `android/keystore/`：**签名私钥**，泄露后别人能签出可覆盖安装的同包名应用
- `*.jpg` / `*.png` 成片与 `FrameLab_log_*.json`：用户拍摄内容
- 诊断报告 JSON：含 UA 与设备指纹
- 任何 Token、`.env`、凭据文件
