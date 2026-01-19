const { chromium } = require('playwright');
const path = require('path');

async function performSearch(keywords) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    let results = {
        success: false,
        keywords: keywords,
        items: [],
        screenshotPath: '',
        error: null
    };

    try {
        console.log(`正在进行搜索: ${keywords}`);
        // For general keywords, we use a different approach or the global search if possible
        // But the user specifically asked for "投标" on this site which we found works best 
        // through direct regional navigation for "上海" or search.
        // Let's try the general search via the search page with keywords.

        const searchUrl = `https://www.chinabidding.cn/public/yjsc/html/treetop_search.html?keywords=${encodeURIComponent(keywords)}`;
        await page.goto(searchUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        console.log('等待搜索结果加载...');
        // Wait for list items to appear
        await page.waitForTimeout(5000);

        // Force scroll to bottom to ensure all dynamic content is loaded/rendered
        await page.evaluate(async () => {
            const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
            for (let i = 0; i < 5; i++) {
                window.scrollBy(0, 1000);
                await delay(500);
            }
            window.scrollTo(0, 0); // Back to top for the full-page shot
        });

        await page.waitForTimeout(2000);

        console.log('确认搜索结果...');
        const screenshotName = `search_${Date.now()}.png`;
        const screenshotPath = path.join(__dirname, 'public', 'screenshots', screenshotName);

        // Ensure directory exists (handled in server.js but good to keep in mind)
        // Use fullPage: true which should now be more reliable after ensuring layout is settled
        await page.screenshot({ path: screenshotPath, fullPage: true });

        results.screenshotPath = `/screenshots/${screenshotName}`;

        // Extracting items
        results.items = await page.evaluate(() => {
            const listItems = Array.from(document.querySelectorAll('.list_table tr, .list_box li, .list_item, .search_list tr'));
            return listItems
                .map(el => el.innerText.trim())
                .filter(text => text.length > 20) // Filter out noise
                .slice(0, 10); // Return first 10
        });

        results.success = true;

    } catch (error) {
        console.error('搜索过程中出现错误:', error);
        results.error = error.message;
    } finally {
        await browser.close();
    }

    return results;
}

module.exports = { performSearch };
