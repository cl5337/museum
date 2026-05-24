@echo off
chcp 65001 >nul
echo ========================================
echo   博物馆消防安全管理系统 V4.0
echo ========================================
echo.

set "NODE_DIR=H:\me\museum-fire-safety-v4\node-portable\node-v20.11.0-win-x64"
set "PATH=%NODE_DIR%;%PATH%"

echo [1/3] 检查 Node.js...
node --version
npm --version
echo.

cd /d H:\me\museum-fire-safety-v4

echo [2/3] 生成 Prisma 客户端...
npx prisma generate
echo.

echo [3/3] 启动开发服务器...
echo ========================================
echo   系统启动中...
echo   访问地址: http://localhost:3000
echo   按 Ctrl+C 停止服务
echo ========================================
echo.

npm run dev
