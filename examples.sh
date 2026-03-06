#!/bin/bash
# 示例脚本：如何使用PowerPoint转PDF转换工具

echo "PowerPoint转PDF转换工具使用示例"
echo "=================================="

# 检查是否已构建项目
if [ ! -d "dist" ]; then
    echo "项目尚未构建，正在构建..."
    npm run build
    if [ $? -neq 0 ]; then
        echo "构建失败"
        exit 1
    fi
fi

echo ""
echo "1. 查看系统信息和可用转换器:"
node dist/index.js info

echo ""
echo "2. 查看帮助信息:"
node dist/index.js --help

echo ""
echo "3. 要转换实际的PPT文件，请使用以下命令格式:"
echo "   node dist/index.js convert your-presentation.pptx"
echo ""
echo "   或者指定输出路径:"
echo "   node dist/index.js convert your-presentation.pptx -o output.pdf"
echo ""
echo "   批量转换:"
echo "   node dist/index.js batch *.pptx -d ./output/"
echo ""

echo "注意: 需要先安装LibreOffice或MS Office才能进行实际转换。"