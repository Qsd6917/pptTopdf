// src/converters/libreoffice.converter.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs-extra';
import path from 'path';
import { BaseConverter } from '../interfaces/base-converter.interface';
import { ConversionOptions, ConversionResult } from '../interfaces/converter.interface';
import { generateOutputPath, ensureOutputDirectory } from '../utils/file-validator.util';

const execAsync = promisify(exec);

export class LibreOfficeConverter implements BaseConverter {
  private readonly maxTimeout = 120000; // 2分钟超时

  /**
   * 检查LibreOffice是否可用
   */
  async checkAvailability(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('soffice --version', { timeout: 5000 });
      return stdout.includes('LibreOffice');
    } catch (error) {
      return false;
    }
  }

  /**
   * 转换单个文件
   */
  async convert(
    inputPath: string,
    outputPath: string,
    options?: ConversionOptions
  ): Promise<ConversionResult> {
    const startTime = Date.now();

    try {
      // 确保输出目录存在
      const outputDir = path.dirname(outputPath);
      if (!(await ensureOutputDirectory(outputDir))) {
        return {
          success: false,
          error: `无法创建输出目录: ${outputDir}`,
          conversionTime: Date.now() - startTime
        };
      }

      // 构建LibreOffice命令
      const cmd = `soffice --headless --invisible --nodefault --view --nolockcheck --nologo --convert-to pdf --outdir "${outputDir}" "${inputPath}"`;

      // 执行转换
      const { stdout, stderr } = await execAsync(cmd, {
        timeout: this.maxTimeout,
        maxBuffer: 1024 * 1024 * 10 // 10MB max buffer
      });

      // LibreOffice会生成与原始文件同名的PDF，但可能包含一些额外的字符
      // 因此我们需要查找输出目录中的PDF文件
      const inputFileName = path.parse(inputPath).name;
      const pdfFiles = await fs.readdir(outputDir);

      // 查找匹配的PDF文件
      let convertedPdfPath: string | undefined;
      for (const file of pdfFiles) {
        if (file.startsWith(inputFileName) && file.endsWith('.pdf')) {
          convertedPdfPath = path.join(outputDir, file);
          break;
        }
      }

      if (!convertedPdfPath) {
        return {
          success: false,
          error: '转换完成但未找到输出的PDF文件',
          conversionTime: Date.now() - startTime
        };
      }

      // 如果目标路径与实际生成的路径不同，则重命名
      if (convertedPdfPath !== outputPath) {
        await fs.move(convertedPdfPath, outputPath, { overwrite: true });
      }

      // 验证输出文件是否存在且不为空
      const stats = await fs.stat(outputPath);
      if (stats.size === 0) {
        return {
          success: false,
          error: '转换后的PDF文件为空',
          conversionTime: Date.now() - startTime
        };
      }

      return {
        success: true,
        outputPath,
        conversionTime: Date.now() - startTime
      };
    } catch (error: unknown) {  // 添加类型断言
      return {
        success: false,
        error: `转换失败: ${(error as Error).message}`,
        conversionTime: Date.now() - startTime
      };
    }
  }

  /**
   * 批量转换文件
   */
  async convertBatch(
    inputPaths: string[],
    outputDir: string,
    options?: ConversionOptions
  ): Promise<ConversionResult[]> {
    if (!(await ensureOutputDirectory(outputDir))) {
      const errorResult: ConversionResult = {
        success: false,
        error: `无法创建输出目录: ${outputDir}`,
        conversionTime: 0  // 添加缺失的属性
      };

      return Array(inputPaths.length).fill(errorResult);
    }

    const results: ConversionResult[] = [];

    for (const inputPath of inputPaths) {
      const outputPath = generateOutputPath(inputPath, outputDir);
      const result = await this.convert(inputPath, outputPath, options);
      results.push(result);
    }

    return results;
  }

  /**
   * 获取LibreOffice版本信息
   */
  async getVersion(): Promise<string | null> {
    try {
      const { stdout } = await execAsync('soffice --version', { timeout: 5000 });
      return stdout.trim();
    } catch (error) {
      return null;
    }
  }
}