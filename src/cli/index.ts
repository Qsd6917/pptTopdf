// src/cli/index.ts
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { ConversionManager } from '../services/conversion-manager.service';
import { validatePowerPointFile, generateOutputPath } from '../utils/file-validator.util';
import { getAvailableConverters } from '../utils/system-check.util';

export async function runCli() {
  const argv = await yargs(hideBin(process.argv))
    .scriptName('ppt2pdf')
    .usage('$0 <cmd> [args]')
    .command(
      'convert <input>',
      '将PowerPoint文件转换为PDF',
      (y) => {
        return y
          .positional('input', {
            describe: '输入的PPT或PPTX文件路径',
            type: 'string',
            demandOption: true
          })
          .option('output', {
            alias: 'o',
            type: 'string',
            describe: '输出PDF文件路径'
          })
          .option('converter', {
            alias: 'c',
            type: 'string',
            describe: '指定使用的转换器 (libreoffice, ms-office)',
            choices: ['libreoffice', 'ms-office']
          })
          .option('quality', {
            alias: 'q',
            type: 'string',
            describe: '输出质量',
            choices: ['low', 'medium', 'high'],
            default: 'medium'
          })
          .option('verbose', {
            alias: 'v',
            type: 'boolean',
            describe: '启用详细输出',
            default: false
          });
      },
      async (args) => {
        const manager = new ConversionManager();

        // 显示可用的转换器
        if (args.verbose) {
          const availableConverters = await getAvailableConverters();
          console.log(`可用的转换器: ${availableConverters.join(', ') || '无'}`);
        }

        const inputPath = args.input as string;
        let outputPath = args.output as string | undefined;

        // 如果没有指定输出路径，则生成默认路径
        if (!outputPath) {
          outputPath = generateOutputPath(inputPath);
        }

        if (args.verbose) {
          console.log(`正在转换: ${inputPath}`);
          console.log(`输出路径: ${outputPath}`);
          if (args.converter) {
            console.log(`指定转换器: ${args.converter}`);
          }
        }

        // 验证输入文件
        const validation = await validatePowerPointFile(inputPath);
        if (!validation.isValid) {
          console.error(`错误: ${validation.error}`);
          process.exit(1);
        }

        // 执行转换
        const result = await manager.convert(inputPath, outputPath, {
          quality: args.quality as 'low' | 'medium' | 'high' || 'medium'
        }, args.converter as string);

        if (result.success) {
          console.log(`✅ 转换成功: ${result.outputPath}`);
          console.log(`⏱️  转换时间: ${result.conversionTime}ms`);
        } else {
          console.error(`❌ 转换失败: ${result.error}`);
          process.exit(1);
        }
      }
    )
    .command(
      'batch <inputs...>',
      '批量转换PowerPoint文件',
      (y) => {
        return y
          .positional('inputs', {
            describe: '输入的PPT或PPTX文件路径列表',
            type: 'string',
            demandOption: true
          })
          .option('output-dir', {
            alias: 'd',
            type: 'string',
            describe: '输出PDF文件的目录',
            demandOption: true
          })
          .option('converter', {
            alias: 'c',
            type: 'string',
            describe: '指定使用的转换器 (libreoffice, ms-office)',
            choices: ['libreoffice', 'ms-office']
          })
          .option('verbose', {
            alias: 'v',
            type: 'boolean',
            describe: '启用详细输出',
            default: false
          });
      },
      async (args) => {
        const manager = new ConversionManager();
        const inputPaths = (args.inputs as unknown as string[]) || [];  // 修复：明确转换为string[]

        if (args.verbose) {
          console.log(`批量转换 ${inputPaths.length} 个文件`);
          console.log(`输出目录: ${args.outputDir}`);
        }

        // 验证所有输入文件
        for (const inputPath of inputPaths) {
          const validation = await validatePowerPointFile(inputPath);
          if (!validation.isValid) {
            console.error(`错误: ${inputPath} - ${validation.error}`);
            process.exit(1);
          }
        }

        // 执行批量转换
        const { results, totalTime } = await manager.convertBatch(
          inputPaths,
          args.outputDir as string,
          {},
          args.converter as string
        );

        // 输出结果
        let successCount = 0;
        for (let i = 0; i < results.length; i++) {
          const result = results[i];
          const inputFile = inputPaths[i];

          if (result.success) {
            console.log(`✅ ${inputFile} -> ${result.outputPath}`);
            successCount++;
          } else {
            console.error(`❌ ${inputFile} - ${result.error}`);
          }
        }

        console.log(`\n总计: ${results.length} 个文件, 成功: ${successCount}, 失败: ${results.length - successCount}`);
        console.log(`⏱️  总转换时间: ${totalTime}ms`);
      }
    )
    .command(
      'info',
      '显示系统信息和可用转换器',
      () => {},
      async () => {
        const availableConverters = await getAvailableConverters();
        console.log('系统信息:');
        console.log(`可用的转换器: ${availableConverters.join(', ') || '无'}`);

        const manager = new ConversionManager();
        const recommended = await manager.getRecommendedConverter();
        console.log(`推荐的转换器: ${recommended || '无'}`);
      }
    )
    .help()
    .argv;
}