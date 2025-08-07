import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { writeFile } from 'fs/promises';

puppeteer.use(StealthPlugin());

const keyword = 'Mobile';

(async () => {
  const browser = await puppeteer.launch({ headless: false, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({
    width: 1600,
    height: 1000,
    deviceScaleFactor: 1,
  });

  await page.goto('https://www.algonquincollege.com/');
  await page.screenshot({ path: './screens/algonquinhome.jpg' });

  const btn = await page.waitForSelector('button.programSearchButton');
  await page.type('input#programSearch', keyword, { delay: 100 });
  await btn.click();

  await page.waitForNavigation({ waitUntil: 'load' });
  await page.waitForSelector('table.programFilterList');

  await page.screenshot({ path: './screens/program-list.jpg', fullPage: true });

  const data = await page.$$eval('table.programFilterList tbody tr', (rows) => {
    return rows
      .map((row) => {
        if (row.classList.contains('odd') || row.classList.contains('even')) {
          const tds = row.querySelectorAll('td');
          return {
            name: tds[1].innerText.trim(),
            area: tds[2].innerText.trim(),
            campus: tds[3].innerText.trim(),
            length: tds[5].innerText.trim(),
          };
        }
        return null;
      })
      .filter((item) => item);
  });

  console.log(data);

  // Save to JSON
  await writeFile('./data/coursedetails.json', JSON.stringify(data, null, 2), 'utf-8');
  console.log('Saved JSON file successfully.');

  await browser.close();
})();
