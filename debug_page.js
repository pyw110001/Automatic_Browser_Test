const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('正在访问上海中标公示页...');
        await page.goto('https://www.chinabidding.cn/sa/shanghai_zbgs/', { waitUntil: 'networkidle' });

        // Wait a bit just in case
        await page.waitForTimeout(5000);

        console.log('正在截图...');
        await page.screenshot({ path: 'debug_shanghai.png', fullPage: true });

        console.log('正在抓取页面结构...');
        const html = await page.content();
        fs.writeFileSync('debug_shanghai.html', html);

        const bodyText = await page.innerText('body');
        fs.writeFileSync('debug_shanghai.txt', bodyText.substring(0, 2000));

        console.log('调试文件已生成。');

    } catch (error) {
        console.error('调试过程中出现错误:', error);
    } finally {
        await browser.close();
    }
})();
