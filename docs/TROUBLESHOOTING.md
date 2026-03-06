# PowerPoint转PDF转换工具 - 故障排除指南

## 常见问题

### 1. 转换器不可用

#### 问题描述
```
系统信息:
可用的转换器:
推荐的转换器: null
```

#### 解决方案
- **检查LibreOffice安装**：
  - Windows: 从 https://www.libreoffice.org/download/download/ 下载安装
  - macOS: `brew install --cask libreoffice`
  - Linux: `sudo apt install libreoffice` (Ubuntu/Debian)

- **检查MS Office安装** (仅Windows)：
  - 确保安装了完整的Microsoft Office套件，包括PowerPoint
  - 运行 `winword` 和 `powerpnt` 命令检查PowerPoint是否正常工作

- **验证安装**：
```bash
# 检查LibreOffice
soffice --version

# 检查MS Office (Windows)
powershell -Command "Get-Process winword, powerpnt -ErrorAction SilentlyContinue"
```

### 2. 路径相关错误

#### 问题描述
- `非法路径: 包含路径遍历序列`
- `无法创建输出目录`
- 文件路径包含特殊字符导致转换失败

#### 解决方案
- 避免在文件路径中使用相对路径如 `../`
- 确保文件路径不包含特殊字符
- 确保目标目录具有适当的读写权限
- 使用绝对路径时确保在当前工作目录范围内

### 3. 权限错误

#### 问题描述
- `无法创建输出目录`
- `权限被拒绝`
- `EACCES` 错误

#### 解决方案
- 检查目标目录的写权限
- 确保有足够的权限访问输入文件
- 避免将输出文件放在系统受保护的目录中
- 如果需要，以适当的权限运行程序

### 4. 文件格式错误

#### 问题描述
- `不支持的文件格式`
- `PPTX文件损坏或无效`
- `文件过大（超过100MB）`

#### 解决方案
- 确保文件确实是PPT或PPTX格式
- 检查文件完整性，尝试在PowerPoint中打开
- 对于大文件，考虑分割为较小的演示文稿
- 确保文件不是加密的或受保护的

## 转换器特定问题

### LibreOffice转换器问题

#### 1. 命令行工具不可用
```bash
soffice : 无法识别的内部或外部命令
```

**解决方案**：
- 确保LibreOffice安装在系统PATH中
- 重启终端使环境变量生效
- 检查安装路径是否包含空格或特殊字符

#### 2. 图形界面弹出
有时LibreOffice会在转换过程中弹出界面

**解决方案**：
- 确保使用 `--headless` 参数（已在代码中处理）
- 检查是否有其他LibreOffice实例正在运行

#### 3. 转换质量问题
某些复杂的PowerPoint效果可能无法正确转换

**解决方案**：
- 尝试使用MS Office转换器（如果在Windows上可用）
- 简化PowerPoint文件中的复杂效果
- 更新LibreOffice到最新版本

### MS Office转换器问题

#### 1. 仅Windows支持
```bash
MS Office转换器只能在Windows上使用
```

**解决方案**：
- 在非Windows系统上使用LibreOffice转换器
- 或者在Windows虚拟机中运行转换

#### 2. COM组件错误
```bash
无法创建COM对象
```

**解决方案**：
- 确保PowerPoint已正确安装
- 运行 `sfc /scannow` 检查系统文件完整性
- 重新安装Microsoft Office
- 确保PowerPoint可以正常启动

## 性能相关问题

### 1. 转换速度慢
**可能原因**：
- 文件太大或包含复杂元素
- 系统资源不足
- 转换器响应缓慢

**解决方案**：
- 优化PowerPoint文件（减少图片分辨率、简化动画）
- 关闭不必要的程序释放系统资源
- 使用更快的存储设备（如SSD）
- 考虑分批处理大文件

### 2. 内存使用过高
**解决方案**：
- 监控系统内存使用
- 对于超大文件，考虑分割处理
- 在转换后及时清理临时文件

### 3. 超时错误
```bash
转换失败: Timeout exceeded
```

**解决方案**：
- 增加超时时间（目前为2分钟）
- 优化待转换的文件
- 确保系统性能充足

## 调试技巧

### 1. 详细输出
使用 `-v` 或 `--verbose` 参数获取更多调试信息：

```bash
node dist/index.js convert input.pptx -v
```

### 2. 系统信息检查
检查系统环境和可用转换器：

```bash
node dist/index.js info
```

### 3. 依赖检查
手动检查依赖是否正常：

```bash
# 检查Node.js
node --version

# 检查LibreOffice
soffice --version

# 检查系统资源
node -e "console.log('Free Memory:', require('os').freemem());"
```

### 4. 日志记录
查看系统日志以获取更多信息：
- Windows: 事件查看器
- macOS/Linux: `journalctl` 或系统日志

## 安全相关问题

### 1. 文件访问限制
如果遇到文件访问被阻止：

**解决方案**：
- 检查防病毒软件设置
- 确保转换器进程具有适当的权限
- 将文件移动到用户目录下再进行转换

### 2. 临时文件清理
确保临时文件被正确清理：

**解决方案**：
- 检查临时目录空间
- 手动清理旧的临时文件
- 确保转换过程正常结束

## 测试转换功能

### 1. 创建测试文件
```bash
# 创建简单的PPTX文件用于测试（如果PowerPoint可用）
# 或使用已知的良好PPTX文件
```

### 2. 执行测试转换
```bash
node dist/index.js convert test.pptx -o test.pdf -v
```

### 3. 检查结果
- 验证PDF文件是否成功生成
- 检查PDF内容是否正确
- 确认没有错误或警告

## 系统要求验证

### 1. 基本要求
- Node.js 14或更高版本
- 足够的磁盘空间（至少转换文件大小的两倍）
- 足够的RAM（建议至少4GB）

### 2. 转换器特定要求
- **LibreOffice**: 至少1GB可用内存，2GB可用磁盘空间
- **MS Office**: Windows系统，完整Office安装

## 故障排除清单

在寻求帮助之前，请检查以下项目：

- [ ] Node.js版本是否符合要求
- [ ] 转换器软件是否正确安装
- [ ] 输入文件是否有效且可访问
- [ ] 输出目录是否可写
- [ ] 文件路径是否安全（不含特殊字符）
- [ ] 系统资源是否充足
- [ ] 是否有足够的磁盘空间
- [ ] 防病毒软件是否阻止操作
- [ ] 临时目录是否可访问

## 寻求帮助

如果以上解决方案都无法解决问题：

1. 运行详细诊断：
```bash
node dist/index.js info
```

2. 检查系统环境：
```bash
node -e "console.log('Platform:', process.platform); console.log('Node Version:', process.version);"
```

3. 收集错误信息并提供详细的操作系统、软件版本和错误日志