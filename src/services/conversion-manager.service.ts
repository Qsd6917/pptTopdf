// src/services/conversion-manager.service.ts
import { BaseConverter } from '../interfaces/base-converter.interface';
import { LibreOfficeConverter } from '../converters/libreoffice.converter';
import { MsOfficeConverter } from '../converters/ms-office.converter';
import { ConversionOptions, ConversionResult, ConversionProgress } from '../interfaces/converter.interface';
import { validatePowerPointFile, generateOutputPath, isSafePath } from '../utils/file-validator.util';
import { getRecommendedConverter } from '../utils/system-check.util';

export class ConversionManager {
  private readonly converters: Map<string, BaseConverter>;
  private readonly libreOfficeConverter: LibreOfficeConverter;
  private readonly msOfficeConverter: MsOfficeConverter;

  constructor() {
    this.libreOfficeConverter = new LibreOfficeConverter();
    this.msOfficeConverter = new MsOfficeConverter();

    this.converters = new Map();
    this.converters.set('libreoffice', this.libreOfficeConverter);
    this.converters.set('ms-office', this.msOfficeConverter);
  }

  /**
   * 获取所有可用的转换器
   */
  async getAvailableConverters(): Promise<string[]> {
    const available: string[] = [];

    for (const [name, converter] of this.converters) {
      if (await converter.checkAvailability()) {
        available.push(name);
      }
    }

    return available;
  }

  /**
   * 获取推荐的转换器名称
   */
  async getRecommendedConverter(): Promise<string | null> {
    return await getRecommendedConverter();
  }

  /**
   * 使用指定转换器转换单个文件
   */
  async convertWithSpecificConverter(
    converterName: string,
    inputPath: string,
    outputPath: string,
    options?: ConversionOptions
  ): Promise<ConversionResult> {
    // 验证路径安全性
    if (!isSafePath(inputPath) || !isSafePath(outputPath)) {
      return {
        success: false,
        error: '非法文件路径: 包含路径遍历序列',
        conversionTime: 0
      };
    }

    const converter = this.converters.get(converterName);

    if (!converter) {
      return {
        success: false,
        error: `不支持的转换器: ${converterName}`,
        conversionTime: 0
      };
    }

    if (!(await converter.checkAvailability())) {
      return {
        success: false,
        error: `转换器 ${converterName} 不可用`,
        conversionTime: 0
      };
    }

    // 验证输入文件
    const validation = await validatePowerPointFile(inputPath);
    if (!validation.isValid) {
      return {
        success: false,
        error: `输入文件验证失败: ${validation.error}`,
        conversionTime: 0
      };
    }

    return await converter.convert(inputPath, outputPath, options);
  }

  /**
   * 自动选择最佳转换器进行转换
   */
  async convert(
    inputPath: string,
    outputPath?: string,
    options?: ConversionOptions,
    preferredConverter?: string
  ): Promise<ConversionResult> {
    // 验证输入路径的安全性
    if (!isSafePath(inputPath)) {
      return {
        success: false,
        error: '非法输入文件路径: 包含路径遍历序列',
        conversionTime: 0
      };
    }

    // 确定输出路径
    let finalOutputPath = outputPath;
    if (!finalOutputPath) {
      const pathModule = require('path');
      const parsedPath = pathModule.parse(inputPath);
      finalOutputPath = pathModule.join(parsedPath.dir, `${parsedPath.name}.pdf`);
    }

    // 确保 finalOutputPath 不是 undefined 并且是安全路径
    if (!finalOutputPath) {
      return {
        success: false,
        error: '无法确定输出路径',
        conversionTime: 0
      };
    }

    // 验证输出路径的安全性
    if (!isSafePath(finalOutputPath)) {
      return {
        success: false,
        error: '非法输出文件路径: 包含路径遍历序列',
        conversionTime: 0
      };
    }

    // 获取推荐的转换器或使用指定的转换器
    const converterName = preferredConverter || await this.getRecommendedConverter();

    if (!converterName) {
      return {
        success: false,
        error: '没有可用的转换器',
        conversionTime: 0
      };
    }

    return await this.convertWithSpecificConverter(converterName, inputPath, finalOutputPath, options);
  }

  /**
   * 监视转换进度（模拟）
   */
  async convertWithProgress(
    inputPath: string,
    outputPath: string,
    onProgress: (progress: ConversionProgress) => void,
    options?: ConversionOptions
  ): Promise<ConversionResult> {
    // 验证路径安全性
    if (!isSafePath(inputPath) || !isSafePath(outputPath)) {
      return {
        success: false,
        error: '非法文件路径: 包含路径遍历序列',
        conversionTime: 0
      };
    }

    const pathModule = require('path');
    const fileName = pathModule.basename(inputPath);

    // 发送开始信号
    onProgress({
      percentage: 0,
      message: '开始转换...',
      fileName
    });

    // 验证文件
    onProgress({
      percentage: 10,
      message: '验证文件...',
      fileName
    });

    const validation = await validatePowerPointFile(inputPath);
    if (!validation.isValid) {
      return {
        success: false,
        error: `输入文件验证失败: ${validation.error}`,
        conversionTime: 0
      };
    }

    // 选择转换器
    onProgress({
      percentage: 20,
      message: '选择转换器...',
      fileName
    });

    const converterName = await this.getRecommendedConverter();
    if (!converterName) {
      return {
        success: false,
        error: '没有可用的转换器',
        conversionTime: 0
      };
    }

    // 验证输出路径安全性
    if (!isSafePath(outputPath)) {
      return {
        success: false,
        error: '非法输出文件路径: 包含路径遍历序列',
        conversionTime: 0
      };
    }

    // 执行转换
    onProgress({
      percentage: 30,
      message: `使用 ${converterName} 进行转换...`,
      fileName
    });

    const result = await this.convertWithSpecificConverter(converterName, inputPath, outputPath, options);

    if (result.success) {
      onProgress({
        percentage: 100,
        message: '转换完成!',
        fileName
      });
    } else {
      onProgress({
        percentage: 100,
        message: `转换失败: ${result.error}`,
        fileName
      });
    }

    return result;
  }

  /**
   * 批量转换
   */
  async convertBatch(
    inputPaths: string[],
    outputDir: string,
    options?: ConversionOptions,
    preferredConverter?: string
  ): Promise<{ results: ConversionResult[], totalTime: number }> {
    // 验证输出目录路径的安全性
    if (!isSafePath(outputDir)) {
      return {
        results: inputPaths.map(() => ({
          success: false,
          error: '非法输出目录路径: 包含路径遍历序列',
          conversionTime: 0
        })),
        totalTime: 0
      };
    }

    const startTime = Date.now();

    // 获取推荐的转换器或使用指定的转换器
    const converterName = preferredConverter || await this.getRecommendedConverter();

    if (!converterName) {
      return {
        results: inputPaths.map(() => ({
          success: false,
          error: '没有可用的转换器',
          conversionTime: 0
        })),
        totalTime: Date.now() - startTime
      };
    }

    const converter = this.converters.get(converterName);
    if (!converter || !(await converter.checkAvailability())) {
      return {
        results: inputPaths.map(() => ({
          success: false,
          error: `转换器 ${converterName} 不可用`,
          conversionTime: 0
        })),
        totalTime: Date.now() - startTime
      };
    }

    // 验证输入路径的安全性
    const results = [];
    for (const inputPath of inputPaths) {
      if (!isSafePath(inputPath)) {
        results.push({
          success: false,
          error: `非法输入文件路径: ${inputPath}`,
          conversionTime: 0
        });
      } else {
        const outputPath = generateOutputPath(inputPath, outputDir);
        results.push(await converter.convert(inputPath, outputPath, options));
      }
    }

    return {
      results,
      totalTime: Date.now() - startTime
    };
  }
}