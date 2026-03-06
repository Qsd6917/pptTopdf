# 快速入门指南：PowerPoint转PDF转换工具

## 步骤1：安装依赖

### 安装LibreOffice（推荐，跨平台）
- **Windows**: 从 https://www.libreoffice.org/download/download/ 下载并安装
- **macOS**: `brew install --cask libreoffice`
- **Linux**: `sudo apt install libreoffice` (Ubuntu/Debian)

或者

### 安装MS Office（仅Windows，提供最佳质量）
- 在Windows上安装完整的Microsoft Office（包含PowerPoint）

## 步骤2：安装Node.js依赖

```bash
npm install
npm run build
```

## 步骤3：使用工具

### 转换单个文件
```bash
node dist/index.js convert your-presentation.pptx
```

### 指定输出路径
```bash
node dist/index.js convert your-presentation.pptx -o /path/to/output.pdf
```

### 查看可用转换器
```bash
node dist/index.js info
```

### 批量转换
```bash
node dist/index.js batch *.pptx -d ./output/
```

## 检查安装

运行以下命令检查是否正确安装：
```bash
node dist/index.js info
```

你应该能看到可用的转换器列表。

## 故障排除

如果遇到问题，请检查：
1. Node.js 是否正确安装 (`node --version`)
2. LibreOffice 或 MS Office 是否正确安装
3. 运行 `node dist/index.js info` 查看系统兼容性