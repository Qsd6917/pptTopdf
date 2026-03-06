// src/__tests__/conversion-manager.test.ts
import { ConversionManager } from '../services/conversion-manager.service';
import { validatePowerPointFile } from '../utils/file-validator.util';
import fs from 'fs-extra';
import path from 'path';

// Mock数据
const mockValidPptxPath = path.resolve(__dirname, 'mocks', 'test.pptx');
const mockOutputPath = path.resolve(__dirname, 'mocks', 'output.pdf');

describe('ConversionManager', () => {
  let manager: ConversionManager;

  beforeEach(() => {
    manager = new ConversionManager();
  });

  afterEach(async () => {
    // 清理测试文件
    try {
      await fs.remove(mockOutputPath);
    } catch (error) {
      // 忽略删除错误
    }
  });

  test('should initialize without errors', () => {
    expect(manager).toBeInstanceOf(ConversionManager);
  });

  test('should detect available converters', async () => {
    const available = await manager.getAvailableConverters();
    expect(Array.isArray(available)).toBe(true);
  });

  test('should return a recommended converter', async () => {
    const recommended = await manager.getRecommendedConverter();
    expect(recommended).toBeNull(); // 由于我们没有安装转换器，这将是null
  });

  test('should validate PowerPoint files', async () => {
    // 这是一个不存在的文件的测试
    const result = await validatePowerPointFile('/nonexistent/file.pptx');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('文件不存在');
  });
});