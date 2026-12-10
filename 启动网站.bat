@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   正在启动 星辰百宝箱 · Campus Hub ...
echo   启动后请在浏览器打开: http://localhost:5173
echo   关闭此窗口即可停止服务
echo ============================================
start "" http://localhost:5173
npm run dev -- --port 5173
pause
