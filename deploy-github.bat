@echo off
echo ==========================================
echo     天气应用一键部署到GitHub Pages
echo ==========================================
echo.

REM 检查Git是否安装
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 未检测到Git，请先安装Git
    echo 下载地址: https://git-scm.com/
    pause
    exit /b 1
)

echo ✅ Git已安装
echo.

REM 检查是否已经是Git仓库
if exist .git (
    echo 📁 检测到现有Git仓库
) else (
    echo 🆕 初始化Git仓库...
    git init
    if errorlevel 1 (
        echo ❌ Git初始化失败
        pause
        exit /b 1
    )
)

REM 添加所有文件
echo 📦 添加所有文件...
git add .
if errorlevel 1 (
    echo ❌ 添加文件失败
    pause
    exit /b 1
)

REM 提交更改
echo 💾 提交更改...
git commit -m "天气查询应用 - 准备部署到GitHub Pages"
if errorlevel 1 (
    echo ❌ 提交失败
    pause
    exit /b 1
)

echo.
echo ==========================================
echo     接下来需要手动完成的步骤：
echo ==========================================
echo.
echo 1. 🌐 访问 https://github.com/new 创建新仓库
echo    建议仓库名: weather-app 或 china-weather
echo.
echo 2. 📋 复制仓库URL，格式如:
echo    https://github.com/你的用户名/weather-app.git
echo.
echo 3. 🔗 设置远程仓库地址:
echo    git remote add origin https://github.com/你的用户名/weather-app.git
echo.
echo 4. 📤 推送代码到GitHub:
echo    git branch -M main
echo    git push -u origin main
echo.
echo 5. ⚙️  启用GitHub Pages:
echo    仓库页面 → Settings → Pages → Source: main branch → Save
echo.
echo 6. 🎉 访问部署的应用:
echo    https://你的用户名.github.io/weather-app/
echo.
echo ==========================================
echo          本地准备工作已完成！
echo ==========================================
echo.

pause
