// src/utils/system-check.util.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs-extra';
import os from 'os';

const execAsync = promisify(exec);

/**
 * 检查系统上是否安装了LibreOffice
 */
export async function checkLibreOffice(): Promise<boolean> {
  try {
    const { stdout } = await execAsync('soffice --version');
    return stdout.includes('LibreOffice');
  } catch (error) {
    return false;
  }
}

/**
 * 检查系统上是否安装了MS Office (Windows)
 */
export async function checkMsOffice(): Promise<boolean> {
  if (os.platform() !== 'win32') {
    return false;
  }

  try {
    // 尝试使用 PowerShell 检查是否存在 PowerPoint 应用程序
    const { stdout } = await execAsync(
      'powershell -Command "[AppDomain]::CurrentDomain.GetAssemblies() | Where-Object {$_.FullName -like \'*Microsoft.Office.Interop.PowerPoint*\'}"'
    );

    // 更简单的方式是尝试启动PowerPoint应用程序
    await execAsync('powershell -Command "try { $ppt = New-Object -ComObject PowerPoint.Application; $ppt.Quit(); $true } catch { $false }"');
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 检查系统资源（内存和磁盘空间）
 */
export async function checkSystemResources(): Promise<{
  sufficientMemory: boolean;
  sufficientDiskSpace: boolean;
  freeMemory: number;
  freeDiskSpace: number;
}> {
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const memoryUsagePercent = ((totalMemory - freeMemory) / totalMemory) * 100;

  // 获取当前目录所在磁盘的可用空间
  const currentDir = process.cwd();
  let freeDiskSpace = 0;

  try {
    if (os.platform() === 'win32') {
      const { stdout } = await execAsync(`powershell -Command "(Get-PSDrive -Name '${currentDir.charAt(0)}').Free"`);
      freeDiskSpace = parseInt(stdout.trim()) || 0;
    } else {
      const { stdout } = await execAsync(`df -k "${currentDir}" | awk 'NR==2 {print $4}'`);
      freeDiskSpace = parseInt(stdout.trim()) * 1024 || 0; // df输出的是KB，转换为字节
    }
  } catch (error: unknown) {  // 添加类型断言
    console.warn(`无法获取磁盘空间信息: ${(error as Error).message}`);
  }

  return {
    sufficientMemory: memoryUsagePercent < 80, // 内存使用率低于80%
    sufficientDiskSpace: freeDiskSpace > 100 * 1024 * 1024, // 至少100MB可用空间
    freeMemory,
    freeDiskSpace
  };
}

/**
 * 获取系统支持的转换后端列表
 */
export async function getAvailableConverters(): Promise<string[]> {
  const converters: string[] = [];

  // 检查LibreOffice
  if (await checkLibreOffice()) {
    converters.push('libreoffice');
  }

  // 检查MS Office (仅Windows)
  if (await checkMsOffice()) {
    converters.push('ms-office');
  }

  // 可以添加其他转换后端的检查
  // 例如：在线API、特定的原生库等

  return converters;
}

/**
 * 获取推荐的转换器（基于平台和可用性）
 */
export async function getRecommendedConverter(): Promise<string | null> {
  const availableConverters = await getAvailableConverters();

  if (availableConverters.length === 0) {
    return null;
  }

  // 优先使用MS Office（如果在Windows上可用）
  if (availableConverters.includes('ms-office')) {
    return 'ms-office';
  }

  // 否则使用LibreOffice
  if (availableConverters.includes('libreoffice')) {
    return 'libreoffice';
  }

  // 返回第一个可用的转换器
  return availableConverters[0];
}