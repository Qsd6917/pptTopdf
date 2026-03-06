// src/converters/ms-office.converter.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import { BaseConverter } from '../interfaces/base-converter.interface';
import { ConversionOptions, ConversionResult } from '../interfaces/converter.interface';
import { generateOutputPath, ensureOutputDirectory, isSafePath } from '../utils/file-validator.util';

const execAsync = promisify(exec);

export class MsOfficeConverter implements BaseConverter {
  private readonly maxTimeout = 120000; // 2分钟超时

  /**
   * 检查MS Office是否可用（仅在Windows上）
   */
  async checkAvailability(): Promise<boolean> {
    if (os.platform() !== 'win32') {
      return false;
    }

    try {
      // 尝试检查PowerPoint是否可用
      const { stdout } = await execAsync(
        'powershell -Command "Get-Command powershell | Out-Null; Add-Type -AssemblyName Microsoft.Office.Interop.PowerPoint; exit 0"',
        { timeout: 10000 }
      );

      // 更直接的检查方式
      const registryCheck = await execAsync(
        'reg query "HKEY_CLASSES_ROOT\\PowerPoint.Application" /ve',
        { timeout: 5000 }
      );

      return registryCheck.stdout !== '' || registryCheck.stderr === '';
    } catch (error) {
      // 尝试另一种检查方式
      try {
        await execAsync('powershell -Command "try { $null = New-Object -ComObject PowerPoint.Application } catch { exit 1 }"', { timeout: 10000 });
        return true;
      } catch (innerError) {
        return false;
      }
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
    if (os.platform() !== 'win32') {
      return {
        success: false,
        error: 'MS Office转换器只能在Windows上使用',
        conversionTime: 0
      };
    }

    const startTime = Date.now();

    // 验证输入和输出路径的安全性
    if (!isSafePath(inputPath) || !isSafePath(outputPath)) {
      return {
        success: false,
        error: '非法文件路径: 包含路径遍历序列',
        conversionTime: Date.now() - startTime
      };
    }

    try {
      // 确保输出目录存在
      const outputDir = path.dirname(outputPath);
      if (!isSafePath(outputDir) || !(await ensureOutputDirectory(outputDir))) {
        return {
          success: false,
          error: `无法创建输出目录: ${outputDir}`,
          conversionTime: Date.now() - startTime
        };
      }

      // 验证输入文件路径安全
      if (!isSafePath(inputPath)) {
        return {
          success: false,
          error: '非法输入文件路径: 包含路径遍历序列',
          conversionTime: Date.now() - startTime
        };
      }

      // 验证输出文件路径安全
      if (!isSafePath(outputPath)) {
        return {
          success: false,
          error: '非法输出文件路径: 包含路径遍历序列',
          conversionTime: Date.now() - startTime
        };
      }

      // 创建PowerShell脚本来执行转换，安全地处理路径
      const sanitizedInputPath = inputPath.replace(/"/g, '`"').replace(/\$/g, '`$');
      const sanitizedOutputPath = outputPath.replace(/"/g, '`"').replace(/\$/g, '`$');

      const scriptContent = `
        $inputPath = "${sanitizedInputPath.replace(/\\/g, '\\\\')}"
        $outputPath = "${sanitizedOutputPath.replace(/\\/g, '\\\\')}"

        # 检查输入文件是否存在
        if (-not (Test-Path $inputPath)) {
          Write-Error "输入文件不存在: $inputPath"
          exit 1
        }

        # 创建PowerPoint应用程序对象
        $pptApp = New-Object -ComObject PowerPoint.Application
        $pptApp.Visible = $false

        try {
          # 打开演示文稿
          $presentation = $pptApp.Presentations.Open($inputPath, $false, $false, $false)

          # 导出为PDF (固定格式类型为PDF，PDF标准为ISO 19005-1)
          $presentation.Export($outputPath, "PDF", "", "")

          # 关闭演示文稿
          $presentation.Close()
        }
        finally {
          # 退出PowerPoint应用程序
          $pptApp.Quit()
          # 释放COM对象
          [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pptApp) | Out-Null
          [System.GC]::Collect()
          [System.GC]::WaitForPendingFinalizers()
        }
      `;

      // 将脚本保存到临时文件
      const tempScriptPath = path.join(os.tmpdir(), `ppt2pdf_${Date.now()}.ps1`);

      // 再次验证临时文件路径的安全性
      if (!isSafePath(tempScriptPath)) {
        return {
          success: false,
          error: '无法创建安全的临时脚本文件',
          conversionTime: Date.now() - startTime
        };
      }

      await fs.writeFile(tempScriptPath, scriptContent);

      try {
        // 执行PowerShell脚本
        const { stdout, stderr } = await execAsync(
          `powershell -ExecutionPolicy Bypass -File "${tempScriptPath}"`,
          {
            timeout: this.maxTimeout
          }
        );

        // 删除临时脚本文件
        await fs.remove(tempScriptPath);

        // 检查输出文件是否存在且不为空
        if (!(await fs.pathExists(outputPath))) {
          return {
            success: false,
            error: '转换完成后未找到输出文件',
            conversionTime: Date.now() - startTime
          };
        }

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
      } catch (execError: unknown) {  // 添加类型断言
        // 确保即使发生错误也删除临时脚本文件
        try {
          await fs.remove(tempScriptPath);
        } catch (cleanupError: unknown) {  // 添加类型断言
          console.warn(`清理临时脚本失败: ${(cleanupError as Error).message}`);
        }

        return {
          success: false,
          error: `转换执行失败: ${(execError as Error).message}`,
          conversionTime: Date.now() - startTime
        };
      }
    } catch (error: unknown) {  // 添加类型断言
      return {
        success: false,
        error: `转换过程中发生错误: ${(error as Error).message}`,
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
    if (os.platform() !== 'win32') {
      const errorResult: ConversionResult = {
        success: false,
        error: 'MS Office转换器只能在Windows上使用',
        conversionTime: 0  // 添加缺失的属性
      };

      return Array(inputPaths.length).fill(errorResult);
    }

    // 验证输出目录路径的安全性
    if (!isSafePath(outputDir)) {
      const errorResult: ConversionResult = {
        success: false,
        error: `非法输出目录路径: ${outputDir}`,
        conversionTime: 0  // 添加缺失的属性
      };

      return Array(inputPaths.length).fill(errorResult);
    }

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
      // 验证每个输入路径的安全性
      if (!isSafePath(inputPath)) {
        results.push({
          success: false,
          error: `非法输入文件路径: ${inputPath}`,
          conversionTime: 0
        });
        continue;
      }

      const outputPath = generateOutputPath(inputPath, outputDir);
      const result = await this.convert(inputPath, outputPath, options);
      results.push(result);
    }

    return results;
  }

  /**
   * 获取MS Office版本信息
   */
  async getVersion(): Promise<string | null> {
    if (os.platform() !== 'win32') {
      return null;
    }

    try {
      const { stdout } = await execAsync(
        'powershell -Command "(Get-ItemProperty \\"HKLM:\\SOFTWARE\\Microsoft\\Office\\ClickToRun\\Configuration\\\\" -ErrorAction SilentlyContinue).VersionToReport -or (Get-ItemProperty \\"HKLM:\\SOFTWARE\\Microsoft\\Office\\*\\Common\\InstallRoot\\" -ErrorAction SilentlyContinue).DigitalProductId.Length -ne 0"',
        { timeout: 10000 }
      );

      return stdout.trim() || 'Unknown';
    } catch (error) {
      return null;
    }
  }
}