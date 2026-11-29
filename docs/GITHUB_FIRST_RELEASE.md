# 第一次在 GitHub 上发布（手把手）

写给从来没在 GitHub 发过东西的人。全程**只用浏览器，不装任何软件，不敲命令，不需要把账号密码告诉任何人**。

预计 10 分钟。做完你会得到一个公开网址，手机打开就能「安装应用」，装不上的问题随之消失。

---

## 先说安全：不要把账号密码发给任何人

- **不要发密码，也不要发验证码、Token、恢复码给我或其他人。** 这类信息一旦出现在聊天记录里就该视为已泄露。
- GitHub 从 2021 年起就**不允许用账号密码推送代码**了，即使给了密码也推不上去。命令行要用 Personal Access Token 或浏览器授权。
- 你这次走的是**网页上传**，全程在你自己已登录的浏览器里完成，我这边不需要任何凭据。
- 如果以后有人要求你提供密码来"代为发布"，直接拒绝。需要协作时用仓库的 Collaborator 邀请或 Deploy Key。

---

## 名词速查（看一眼就够）

| 词 | 是什么 |
| --- | --- |
| Repository（仓库，简称 repo） | 一个项目文件夹，存代码和文件，有独立网址 |
| Commit（提交） | 一次"保存这批改动"的记录，要写一句说明 |
| Branch（分支） | 版本线，默认那条叫 `main` |
| Public / Private | 公开 / 私有。**免费账号的 Pages 要选 Public** |
| GitHub Pages | 把仓库里的静态文件变成一个公开网站 |
| Push | 把本机改动传到 GitHub（这次用网页上传，不需要） |

---

## 第 0 步：准备

- 一个已注册的 GitHub 账号，并且邮箱已验证（没验证的话 Pages 可能不生效）
- 用电脑浏览器登录 https://github.com
- 拿到随附的 `FrameLab-v0.8.zip`，**解压到一个普通文件夹**（比如桌面 `FrameLab`）

> 解压后应能看到 `index.html`、`app.js`、`README.md`、`LICENSE`、`docs` 与 `android` 文件夹等。
> Windows 若看不到 `.gitignore` 和 `.github` 文件夹是正常的（点开头），**拖拽时全选即可，别手动删它们**。
> `FrameLab-v0.8.apk` 是给没有 Chrome 的安卓用户直接安装的，不用传到仓库；`android/keystore/` 是签名私钥，**不要上传**。

---

## 第 1 步：新建仓库

1. 打开 https://github.com/new （或右上角 `+` → **New repository**）
2. 按下面填：

| 字段 | 填什么 |
| --- | --- |
| Repository name | `framelab`（小写英文，别用中文和空格） |
| Description（可选） | `给内容创作者的拍摄辅助 PWA` |
| Public / Private | **选 Public** ← 关键 |
| Add a README file | **不勾**（本地已有 README，勾了会多一个文件） |
| Add .gitignore | **选 None**（本地已有） |
| Choose a license | **选 None**（本地已有 MIT LICENSE） |

3. 点绿色 **Create repository**。

创建后会看到一个"Quick setup"页面，上面有仓库地址 `https://github.com/你的用户名/framelab`。**先记下这个用户名**，后面要用。

---

## 第 2 步：上传文件

1. 在刚创建的仓库页面，点 **Add file** → **Upload files**（也可以直接点 "uploading an existing file" 那个小链接）
2. 打开刚才解压的文件夹，`Ctrl + A` 全选所有文件和文件夹，**拖进网页中间的虚线框**
   - 或者点 **choose your files**，在文件选择框里全选
   - 确认列表里出现了 `index.html`、`app.js`、`manifest.webmanifest`、`sw.js`、`LICENSE`、`README.md`、`docs/` 等
3. 页面下方 **Commit changes** 区域，说明文字随意，例如 `FrameLab v0.8`
4. 点绿色 **Commit changes**

等几秒刷新，仓库首页应该能看到文件列表和 README 内容。

> **如果只上传了部分文件**：回到 Add file → Upload files 补传剩下的，再 Commit 一次即可，不会出错。
> **不要上传** `.workbuddy/`、`*.genie`、`.git/`、成片 JPG、诊断 JSON。ZIP 里已经排除了这些。

---

## 第 3 步：打开 GitHub Pages

1. 仓库顶部点 **Settings**（齿轮图标，最右边）
2. 左侧菜单往下找，点 **Pages**
3. **Build and deployment** 区域：
   - Source：选 **Deploy from a branch**
   - Branch：选 `main`，右边目录选 `/ (root)`
4. 点 **Save**
5. 页面顶部会出现一条提示，等 1–2 分钟后刷新，会显示：

```
Your site is live at https://你的用户名.github.io/framelab/
```

6. 点这个网址，应该能看到 FrameLab 界面。

> 项目里的路径全是相对路径，子目录 `/framelab/` 不需要改任何代码。

---

## 第 4 步：改掉 README 里的测试链接（1 分钟，建议做）

1. 回仓库首页，点 `README.md`
2. 点右上角的**铅笔图标**（Edit this file）
3. 把顶部 `**测试期在线链接：** https://framelab-viewfinder...` 那一行换成你的 Pages 地址
4. 拉到底点 **Commit changes**

`README.en.md` 里的 `**Test build:**` 同理。这样别人点进来看到的是正式地址。

---

## 第 5 步：手机上验证

用手机 Chrome 打开 `https://你的用户名.github.io/framelab/`：

| 检查 | 期望 |
| --- | --- |
| 页面 | 正常显示，自动弹出摄像头授权 |
| 摄像头 | 允许后显示实时取景（Pages 自带 HTTPS） |
| 菜单 | 出现「安装应用」，点击能装成独立窗口 |
| 装好后 | 桌面有图标，打开无浏览器地址栏，断网也能开；右上角「装到手机」按钮自动消失 |
| 重开 app | 摄像头自动恢复实时取景，不需要手动再点开启 |
| 快门 | 自动保存 JPG 到系统「下载」目录，界面没有手动下载按钮 |
| 「说明」页 | 8 步操作说明 + 8 条 FAQ，三语可切 |

iPhone 用 Safari 打开，走「分享 → 添加到主屏幕」。

---

## 出问题了？对照这里

| 现象 | 原因 / 解决 |
| --- | --- |
| Pages 地址 404 | 等 2 分钟再刷新；确认 Branch 选的是 `main` + `/ (root)`；确认 `index.html` 在仓库**根目录**而不是套了一层文件夹 |
| 页面出来了但样式全无 | 上传时漏了 `style.css` / `app.js`，补传 |
| 手机上仍提示「无法安装此应用」 | 确认地址**不带 `?sharecode=`**、是 `https://`；用 Chrome 而不是厂商自带浏览器；清一次浏览器缓存再试；仍不行就先用菜单里的「创建快捷方式」 |
| 摄像头打不开 | 地址必须是 `https://`；浏览器权限被拒过要去设置里改回允许 |
| 仓库建成了但是 Private | Settings → 最底下 Danger Zone → Change visibility → Make public（免费账号公开仓库才能用 Pages） |
| 中文显示乱码 | 项目文件都是 UTF-8，网页端不会乱码；若用编辑器另存过，记得选 UTF-8 |
| 不小心勾了 Add a README | 不影响，上传时把本地 README 覆盖上去即可；或先删掉网页生成的那个 |

---

## 以后怎么更新

- **改几个文件**：仓库首页 → 进入对应文件 → 铅笔编辑 → Commit changes。
- **整版更新**：Add file → Upload files，把新版文件拖进去，同名文件会覆盖。
- 每次 Commit 后 Pages 会自动重新部署，等 1–2 分钟刷新即可。

发新版时记得同步版本号：`i18n.js` 的 `foot.right`、`device.js` 诊断报告里的 `app` 字段、`sw.js` 的 `CACHE` 名（当前 `framelab-shell-v9`）、`CHANGELOG.md`，以及发 APK 时的 `android/AndroidManifest.xml` / `android/build-apk.py`。细节见 [CHANGELOG.md](../CHANGELOG.md) 顶部说明。

**想让 GitHub 自动出 APK**：仓库传好后进 **Actions → Build Android APK → Run workflow**，构建完在 Artifacts 下载；也可以推一个 `v*` 标签，APK 会自动附到 Release。签名与覆盖升级的注意事项见 [安卓 APK 文档](BUILD_APK.md)。

---

## 如果以后想用命令行（可选，现在不用）

图形化最省事的是 **GitHub Desktop**（https://desktop.github.com），装完用浏览器登录，之后拖拽提交即可，全程不碰密码。

命令行推送则需要配置身份和 **Personal Access Token**：

```bash
git config --global user.name "你的用户名"
git config --global user.email "注册 GitHub 的邮箱"
# push 时密码栏粘贴 PAT，不是账号密码
```

Token 在 GitHub → Settings → Developer settings → Personal access tokens 生成，勾选 `repo`。**Token 只粘在你自己电脑的终端里，不要发到聊天、不要写进代码。**

命令行完整步骤另见 [PUBLISH_GITHUB.md](PUBLISH_GITHUB.md) 的方式 B / C。

---

## 最后

发布完把公网地址告诉我，我可以帮你把 README、issue 模板里的 `OWNER/REPO` 占位替换成实际仓库地址，并据新地址再跑一轮安装校验。

**再次提醒：整个过程不需要、也不应该向任何人提供账号密码或 Token。**
