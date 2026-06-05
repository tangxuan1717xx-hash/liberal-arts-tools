# 文科生实习生职场工具大全

> 🌐 GitHub Pages 部署就绪

## 部署步骤（3 步，3 分钟搞定）

### 第 1 步：创建 GitHub 仓库
1. 打开 https://github.com/new 
2. Repository name 填：`liberal-arts-tools`
3. 选 **Public**（公开）
4. **不要勾选** "Add a README file"
5. 点击 **Create repository**

### 第 2 步：推送代码
创建后会看到一个页面，显示几行命令。在终端执行以下命令：

```bash
cd /Users/a1717/CodeBuddy/20260605105119/deploy
git remote add origin https://github.com/你的用户名/liberal-arts-tools.git
git add .
git commit -m "🎉 文科生工具大全上线"
git push -u origin main
```

### 第 3 步：开启 GitHub Pages
1. 回到仓库页面 → 点击 **Settings**
2. 左侧菜单点击 **Pages**
3. Source 选 **Deploy from a branch**
4. Branch 选 **main**，文件夹选 **/ (root)**
5. 点击 **Save**
6. 等待 1 分钟，你的网站就上线了！
7. 访问 `https://你的用户名.github.io/liberal-arts-tools/`

---

## 本地预览
```bash
cd /Users/a1717/CodeBuddy/20260605105119/deploy
python3 -m http.server 8080
# 然后打开 http://localhost:8080
```

## 后续更新数据
```bash
cd /Users/a1717/CodeBuddy/20260605105119/liberal-arts-tools
node scripts/fetch.js           # 抓取最新项目
cp data/projects.json ../deploy/ # 复制到部署目录
cd ../deploy
git add . && git commit -m "更新数据" && git push
```
