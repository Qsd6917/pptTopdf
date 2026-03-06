@echo off
REM PowerPoint to PDF 转换工具批处理脚本

setlocal

REM 检查Node.js是否已安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到Node.js
    echo 请先安装Node.js，然后重试
    pause
    exit /b 1
)

REM 检查dist目录是否存在
if not exist "dist" (
    echo 构建目录不存在，正在构建项目...
    npm run build
    if %errorlevel% neq 0 (
        echo 构建失败，请检查错误
        pause
        exit /b 1
    )
)

REM 运行PowerPoint转PDF转换工具
node dist/index.js %*

endlocal