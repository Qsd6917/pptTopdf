# PowerPoint转PDF转换工具使用指南

这是一个强大的命令行工具，用于将PowerPoint演示文稿（PPT/PPTX）转换为PDF格式。

## 安装

### 前提条件
- Node.js 14 或更高版本
- 一种以下转换器：
  - **LibreOffice** (推荐 - 跨平台支持)
  - **Microsoft Office** (仅限Windows，提供最佳质量)

### 安装步骤

1. **安装依赖转换器**（任选其一）：
   - **推荐：安装LibreOffice**（跨平台）
     - Windows: 从 https://www.libreoffice.org/download/download/ 下载并安装
     - macOS: `brew install --cask libreoffice`
     - Linux: `sudo apt install libreoffice` (Ubuntu/Debian) 或 `sudo dnf install libreoffice` (Fedora)

   - **或：安装MS Office**（仅Windows）
     - 在Windows机器上安装完整的Microsoft Office套件（包括PowerPoint）

2. **克隆或下载代码**
   ```bash
   git clone <repository-url>
   cd ppt-to-pdf-converter
   ```

3. **安装Node.js依赖**
   ```bash
   npm install
   ```

4. **构建项目**
   ```bash
   npm run build
   ```

## 使用方法

### 基本命令

查看所有可用命令：
```bash
node dist/index.js --help
```

或
```bash
npm start -- --help
```

### 1. 转换单个文件

将单个PowerPoint文件转换为PDF：
```bash
node dist/index.js convert presentation.pptx
```

指定输出路径：
```bash
node dist/index.js convert presentation.pptx -o output.pdf
```

指定转换器（如果没有指定，工具会自动选择最佳可用转换器）：
```bash
node dist/index.js convert presentation.pptx -o output.pdf -c libreoffice
```

启用详细输出：
```bash
node dist/index.js convert presentation.pptx -v
```

### 2. 批量转换

将多个PowerPoint文件转换为PDF：
```bash
node dist/index.js batch file1.pptx file2.pptx file3.pptx -d ./output/
```

指定转换器进行批量转换：
```bash
node dist/index.js batch *.pptx -d ./output/ -c libreoffice
```

### 3. 查看系统信息

查看系统上可用的转换器：
```bash
node dist/index.js info
```

## 高级用法

### 使用不同质量级别

虽然目前版本中质量参数已经定义，但后续可以扩展以支持不同的输出质量：
```bash
node dist/index.js convert presentation.pptx -q high
```

### 检查系统兼容性

在转换前检查系统是否具备必要的转换器：
```bash
node dist/index.js info
```

这将显示：
- 可用的转换器（libreoffice, ms-office等）
- 推荐的转换器
- 系统资源信息

## 示例

### 示例1：基本转换
```bash
# 将presentation.pptx转换为同目录下的presentation.pdf
node dist/index.js convert presentation.pptx
```

### 示例2：指定输出位置
```bash
# 将presentation.pptx转换为指定位置的output.pdf
node dist/index.js convert presentation.pptx -o /path/to/output.pdf
```

### 示例3：批量转换到指定目录
```bash
# 将当前目录下所有PPTX文件批量转换到output目录
node dist/index.js batch *.pptx -d ./output/
```

### 示例4：使用特定转换器
```bash
# 在Windows上强制使用MS Office转换器
node dist/index.js convert presentation.pptx -c ms-office -o output.pdf
```

## 故障排除

### 常见问题

1. **错误："soffice"不是内部或外部命令**
   - 解决方案：安装LibreOffice并确保它在系统PATH中

2. **错误："MS Office转换器只能在Windows上使用"**
   - 解决方案：在非Windows系统上使用LibreOffice或其他转换器

3. **转换质量不佳**
   - 解决方案：如果在Windows上，尝试使用MS Office转换器；否则考虑调整LibreOffice设置

4. **找不到可用的转换器**
   - 解决方案：运行`node dist/index.js info`检查可用的转换器

### 检查可用性

运行以下命令来诊断问题：
```bash
node dist/index.js info
```

## 开发信息

### 项目结构
```
src/
├── cli/                    # 命令行界面
├── converters/             # 转换器实现
│   ├── libreoffice.converter.ts
│   └── ms-office.converter.ts
├── services/               # 核心服务
│   └── conversion-manager.service.ts
├── utils/                  # 工具函数
│   ├── file-validator.util.ts
│   └── system-check.util.ts
└── interfaces/             # 类型定义
```

### API使用示例

在自己的代码中使用转换器：
```javascript
const { ConversionManager } = require('./dist');

async function convertFile() {
  const manager = new ConversionManager();

  // 检查可用的转换器
  const availableConverters = await manager.getAvailableConverters();
  console.log('可用转换器:', availableConverters);

  // 转换单个文件
  const result = await manager.convert('input.pptx', 'output.pdf');

  if (result.success) {
    console.log('转换成功:', result.outputPath);
    console.log('转换时间:', result.conversionTime, 'ms');
  } else {
    console.error('转换失败:', result.error);
  }
}

convertFile();
```

## 许可证

MIT License