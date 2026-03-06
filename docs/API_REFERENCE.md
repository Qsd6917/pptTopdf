# PowerPoint转PDF转换工具 - API参考文档

## 主要接口

### BaseConverter接口
转换器必须实现的接口，定义了基本的转换功能。

```typescript
export interface BaseConverter {
  /**
   * 检查转换器是否可用
   */
  checkAvailability(): Promise<boolean>;

  /**
   * 转换单个文件
   * @param inputPath - 输入文件路径
   * @param outputPath - 输出文件路径
   * @param options - 转换选项
   * @returns 转换结果
   */
  convert(
    inputPath: string,
    outputPath: string,
    options?: ConversionOptions
  ): Promise<ConversionResult>;

  /**
   * 批量转换文件
   * @param inputPaths - 输入文件路径数组
   * @param outputDir - 输出目录
   * @param options - 转换选项
   * @returns 转换结果数组
   */
  convertBatch(
    inputPaths: string[],
    outputDir: string,
    options?: ConversionOptions
  ): Promise<ConversionResult[]>;
}
```

### ConversionOptions接口
转换选项配置。

```typescript
export interface ConversionOptions {
  format?: 'pdf';              // 输出格式，默认为PDF
  quality?: 'low' | 'medium' | 'high'; // 输出质量
  outputDir?: string;          // 输出目录
  width?: number;              // 输出宽度
  height?: number;             // 输出高度
  password?: string;           // PDF密码
  includeAnnotations?: boolean; // 是否包含注释
}
```

### ConversionResult接口
转换结果结构。

```typescript
export interface ConversionResult {
  success: boolean;     // 是否转换成功
  outputPath?: string;  // 输出文件路径（成功时）
  error?: string;       // 错误信息（失败时）
  conversionTime: number; // 转换耗时（毫秒）
}
```

### FileValidationResult接口
文件验证结果。

```typescript
export interface FileValidationResult {
  isValid: boolean;     // 文件是否有效
  fileSize?: number;    // 文件大小（字节）
  fileType?: string;    // 文件类型
  error?: string;       // 错误信息
}
```

## 核心类

### ConversionManager
转换管理器，协调不同转换器的工作。

#### 构造函数
```typescript
constructor()
```

#### 方法

**getAvailableConverters**
获取系统上可用的转换器。

```typescript
async getAvailableConverters(): Promise<string[]>
```

- 返回值: 可用转换器名称数组

**getRecommendedConverter**
获取系统推荐的转换器。

```typescript
async getRecommendedConverter(): Promise<string | null>
```

- 返回值: 推荐的转换器名称，无可用时返回null

**convert**
转换单个文件。

```typescript
async convert(
  inputPath: string,
  outputPath?: string,
  options?: ConversionOptions,
  preferredConverter?: string
): Promise<ConversionResult>
```

- `inputPath`: 输入文件路径
- `outputPath`: 输出文件路径（可选）
- `options`: 转换选项
- `preferredConverter`: 优先使用的转换器
- 返回值: 转换结果

**convertWithSpecificConverter**
使用指定转换器转换单个文件。

```typescript
async convertWithSpecificConverter(
  converterName: string,
  inputPath: string,
  outputPath: string,
  options?: ConversionOptions
): Promise<ConversionResult>
```

- `converterName`: 转换器名称
- `inputPath`: 输入文件路径
- `outputPath`: 输出文件路径
- `options`: 转换选项
- 返回值: 转换结果

**convertBatch**
批量转换文件。

```typescript
async convertBatch(
  inputPaths: string[],
  outputDir: string,
  options?: ConversionOptions,
  preferredConverter?: string
): Promise<{ results: ConversionResult[], totalTime: number }>
```

- `inputPaths`: 输入文件路径数组
- `outputDir`: 输出目录
- `options`: 转换选项
- `preferredConverter`: 优先使用的转换器
- 返回值: 包含转换结果数组和总耗时的对象

**convertWithProgress**
带进度的转换。

```typescript
async convertWithProgress(
  inputPath: string,
  outputPath: string,
  onProgress: (progress: ConversionProgress) => void,
  options?: ConversionOptions
): Promise<ConversionResult>
```

- `inputPath`: 输入文件路径
- `outputPath`: 输出文件路径
- `onProgress`: 进度回调函数
- `options`: 转换选项
- 返回值: 转换结果

### 工具函数

**validatePowerPointFile**
验证PowerPoint文件。

```typescript
async validatePowerPointFile(filePath: string): Promise<FileValidationResult>
```

- `filePath`: 文件路径
- 返回值: 文件验证结果

**isSafePath**
检查路径是否安全（防止路径遍历攻击）。

```typescript
function isSafePath(filePath: string): boolean
```

- `filePath`: 要检查的路径
- 返回值: 路径是否安全

**ensureOutputDirectory**
确保输出目录存在。

```typescript
async ensureOutputDirectory(outputDir: string): Promise<boolean>
```

- `outputDir`: 输出目录路径
- 返回值: 目录是否成功创建或已存在

**generateOutputPath**
生成输出文件路径。

```typescript
function generateOutputPath(inputPath: string, outputDir?: string): string
```

- `inputPath`: 输入文件路径
- `outputDir`: 输出目录（可选）
- 返回值: 生成的输出文件路径

## 转换器实现

### LibreOfficeConverter
基于LibreOffice的转换器。

#### 方法

**checkAvailability**
检查LibreOffice是否可用。

```typescript
async checkAvailability(): Promise<boolean>
```

**convert**
转换单个文件。

```typescript
async convert(
  inputPath: string,
  outputPath: string,
  options?: ConversionOptions
): Promise<ConversionResult>
```

**convertBatch**
批量转换。

```typescript
async convertBatch(
  inputPaths: string[],
  outputDir: string,
  options?: ConversionOptions
): Promise<ConversionResult[]>
```

**getVersion**
获取LibreOffice版本。

```typescript
async getVersion(): Promise<string | null>
```

### MsOfficeConverter
基于MS Office的转换器（Windows专用）。

#### 方法

**checkAvailability**
检查MS Office是否可用。

```typescript
async checkAvailability(): Promise<boolean>
```

**convert**
转换单个文件。

```typescript
async convert(
  inputPath: string,
  outputPath: string,
  options?: ConversionOptions
): Promise<ConversionResult>
```

**convertBatch**
批量转换。

```typescript
async convertBatch(
  inputPaths: string[],
  outputDir: string,
  options?: ConversionOptions
): Promise<ConversionResult[]>
```

**getVersion**
获取MS Office版本。

```typescript
async getVersion(): Promise<string | null>
```

## 使用示例

### 基本转换
```typescript
import { ConversionManager } from 'ppt-to-pdf-converter';

const manager = new ConversionManager();
const result = await manager.convert('input.pptx', 'output.pdf');

if (result.success) {
  console.log(`转换成功: ${result.outputPath}`);
  console.log(`耗时: ${result.conversionTime}ms`);
} else {
  console.error(`转换失败: ${result.error}`);
}
```

### 批量转换
```typescript
const { results, totalTime } = await manager.convertBatch([
  'file1.pptx',
  'file2.pptx',
  'file3.pptx'
], './output/');

console.log(`总共转换了 ${results.length} 个文件`);
console.log(`总耗时: ${totalTime}ms`);
```

### 使用特定转换器
```typescript
// 强制使用LibreOffice转换器
const result = await manager.convert(
  'input.pptx',
  'output.pdf',
  undefined,
  'libreoffice'
);
```

### 带进度的转换
```typescript
await manager.convertWithProgress(
  'input.pptx',
  'output.pdf',
  (progress) => {
    console.log(`${progress.percentage}% - ${progress.message}`);
  }
);
```