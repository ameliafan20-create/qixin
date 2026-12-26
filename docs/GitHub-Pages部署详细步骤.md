# 用 GitHub Pages 把栖心部署到 iPhone：逐步操作版

这篇只讲**方式 C：GitHub Pages**。照着从上到下做即可，不需要买服务器，也不需要会写后端。

最终你会得到类似这样的网址：

```text
https://你的GitHub用户名.github.io/qixin/
```

然后把这条网址用 iPhone Safari 打开，再「添加到主屏幕」。

> 本文假设仓库名叫 `qixin`，你的 GitHub 用户名是 `YOUR_GITHUB_USERNAME`。实际操作时替换成自己的名字，**不要保留尖括号或占位符**。

---

## 第 0 步：确认有 GitHub 账号和 Git

### 0.1 GitHub 账号

还没有账号：打开 <https://github.com/signup> 注册并验证邮箱。记住你的用户名（例如 `xiaoming-2026`）。

### 0.2 安装 Git

当前这台电脑之前检测到 `git` 还不在命令行 PATH 中，所以先安装。

**Windows：**

1. 打开 <https://git-scm.com/download/win>，下载 64-bit Git for Windows。
2. 双击安装，绝大多数选项保持默认即可；建议保留「Git from the command line and also from 3rd-party software」与「Git Credential Manager」。
3. 安装完成后，**关闭并重新打开 PowerShell**。
4. 输入：

```powershell
git --version
```

应看到类似 `git version 2.4x.x.windows.1`。

> 也可以用 winget（如果你电脑上有）：
>
> ```powershell
> winget install --id Git.Git -e --source winget
> ```
>
> 安装完成后同样要重新打开 PowerShell。

**macOS：**终端运行 `git --version`，按提示安装 Xcode Command Line Tools；或 `brew install git`。

### 0.3 设置 Git 身份（第一次用 Git 才需要）

把引号里的内容换成你自己的：

```powershell
git config --global user.name "你的名字或GitHub用户名"
git config --global user.email "你的GitHub注册邮箱"
git config --global init.defaultBranch main
```

检查：

```powershell
git config --global --list
```

---

## 第 1 步：进入正确的项目文件夹

在 Windows PowerShell 中运行：

```powershell
cd "C:\Users\Administrator\Documents\deepseek-harness\default-workspace\qixin"
```

确认当前文件夹正确：

```powershell
Get-Location
Test-Path .\index.html
Get-ChildItem -Name
```

- `Test-Path .\index.html` 必须返回 `True`。
- 当前目录应该直接看到 `index.html`、`styles.css`、`js`、`assets`、`sw.js` 等。
- **不要**在上层 `default-workspace` 文件夹里执行 `git init`。上层还有其他项目；只把 `qixin` 这个文件夹作为网站仓库。
- 如果你下载的是 ZIP，先解压，然后进入解压后包含 `index.html` 的 `qixin` 文件夹。

可选：部署前先在本地试一遍。

```powershell
node server.mjs
```

打开 <http://127.0.0.1:4173>，确认欢迎页和「先看看示例数据」都能用；看完在终端按 `Ctrl + C` 停止本地服务器。不启动本地服务器不影响后面的 GitHub 上传。

---

## 第 2 步：在本地初始化仓库并提交

在 `qixin` 文件夹里依次运行：

```powershell
git init
git branch -M main
git add .
git status
```

先看 `git status` 的输出：

- 应该能看到 `.nojekyll`、`index.html`、`js/`、`assets/` 等项目文件处于待提交（new file）状态。
- 不应该出现 `node_modules/`、你的真实情绪记录（记录存在浏览器里，根本不在这里）、密码、令牌、`.env`。本项目的备份文件默认在浏览器里，不要手动把含隐私的 JSON 备份放进这个文件夹。

确认没问题后提交：

```powershell
git commit -m "feat: 栖心 1.0.0"
```

检查提交成功：

```powershell
git log --oneline -1
```

应该看到一条类似 `xxxxxxx feat: 栖心 1.0.0` 的记录。

> 如果出现 `Author identity unknown`，回到第 0.3 步设置 `user.name` 与 `user.email` 再提交。
>
> 如果出现 `nothing to commit, working tree clean`，说明当前目录也许已经提交过，或者你不在 `qixin` 目录；先运行 `Get-Location` 确认。

---

## 第 3 步：在 GitHub 创建一个空仓库

1. 登录 GitHub，打开 <https://github.com/new>。
2. **Repository name** 填：`qixin`。
3. **Description** 可填：`栖心：iOS 适配的情绪、身体与用药记录 PWA`。
4. 选择 **Public（公开）**。
   - GitHub Free 免费账户要对 `username.github.io` 使用 Pages，公开仓库最简单；私有仓库的 Pages 通常需要付费方案。
   - 公开的是**源代码和文档**，不是你的个人记录。栖心没有后端，个人记录只在你手机/电脑的浏览器里。
5. 下面的 **Add a README file / Add .gitignore / Choose a license** 全部**不要勾选**。
   - 如果勾选了 README，远程仓库会先有一个提交，首次 `git push` 可能报「non-fast-forward」。
6. 点击 **Create repository**。

创建后页面会显示一个空仓库和连接提示。先不要点那些按钮，继续下面的命令。

---

## 第 4 步：连接远程仓库并推送

把 `YOUR_GITHUB_USERNAME` 换成你的真实 GitHub 用户名，运行：

```powershell
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/qixin.git
git remote -v
git push -u origin main
```

`git remote -v` 应该显示两行（fetch / push），地址是你自己的仓库。

### 关于登录

第一次执行 `git push` 时，Windows 上的 Git Credential Manager 通常会弹出 GitHub 登录窗口：

1. 选择浏览器登录 / GitHub 账号登录；
2. 在浏览器里输入 GitHub 用户名密码（按 GitHub 提示完成双重验证）；
3. 授权后回到终端，等待推送完成。

如果终端直接要求输入 `Username` 和 `Password`，请注意：**这里的 Password 不是你的 GitHub 登录密码**，而是 Personal Access Token（PAT）：

1. GitHub 右上角头像 → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)；
2. Note 写 `qixin deploy`；Expiration 按需选择；勾选 `repo` 权限；
3. 生成后**立刻复制** token（只显示一次）；
4. 回到终端，Username 填 GitHub 用户名，Password 粘贴 token；
5. 不要在聊天、截图、代码或仓库中泄露 token；用完可撤销。

或者用 SSH（已经配置过 SSH key 的话）：

```powershell
git remote set-url origin git@github.com:YOUR_GITHUB_USERNAME/qixin.git
git push -u origin main
```

推送成功的结尾应类似：

```text
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

刷新 GitHub 仓库页面：应该能看到 `index.html`、`js`、`styles.css`、`assets`、`README.md` 等文件。如果看不到，先不要继续开启 Pages，先解决推送问题。

### 可能在这一步遇到的问题

| 报错/现象 | 处理 |
| --- | --- |
| `remote origin already exists` | 说明之前加过。运行 `git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/qixin.git` 覆盖即可 |
| `Repository not found` 或 403 | 检查用户名/仓库名拼写；确认 GitHub 上仓库已创建且为你的账号；登录的账号要有权限 |
| `support for password authentication was removed` | 使用上面的 PAT，或让 Git Credential Manager 用浏览器登录 |
| `src refspec main does not match any` | 本地还没有 main 分支或还没提交。确认第 2 步 commit 成功，运行 `git branch --show-current` 应是 `main` |
| `updates were rejected because the remote contains work that you do not have locally` | 远程不是空的（可能勾选了 README）。若远程只有自动生成的 README，可运行 `git pull --rebase origin main` 后再 `git push -u origin main`；冲突时按提示处理 |
| `Please tell me who you are` | 设置 `git config --global user.name` 与 `user.email` 后重新 commit |

---

## 第 5 步：在 GitHub 开启 Pages

在浏览器打开你的仓库（例如 `https://github.com/YOUR_GITHUB_USERNAME/qixin`）：

1. 点仓库顶部导航的 **Settings**（设置）。
2. 在左侧栏找到 **Pages**。没有看到的话，可以往下找「Code and automation」区域。
3. 在 **Build and deployment** 下：
   - **Source** 选择 **Deploy from a branch**；
   - **Branch** 选择 **`main`**；
   - 文件夹选择 **`/ (root)`**；
   - 点击 **Save**。
4. 保存后页面顶部可能提示发布中；也可以点仓库顶部的 **Actions** 标签查看 **pages build and deployment** 这次工作流是否为绿色 ✔。
5. 再次回到 **Settings → Pages**，看到类似：

```text
Your site is live at https://YOUR_GITHUB_USERNAME.github.io/qixin/
```

第一次发布通常要等 **1–5 分钟**，偶尔更久。刚开启时打开网址看到 404 是正常的，先等 Actions 的绿色勾出现。

> 如果 Branch 下拉框为空：先确认第 4 步的 `main` 已经推送到 GitHub，刷新页面再试。
>
> 如果页面提示需要升级/没有 Pages 选项：免费账户请确认仓库是 Public；组织仓库可能需要管理员允许 Pages。

---

## 第 6 步：在电脑上验证线上网站

1. 打开 `https://YOUR_GITHUB_USERNAME.github.io/qixin/`（建议手动输入或从 Pages 设置点击 Visit site，不要漏掉结尾的 `/`）。
2. 应看到栖心欢迎页；点击「先看看示例数据」→ 进入「今日 / 洞察」确认数据存在。
3. 刷新页面：示例或你的记录应保留（浏览器本地存储）。
4. 可选：在电脑 Chrome 按 F12 → Application（应用）→ Manifest / Service workers，确认能读到 Manifest、Service Worker 已激活。Safari 可用「开发」菜单或直接进行下一步。

**不要**在这个正式地址后添加 `?selftest=1`：自测脚本会清空该来源的全部记录。如果你只是好奇，请用本地 `http://127.0.0.1:4173/?selftest=1`。

---

## 第 7 步：在 iPhone 上安装

1. 确保 iPhone 能上网。
2. 打开 **Safari**（不是微信、不是 Chrome 内置浏览器，也不是文件预览）。
3. 地址栏输入 `https://YOUR_GITHUB_USERNAME.github.io/qixin/` 并等页面完全加载。
4. 点底部中间的 **分享** 按钮（方框向上箭头）。
5. 在分享列表里向下滑，点 **添加到主屏幕**。
6. 名称可改为「栖心」，点右上角 **添加**。
7. 回到主屏幕，点击新出现的「栖心」图标。应全屏打开，没有 Safari 地址栏。

### 在 iPhone 上做一次小验收

1. 点「先看看示例数据」→ 浏览今日、洞察；然后到「我的」清空全部数据（或直接开始自己的记录）。
2. 记一条觉察，完全关闭应用（从底部上滑关掉）后再打开，记录应还在。
3. 打开飞行模式，再从主屏幕图标打开：应仍可加载已缓存页面并记录。
4. 「我的 → 导出完整备份」：应出现系统分享/存储到文件；保存一份到 iCloud 云盘或「文件」。
5. 添加一项测试用药，导出 `.ics`，用「文件」打开并添加到日历，确认出现每日重复和提醒；测试完可删除该日历事件。
6. 如要长期使用，定期导出备份。

### iPhone 存储要特别注意

- Safari 里的栖心数据与主屏幕图标里的数据可能相互独立。先在 Safari 试用、再添加到主屏幕后，主屏幕版本可能是空的。
- **迁移方法**：在 Safari 的栖心 → 我的 → 导出完整备份（保存到「文件」）；再从主屏幕图标打开 → 我的 → 导入备份，选刚才的 JSON。
- 更换手机、清除 Safari 网站数据、删除主屏幕图标前，先导出备份。

---

## 第 8 步：以后如何更新网站

改完代码（并本地测试）后，在 `qixin` 文件夹里：

```powershell
git status
git diff
git add .
git commit -m "fix: 调整了某个问题"
git push
```

然后打开 GitHub 仓库 → Actions，等新的 `pages build and deployment` 变成绿色 ✔。

**重要：如果修改了 `index.html`、`styles.css`、`js/` 或 `assets/` 并要发布，请同时更新 `sw.js` 里的缓存版本**：

```js
// 修改前
const CACHE_VERSION = 'qixin-v1.0.0';
// 修改后（每次发布递增）
const CACHE_VERSION = 'qixin-v1.0.1';
```

改完再执行上面的 `git add/commit/push`。手机端完全退出主屏幕图标后再打开；若仍缓存旧版，先导出备份，再清除该站点数据后重开。

---

## 可选：绑定自己的域名

不绑定也完全可以使用 `https://YOUR_GITHUB_USERNAME.github.io/qixin/`。如果以后想用 `mood.example.com` 这样的域名：

1. 先到你的域名服务商添加 DNS 记录：子域名如 `mood` 通常添加 `CNAME` 指向 `YOUR_GITHUB_USERNAME.github.io`；根域名则按 GitHub 当前文档配置 A/AAAA 记录。
2. GitHub 仓库 → Settings → Pages → Custom domain 填 `mood.example.com` → Save。
3. 等 DNS 生效后勾选 **Enforce HTTPS**。
4. 自定义域名是新的来源，手机上的本地记录不会自动跟过去；更换前先导出备份，再从新域名导入。

DNS 的具体记录值可能随 GitHub 更新，请以 GitHub Pages 的「Managing a custom domain」文档为准。

---

## 常见问题速查

| 看到的现象 | 先检查什么 | 怎么处理 |
| --- | --- | --- |
| PowerShell 提示 `git` 无法识别 | 没装或没重开终端 | 安装 Git for Windows，关闭并重新打开 PowerShell；再 `git --version` |
| 仓库创建页面说名字已被占用 | 仓库名已被使用 | 换成 `qixin-notes` 之类；后续所有 URL 路径同步替换成新仓库名 |
| 推送时要求登录 | 正常 | 用弹窗浏览器登录，或使用 PAT 作为 Password |
| 推完刷新仓库只看到 README 或没有文件 | 当前目录不对或 push 没成功 | `Get-Location`、`git status`、`git log --oneline -1`；确认输出成功后再推 |
| Settings 里找不到 Pages | 找错位置或仓库权限 | 仓库顶部 Settings → 左侧 Pages；确认仓库 Public、你是仓库所有者 |
| Pages 页面还是 404 | 正常等待期/分支未选对 | 等 1–5 分钟；确认 Branch 是 `main`、目录是 `/ (root)`；看 Actions 是否绿色；确认网址结尾有 `/` |
| 页面能打开但 404、没有样式 | 选错了目录或仓库名拼写错误 | 核对网址大小写与仓库名；保证 `index.html` 在仓库根目录，不是多套了一层 `qixin/qixin/` |
| iPhone 上找不到「添加到主屏幕」 | 不是用 Safari，或页面没加载完 | 复制链接到 Safari 打开；等欢迎页完全出现后再点分享 → 向下滑动查找 |
| 从主屏幕打开没有数据 | Safari 与主屏幕存储可能分离 | 在 Safari 导出 JSON，再从主屏幕版本导入；之后固定从图标使用 |
| 改了代码，线上没变化 | 缓存/Pages 未完成/没推送 | 等 Actions 绿色；确认 `git push` 成功；更新 `sw.js` 的 `CACHE_VERSION` 并重新部署 |
| 点了线上 `?selftest=1` 后数据没了 | 自测脚本会清空该来源 | 以后只在本地 127.0.0.1 使用；正式站不要带该参数；用之前导出的 JSON 恢复 |
| 想撤销 Pages 公开访问 | 不想继续公开托管 | 仓库 Settings → Pages → 取消发布/停用，或把仓库改为 Private（Pages 可用性取决于账户方案） |

---

## 一次性命令清单（熟练后使用）

在 `qixin` 目录里，先把用户名换成自己的：

```powershell
cd "C:\Users\Administrator\Documents\deepseek-harness\default-workspace\qixin"
git init
git branch -M main
git config --global user.name "你的名字"
git config --global user.email "你的GitHub注册邮箱"
git add .
git commit -m "feat: 栖心 1.0.0"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/qixin.git
git push -u origin main
```

然后只需在 GitHub 网页上完成「第 5 步：Settings → Pages → Deploy from a branch → main / (root) → Save」，再等 Pages 构建完成。

之后每次发版：

```powershell
git add .
git commit -m "docs: 更新说明"
git push
```

（若改了站点资源，先递增 `sw.js` 的 `CACHE_VERSION`。）

> 说明：GitHub Pages 会发布仓库里的公开文件，包括 `docs/` 与 `tests/`。栖心没有后端或密钥；如果以后加入私密配置、用户数据或备份文件，请勿提交到公开仓库，并考虑把部署文件限制到单独的 `docs/` 文件夹或 `.gitignore` 它们。
