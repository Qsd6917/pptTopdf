// src/interfaces/base-converter.interface.ts
import { ConversionOptions, ConversionResult } from './converter.interface';

export interface BaseConverter {
  /**
   * 检查转换器是否可用
   */
  checkAvailability(): Promise<boolean>;

  /**
   * 转换单个文件
   */
  convert(inputPath: string, outputPath: string, options?: ConversionOptions): Promise<ConversionResult>;

  /**
   * 批量转换文件
   */
  convertBatch(inputPaths: string[], outputDir: string, options?: ConversionOptions): Promise<ConversionResult[]>;
}