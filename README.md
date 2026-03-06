# PowerPoint to PDF Converter

一个用于将PowerPoint演示文稿（PPT/PPTX）转换为PDF格式的工具。

## 特性

- 支持PPT和PPTX格式
- 多种转换后端（LibreOffice、MS Office）
- 命令行界面
- 批量转换功能
- 跨平台支持（在相应转换器可用的情况下）

## 系统要求

- Node.js 14+
- LibreOffice或MS Office（根据所用转换器而定）

## 安装和设置

### 安装依赖转换器（二选一）

**推荐：安装LibreOffice（跨平台）**
- Windows: 从 https://www.libreoffice.org/download/download/ 下载并安装
- macOS: `brew install --cask libreoffice`
- Linux: `sudo apt install libreoffice` (Ubuntu/Debian) 或 `sudo dnf install libreoffice` (Fedora)

**或：安装MS Office（仅Windows，提供最佳质量）**
- 在Windows机器上安装完整的Microsoft Office套件（包括PowerPoint）

### 安装项目

```bash
npm install
npm run build
```

## 用法

### 命令行用法

```bash
# 转换单个文件
node dist/index.js convert input.pptx

# 指定输出路径
node dist/index.js convert input.pptx -o output.pdf

# 使用特定转换器
node dist/index.js convert input.pptx -c libreoffice

# 批量转换
node dist/index.js batch file1.pptx file2.pptx -d ./output/

# 显示系统信息和可用转换器
node dist/index.js info

# 查看所有选项
node dist/index.js --help
```

### Windows快捷方式

您可以使用提供的批处理脚本：

```cmd
ppt2pdf.bat convert input.pptx -o output.pdf
```

## API用法

```typescript
import { ConversionManager } from './dist';

async function convertFile() {
  const manager = new ConversionManager();

  // 检查可用转换器
  const available = await manager.getAvailableConverters();
  console.log('可用转换器:', available);

  // 转换单个文件
  const result = await manager.convert('input.pptx', 'output.pdf');

  if (result.success) {
    console.log('转换成功:', result.outputPath);
  } else {
    console.error('转换失败:', result.error);
  }
}
```

## 构建

```bash
# 编译TypeScript
npm run build

# 运行开发模式
npm run dev

# 运行测试
npm test
```

更多使用细节请参阅 [USAGE_GUIDE.md](USAGE_GUIDE.md)。# pptTopdf
