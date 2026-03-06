// scripts/check-dependencies.js
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');

console.log('🔍 检查系统依赖...');

// 检查Node.js版本
const nodeVersion = process.version;
const nodeMajor = parseInt(nodeVersion.split('.')[0].substring(1));
if (nodeMajor < 14) {
  console.error(`❌ Node.js版本过低: ${nodeVersion} (需要14或更高版本)`);
  process.exit(1);
} else {
  console.log(`✅ Node.js版本: ${nodeVersion}`);
}

// 检查npm
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
  console.log(`✅ npm版本: ${npmVersion}`);
} catch (error) {
  console.error('❌ npm未安装或不可用');
  process.exit(1);
}

// 检查LibreOffice
let hasLibreOffice = false;
try {
  const libreOfficeVersion = execSync('soffice --version', { encoding: 'utf8' });
  if (libreOfficeVersion.includes('LibreOffice')) {
    console.log(`✅ LibreOffice: ${libreOfficeVersion.trim()}`);
    hasLibreOffice = true;
  }
} catch (error) {
  console.log('⚠️  LibreOffice未安装 (可选，用于跨平台转换)');
}

// 检查MS Office (仅Windows)
let hasMsOffice = false;
if (os.platform() === 'win32') {
  try {
    execSync('powershell -Command "Get-Process winword, powerpnt -ErrorAction SilentlyContinue"', { encoding: 'utf8' });
    console.log('✅ MS Office: 已安装 (PowerPoint可用)');
    hasMsOffice = true;
  } catch (error) {
    console.log('⚠️  MS Office未安装或PowerPoint不可用 (可选，仅Windows)');
  }
} else {
  console.log('ℹ️  MS Office检查: 仅在Windows上可用');
}

if (!hasLibreOffice && !hasMsOffice && os.platform() !== 'win32') {
  console.log('\n⚠️  警告: 没有找到任何转换器');
  console.log('   - 安装LibreOffice以获得跨平台支持');
  console.log('   - 或者在Windows上安装MS Office以获得最佳质量');
}

console.log('\n✅ 依赖检查完成');