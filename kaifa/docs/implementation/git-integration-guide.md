# Git 接入与后续使用说明

## 当前项目状态

仓库根目录：

```powershell
D:\Users\heng\Desktop\0000\222\jiaocheng
```

实际前端项目目录：

```powershell
D:\Users\heng\Desktop\0000\222\jiaocheng\kaifa
```

远程仓库：

```powershell
origin  https://github.com/heng6k/Learn-Heartstone.git
```

确认远程仓库：

```powershell
git remote -v
```

当前主分支是 `master`。已经推送过的基线提交：

```text
59b68be feat: complete battleground trainer engine
```

## 2026-06-04 当前状态快照

当前工作区已经完成 Git 接入，并处在独立迭代分支上：

```text
branch: iteration/refresh-sell-triple-reward
remote branch: origin/iteration/refresh-sell-triple-reward
base branch: master
remote: https://github.com/heng6k/Learn-Heartstone.git
working tree: clean
```

最近提交：

```text
1800b47 docs: update git integration guide
a59a9b9 fix: improve refresh sell and triple rewards
59b68be feat: complete battleground trainer engine
```

本次迭代分支地址：

```text
https://github.com/heng6k/Learn-Heartstone/tree/iteration/refresh-sell-triple-reward
```

本次 PR 创建地址：

```text
https://github.com/heng6k/Learn-Heartstone/pull/new/iteration/refresh-sell-triple-reward
```

本地开发服务器当前可用地址：

```text
http://127.0.0.1:5173
```

本机 Git 访问 GitHub 时需要走当前 VPN/代理。仓库本地 Git 配置已经设置为：

```text
http.proxy=http://127.0.0.1:7897
https.proxy=http://127.0.0.1:7897
```

## 首次接入流程

如果以后在新目录重新接入同一个项目：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git init
git remote add origin https://github.com/heng6k/Learn-Heartstone.git
git remote -v
```

如果 `origin` 已存在但地址不对：

```powershell
git remote set-url origin https://github.com/heng6k/Learn-Heartstone.git
git remote -v
```

## VPN 或代理环境

如果浏览器能打开 GitHub，但 `git push` 出现下面这类错误：

```text
Recv failure: Connection was reset
Failed to connect to github.com port 443
```

先检查 Windows 当前代理。例如本机这次使用的是：

```text
127.0.0.1:7897
```

给当前仓库配置 Git 代理：

```powershell
git config http.proxy http://127.0.0.1:7897
git config https.proxy http://127.0.0.1:7897
```

确认配置：

```powershell
git config --local --get-regexp "^(http|https)\.proxy"
```

如果以后不需要代理，可以移除：

```powershell
git config --unset http.proxy
git config --unset https.proxy
```

注意：这里使用的是仓库本地配置，只影响当前项目，不会改全局 Git 配置。

## 提交前检查

每次提交前先看改动范围：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git status --short
git diff --stat
```

前端项目至少运行：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng\kaifa
npm run test
npm run build
```

## 日常提交

完成一组可运行功能后：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git status --short
git add .
git commit -m "简短说明本次功能"
git push
```

## 迭代分支流程

如果想先让用户查看效果，不直接改主分支：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git switch master
git pull --ff-only
git switch -c iteration/功能名称
```

完成修改、测试和提交后推送分支：

```powershell
git push -u origin iteration/功能名称
```

本次迭代分支：

```text
iteration/refresh-sell-triple-reward
```

本次分支的 PR 创建地址：

```text
https://github.com/heng6k/Learn-Heartstone/pull/new/iteration/refresh-sell-triple-reward
```

确认分支效果后，再决定是否合入 `master`。

## 不建议提交的内容

`.gitignore` 已忽略：

```text
git信息.txt
node_modules
dist
__pycache__
.env
.env.local
*.local
npm-debug.log*
coverage
```

这些通常是依赖、构建产物、本地环境、缓存或敏感信息，不应提交。

## 常见问题

如果 `git remote add origin ...` 报错 `remote origin already exists`，说明远程名已经存在，使用：

```powershell
git remote set-url origin https://github.com/heng6k/Learn-Heartstone.git
```

如果 push 要求登录 GitHub，按终端提示完成账号授权或使用 GitHub token。

如果不确定本次会提交哪些文件：

```powershell
git status --short
```

确认没有意外的大文件、临时文件、密钥文件后再执行 `git add .`。
