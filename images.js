import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const searchTerm = process.argv.length >= 3 ? process.argv[2] : 'Mountains';
const imageFolder = `./images/${searchTerm}`;
const screenFolder = './screens';

(async () => {
  // 🛠️ Create folders if they don't exist
  if (!fs.existsSync(imageFolder)) {
    fs.mkdirSync(imageFolder, { recursive: true });
  }

  if (!fs.existsSync(screenFolder)) {
    fs.mkdirSync(screenFolder);
  }

  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox'] // Needed for Linux
  });

  const page = await browser.newPage();
  await page.setViewport({
    width: 1600,
    height: 1000,
    deviceScaleFactor: 1,
  });

  // 🖼️ Save images from network responses
  page.on('response', async (resp) => {
    try {
      const headers = resp.headers();
      const url = new URL(resp.url());

      if (
        headers['content-type']?.includes('image/avif') &&
        url.href.startsWith('https://images.unsplash.com/photo-') &&
        +headers['content-length'] > 30000
      ) {
        const filename = path.basename(url.pathname);
        const imagePath = path.join(imageFolder, `${filename}.avif`);

        const buffer = await resp.buffer();
        fs.writeFile(imagePath, buffer, (err) => {
          if (err) console.error('Failed to save image:', err);
          else console.log('Saved:', imagePath);
        });
      }
    } catch (err) {
      console.error('Image save error:', err.message);
    }
  });

  // 🌐 Visit and search
  await page.goto('https://www.unsplash.com/');
  await page.screenshot({ path: `${screenFolder}/unsplash-home.png` });

  await page.waitForSelector('input[data-test="nav-bar-search-form-input"]');
  await page.type('input[data-test="nav-bar-search-form-input"]', searchTerm);

  const btn = await page.waitForSelector('button[data-test="nav-bar-search-form-button"]');
  await Promise.all([page.waitForNavigation(), btn.click()]);

  await page.waitForNetworkIdle();

  // 📸 Final screenshot
  await page.screenshot({
    path: `${screenFolder}/${searchTerm.replace(/\s+/g, '_')}.png`,
    fullPage: true,
  });

  await browser.close();
})();
