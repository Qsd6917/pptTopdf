// src/interfaces/converter.interface.ts
export interface ConversionOptions {
  format?: 'pdf';
  quality?: 'low' | 'medium' | 'high';
  outputDir?: string;
  width?: number;
  height?: number;
  password?: string;
  includeAnnotations?: boolean;
}

export interface ConversionResult {
  success: boolean;
  outputPath?: string;
  error?: string;
  conversionTime: number;
}

export interface FileValidationResult {
  isValid: boolean;
  fileSize?: number;
  fileType?: string;
  error?: string;
}

export interface ConversionProgress {
  percentage: number;
  message: string;
  fileName: string;
}