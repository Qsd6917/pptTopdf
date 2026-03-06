# PowerPoint转PDF转换工具 - 项目开发文档

## 项目架构

### 核心组件
```mermaid
graph TB
    A[CLI接口] --> B[转换管理器]
    B --> C[LibreOffice转换器]
    B --> D[MS Office转换器]
    E[文件验证工具] --> B
    F[系统检查工具] --> B
    G[安全验证] --> B

    subgraph "安全层"
        E
        F
        G
    end

    subgraph "转换层"
        B
        C
        D
    end
```

### 文件结构
```
src/
├── cli/                    # 命令行接口
│   └── index.ts           # CLI主入口
├── converters/            # 转换器实现
│   ├── libreoffice.converter.ts    # LibreOffice后端
│   └── ms-office.converter.ts      # MS Office后端
├── interfaces/            # 类型定义
│   ├── base-converter.interface.ts # 转换器基接口
│   └── converter.interface.ts      # 转换相关接口
├── services/              # 核心服务
│   └── conversion-manager.service.ts # 转换管理器
├── utils/                 # 工具函数
│   ├── file-validator.util.ts       # 文件验证工具
│   └── system-check.util.ts         # 系统检查工具
└── index.ts               # 主入口文件
```

## 模块详解

### 1. 转换管理器 (ConversionManager)

转换管理器是整个系统的协调中心，负责：

- 选择合适的转换器
- 协调转换流程
- 处理错误和异常
- 提供统一的API

#### 核心功能
- `convert()` - 转换单个文件
- `convertBatch()` - 批量转换
- `getAvailableConverters()` - 获取可用转换器
- `getRecommendedConverter()` - 获取推荐转换器

### 2. 转换器实现

#### LibreOffice转换器
- **平台支持**: 跨平台 (Windows, macOS, Linux)
- **依赖**: LibreOffice (soffice)
- **特点**:
  - 跨平台兼容性好
  - 免费开源
  - 功能完整

#### MS Office转换器
- **平台支持**: Windows专用
- **依赖**: Microsoft Office (PowerPoint)
- **特点**:
  - 转换质量最高
  - 完美兼容PowerPoint功能
  - 需要商业许可证

### 3. 安全验证层

#### 路径安全验证
```typescript
export function isSafePath(filePath: string): boolean {
  // 规范化路径，防止路径遍历攻击
  const normalizedPath = path.normalize(filePath);
  const absolutePath = path.resolve(normalizedPath);
  const currentDir = path.resolve(process.cwd());
  return absolutePath.startsWith(currentDir);
}
```

#### 文件验证
- 路径遍历检查
- 文件类型验证
- 文件大小限制 (100MB)
- 文件完整性检查

## 扩展开发

### 添加新的转换器

要添加新的转换器，需要实现 `BaseConverter` 接口：

```typescript
export interface BaseConverter {
  checkAvailability(): Promise<boolean>;
  convert(inputPath: string, outputPath: string, options?: ConversionOptions): Promise<ConversionResult>;
  convertBatch(inputPaths: string[], outputDir: string, options?: ConversionOptions): Promise<ConversionResult[]>;
}
```

#### 实现示例
```typescript
import { BaseConverter } from '../interfaces/base-converter.interface';
import { ConversionOptions, ConversionResult } from '../interfaces/converter.interface';

export class NewConverter implements BaseConverter {
  async checkAvailability(): Promise<boolean> {
    // 检查依赖是否可用
  }

  async convert(
    inputPath: string,
    outputPath: string,
    options?: ConversionOptions
  ): Promise<ConversionResult> {
    // 实现转换逻辑
  }

  async convertBatch(
    inputPaths: string[],
    outputDir: string,
    options?: ConversionOptions
  ): Promise<ConversionResult[]> {
    // 实现批量转换逻辑
  }
}
```

然后将其注册到转换管理器中。

### 添加新的验证规则

可以在 `file-validator.util.ts` 中添加新的验证函数：

```typescript
export async function validateCustomRule(filePath: string): Promise<boolean> {
  // 实现自定义验证逻辑
}
```

## 构建和部署

### 构建配置

`tsconfig.json` 配置了编译选项：

- 输出目录: `dist/`
- 模块系统: CommonJS
- 目标版本: ES2020
- 类型检查: 严格模式

### 发布流程

1. 更新版本号
2. 运行测试
3. 编译代码
4. 创建发布包

## 测试策略

### 单元测试
- 转换器功能测试
- 验证函数测试
- 错误处理测试

### 集成测试
- 端到端转换流程
- 不同文件类型的兼容性
- 边界条件处理

### 安全测试
- 路径遍历攻击测试
- 命令注入测试
- 权限提升测试

## 性能优化

### 资源管理
- 临时文件及时清理
- 进程资源有效管理
- 内存使用监控

### 并发处理
- 批量转换并发控制
- 进程池管理
- 超时处理机制

## 维护指南

### 日志记录
- 转换过程记录
- 错误信息详细记录
- 性能指标收集

### 监控指标
- 转换成功率
- 平均转换时间
- 系统资源使用

### 故障恢复
- 错误重试机制
- 状态恢复功能
- 数据完整性检查