#!/bin/bash
# build.sh - 构建脚本

set -e  # 遇到错误时停止执行

echo "开始构建项目..."

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "正在安装依赖..."
    npm install
fi

# 清理之前的构建
echo "清理之前构建..."
rm -rf dist/

# 运行TypeScript编译
echo "编译TypeScript..."
npx tsc

# 检查编译结果
if [ $? -eq 0 ]; then
    echo "✅ 编译成功"
else
    echo "❌ 编译失败"
    exit 1
fi

echo "项目构建完成!"
echo "可执行文件位于: dist/"