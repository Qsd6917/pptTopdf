// example/simple-conversion.ts
import { ConversionManager } from '../src';

async function example() {
  const manager = new ConversionManager();

  console.log('检查可用的转换器...');
  const availableConverters = await manager.getAvailableConverters();
  console.log(`可用转换器: ${availableConverters.join(', ') || '无'}`);

  const recommended = await manager.getRecommendedConverter();
  console.log(`推荐转换器: ${recommended || '无'}`);

  if (recommended) {
    console.log(`\n使用推荐的转换器: ${recommended}`);

    // 注意：这里只是一个示例，实际运行需要有真实的PPT文件
    console.log('\n要实际转换文件，请提供有效的PPT/PPTX文件路径');
    console.log('示例命令: node dist/example/simple-conversion.js <input.pptx>');
  } else {
    console.log('\n⚠️  没有找到可用的转换器');
    console.log('请安装LibreOffice或在Windows上安装MS Office');
  }
}

example().catch(console.error);