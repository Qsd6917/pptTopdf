# PowerPoint转PDF转换工具 - 贡献指南

## 开发环境设置

### 系统要求
- Node.js 14.x 或更高版本
- npm 或 yarn 包管理器
- Git 版本控制系统
- 代码编辑器 (推荐 VS Code)

### 项目初始化
```bash
# 克隆项目
git clone <repository-url>
cd ppt-to-pdf-converter

# 安装依赖
npm install

# 构建项目
npm run build
```

### 开发工具链
- **TypeScript**: 静态类型检查
- **ESLint**: 代码风格和错误检查
- **Prettier**: 代码格式化
- **Jest**: 测试框架

## 代码规范

### TypeScript 编码规范
- 使用严格模式: `"strict": true` in tsconfig.json
- 使用一致的命名约定:
  - 类名: PascalCase
  - 函数和变量: camelCase
  - 常量: UPPER_SNAKE_CASE
- 所有函数应有明确的返回类型
- 使用接口而非类型别名定义对象结构
- 避免使用 any 类型

### 文件组织
```
src/
├── cli/                    # 命令行接口
├── converters/            # 转换器实现
├── interfaces/            # 类型定义
├── services/              # 核心服务
├── utils/                 # 工具函数
└── __tests__/             # 测试文件
```

### 代码质量
- 所有函数行数不超过50行
- 文件大小控制在800行以内
- 避免嵌套深度超过4层
- 确保所有公共API有JSDoc注释

## 贡献流程

### 1. Fork 仓库
- 在GitHub上fork项目仓库
- 克隆你fork的仓库

### 2. 创建分支
```bash
# 为功能创建分支
git checkout -b feature/your-feature-name

# 为修复创建分支
git checkout -b fix/issue-description
```

### 3. 开发
- 在新分支上进行开发
- 遵循编码规范
- 编写测试用例
- 确保所有测试通过

### 4. 测试
```bash
# 运行测试
npm test

# 运行构建
npm run build

# 运行代码检查
npm run lint
```

### 5. 提交
- 使用约定的提交信息格式
- 确保提交信息描述清晰

```bash
# 提交格式
git add .
git commit -m "feat: 添加新功能描述"
# 或
git commit -m "fix: 修复特定问题"
```

### 6. 推送和PR
```bash
git push origin feature/your-feature-name
```
在GitHub上创建Pull Request

## 功能开发

### 添加新的转换器
要添加新的转换后端，需要:

1. 实现 `BaseConverter` 接口
2. 添加必要的依赖检查
3. 编写相应的测试
4. 在转换管理器中注册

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

### 扩展命令行选项
修改 `src/cli/index.ts` 文件以添加新的命令行选项：

```typescript
.option('new-option', {
  alias: 'n',
  type: 'string',
  describe: '描述新选项',
  default: 'default-value'
})
```

## 测试策略

### 单元测试
- 每个函数都应该有对应的单元测试
- 使用 Jest 框架
- 测试覆盖率应达到80%以上

### 集成测试
- 测试整个转换流程
- 验证不同类型输入文件的处理
- 测试错误处理路径

### 安全测试
- 路径遍历攻击测试
- 命令注入测试
- 文件类型验证测试

## 文档更新

### API文档
当添加新功能或修改现有功能时，更新:
- `docs/API_REFERENCE.md`
- 相关的JSDoc注释

### 用户文档
更新用户指南:
- `docs/USAGE_GUIDE.md`
- `docs/QUICK_START.md`
- 示例和说明

### 贡献文档
更新开发文档:
- `docs/DEVELOPMENT.md`
- `docs/CHANGELOG.md`

## 代码审查标准

### 安全性检查
- [ ] 没有路径遍历漏洞
- [ ] 没有命令注入风险
- [ ] 所有输入经过验证
- [ ] 临时文件安全处理

### 功能检查
- [ ] 代码按预期工作
- [ ] 错误处理完善
- [ ] 性能满足要求
- [ ] 兼容性考虑周全

### 代码质量
- [ ] 遵循编码规范
- [ ] 注释清晰完整
- [ ] 测试覆盖充分
- [ ] 没有多余代码

## 提交信息规范

使用约定的提交类型:

- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式化
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 其他变更

示例:
```
feat: 添加MS Office转换器支持

- 实现MsOfficeConverter类
- 添加Windows平台兼容性检查
- 集成PowerPoint COM接口
```

## 报告问题

### Bug报告
包括以下信息:
- 操作系统和版本
- Node.js版本
- 复现步骤
- 预期行为
- 实际行为
- 相关错误信息

### 功能请求
描述:
- 功能需求
- 使用场景
- 预期收益

## 社区参与

### 讨论
- 在Issues中讨论问题
- 参与功能设计讨论
- 提供反馈和建议

### 支持他人
- 帮助回答问题
- 审查他人的代码
- 提供改进建议