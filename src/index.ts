// src/index.ts
import { ConversionManager } from './services/conversion-manager.service';
import { validatePowerPointFile } from './utils/file-validator.util';
import { getAvailableConverters, getRecommendedConverter } from './utils/system-check.util';

export {
  ConversionManager,
  validatePowerPointFile,
  getAvailableConverters,
  getRecommendedConverter
};

export * from './interfaces/converter.interface';
export * from './interfaces/base-converter.interface';

// 如果直接运行此文件，则启动CLI
if (require.main === module) {
  import('./cli').then(cli => cli.runCli()).catch(console.error);
}