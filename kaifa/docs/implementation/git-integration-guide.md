# Git 接入与后续使用说明

## 当前项目状态

本项目的 Git 仓库初始化在根目录：

```powershell
D:\Users\heng\Desktop\0000\222\jiaocheng
```

实际前端项目目录是：

```powershell
D:\Users\heng\Desktop\0000\222\jiaocheng\kaifa
```

远程仓库已经接入：

```powershell
origin  https://github.com/heng6k/Learn-Heartstone.git
```

可以用下面命令确认：

```powershell
git remote -v
```

## 首次接入流程

如果以后在新目录重新接入同一个项目，按下面流程执行：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git init
git remote add origin https://github.com/heng6k/Learn-Heartstone.git
git remote -v
```

如果 `origin` 已经存在但地址不对，改用：

```powershell
git remote set-url origin https://github.com/heng6k/Learn-Heartstone.git
git remote -v
```

## 提交前检查

每次提交前先查看改动范围：

```powershell
git status --short
```

前端项目至少运行：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng\kaifa
npm run test
npm run build
```

## 首次提交建议

当前仓库是新初始化仓库，所有文件第一次都会显示为未跟踪。完成项目修改并验证通过后，在根目录执行：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git add .
git status --short
git commit -m "feat: initialize battleground trainer project"
```

第一次推送到 GitHub：

```powershell
git branch -M main
git push -u origin main
```

如果你想保留当前 `master` 分支名，也可以执行：

```powershell
git push -u origin master
```

二选一即可，推荐统一使用 `main`。

## 后续日常提交

每次完成一组可运行功能后：

```powershell
cd D:\Users\heng\Desktop\0000\222\jiaocheng
git status --short
git add .
git commit -m "简短说明本次功能"
git push
```

## 不建议提交的内容

`kaifa\.gitignore` 已经忽略了：

```text
node_modules
dist
.env
.env.local
*.local
npm-debug.log*
coverage
```

这些目录或文件一般不要提交，因为它们是依赖、构建产物、本地环境变量或测试产物。

## 常见问题

如果 `git remote add origin ...` 报错 `remote origin already exists`，说明远程名已经存在，使用：

```powershell
git remote set-url origin https://github.com/heng6k/Learn-Heartstone.git
```

如果 push 要求登录 GitHub，按终端提示完成账号授权或使用 GitHub token。

如果不确定本次会提交哪些文件，先运行：

```powershell
git status --short
```

确认没有意外的大文件、临时文件、密钥文件后再 `git add .`。
