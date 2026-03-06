// src/utils/file-validator.util.ts
import fs from 'fs-extra';
import path from 'path';
import { FileValidationResult } from '../interfaces/converter.interface';

/**
 * 验证文件路径是否安全，防止路径遍历攻击
 * @param filePath - 待验证的文件路径
 * @returns 是否为安全路径
 */
export function isSafePath(filePath: string): boolean {
  try {
    // 规范化路径，防止 ../ 等路径遍历
    const normalizedPath = path.normalize(filePath);

    // 获取绝对路径
    const absolutePath = path.resolve(normalizedPath);

    // 获取当前工作目录的绝对路径
    const currentDir = path.resolve(process.cwd());

    // 确保文件路径在当前工作目录范围内
    return absolutePath.startsWith(currentDir);
  } catch (error) {
    return false;
  }
}

/**
 * 验证输入文件是否为有效的PowerPoint文件
 * @param filePath - 输入文件路径
 * @returns 验证结果
 */
export async function validatePowerPointFile(filePath: string): Promise<FileValidationResult> {
  try {
    // 首先检查路径安全性
    if (!isSafePath(filePath)) {
      return {
        isValid: false,
        error: '非法路径: 包含路径遍历序列'
      };
    }

    // 检查文件是否存在
    if (!(await fs.pathExists(filePath))) {
      return {
        isValid: false,
        error: '文件不存在'
      };
    }

    // 获取文件统计信息
    const stats = await fs.stat(filePath);

    // 检查是否为文件（而不是目录）
    if (!stats.isFile()) {
      return {
        isValid: false,
        error: '指定路径不是一个文件'
      };
    }

    // 检查文件大小（限制在100MB以内）
    if (stats.size > 100 * 1024 * 1024) {
      return {
        isValid: false,
        fileSize: stats.size,
        error: '文件过大（超过100MB）'
      };
    }

    // 检查文件扩展名
    const ext = path.extname(filePath).toLowerCase();
    if (ext !== '.ppt' && ext !== '.pptx') {
      return {
        isValid: false,
        fileType: ext,
        error: '不支持的文件格式，请提供PPT或PPTX文件'
      };
    }

    // 尝试读取文件头部字节以进一步验证
    const buffer = await fs.readFile(filePath, { encoding: null });

    if (ext === '.ppt') {
      // PPT文件的特征（通常以特定字节开头）
      // 这里简化检查，实际可以更严格
      if (buffer.length < 4) {
        return {
          isValid: false,
          error: 'PPT文件损坏或无效'
        };
      }
    } else if (ext === '.pptx') {
      // PPTX是ZIP格式的文件，应该以PK开头
      if (buffer.length < 2 || buffer[0] !== 0x50 || buffer[1] !== 0x4B) {
        return {
          isValid: false,
          error: 'PPTX文件损坏或无效'
        };
      }
    }

    return {
      isValid: true,
      fileSize: stats.size,
      fileType: ext
    };
  } catch (error: unknown) {  // 添加类型断言
    return {
      isValid: false,
      error: `验证文件时出错: ${(error as Error).message}`
    };
  }
}

/**
 * 确保输出目录存在
 * @param outputDir - 输出目录路径
 * @returns 如果目录不存在则创建，如果不能创建则返回false
 */
export async function ensureOutputDirectory(outputDir: string): Promise<boolean> {
  try {
    // 验证输出目录路径的安全性
    if (!isSafePath(outputDir)) {
      console.error('非法输出目录路径');
      return false;
    }

    await fs.ensureDir(outputDir);
    return true;
  } catch (error: unknown) {  // 添加类型断言
    console.error(`创建输出目录失败: ${(error as Error).message}`);
    return false;
  }
}

/**
 * 生成输出文件路径
 * @param inputPath - 输入文件路径
 * @param outputDir - 输出目录
 * @returns 生成的输出文件路径
 */
export function generateOutputPath(inputPath: string, outputDir?: string): string {
  const parsedPath = path.parse(inputPath);
  const fileName = parsedPath.name;

  let outputDirectory = outputDir;
  if (!outputDirectory) {
    outputDirectory = parsedPath.dir;
  } else if (!isSafePath(outputDirectory)) {
    throw new Error('非法输出目录路径');
  }

  return path.join(outputDirectory, `${fileName}.pdf`);
}