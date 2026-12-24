// Render each .sheet in bookflow-annotated.html to upwork-covers/bookflow/.
const fs = require('fs');
const { chromium } = require('C:/laragon/www/project_qbotu_a3/node_modules/playwright-core');
const DIR = 'C:/laragon/www/portfolio/upwork-covers';
const EXE = process.env.LOCALAPPDATA + '/ms-playwright/chromium-1208/chrome-win64/chrome.exe';
(async () => {
  fs.mkdirSync(DIR + '/bookflow', { recursive: true });
  const browser = await chromium.launch({ executablePath: EXE });
  const page = await browser.newPage({ viewport: { width: 1500, height: 1200 } });
  await page.goto('file:///' + DIR + '/bookflow-annotated.html', { waitUntil: 'networkidle' });
  const names = await page.$$eval('.item .fname', els => els.map(e => e.textContent.split(' ')[0]));
  const over = await page.$$eval('.legend', els => els.map(e => e.scrollHeight - e.clientHeight));
  const sheets = await page.$$('.sheet');
  for (let i = 0; i < sheets.length; i++) { await sheets[i].screenshot({ path: `${DIR}/bookflow/${names[i]}` }); console.log(names[i], 'legend overflow', over[i]); }
  await browser.close();
})();
