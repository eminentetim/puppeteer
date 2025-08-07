// Puppeteer and Headless Chrome (or Firefox)
// npm init -y
// Add "type": "module" to package.json
// npm install puppeteer@19.11.1

import puppeteer from 'puppeteer';
import fs from 'fs';

(async () => {
  // Ensure 'screens' folder exists
  if (!fs.existsSync('./screens')) {
    fs.mkdirSync('./screens');
  }

  // Launch with --no-sandbox for Linux compatibility
  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Set viewport and geolocation
  await page.setViewport({
    width: 1600,
    height: 1000,
    isMobile: false,
    isLandscape: true,
    hasTouch: false,
    deviceScaleFactor: 1
  });

  await page.setGeolocation({ latitude: 49.5, longitude: 100.0 });

  // Visit the site
  await page.goto('https://chapters.indigo.ca/', { waitUntil: 'networkidle2' });

  // Output current URL and page content
  const url = await page.url();
  console.log('Current URL:', url);

  const content = await page.content();
  console.log('Page content fetched.');

  // Take full page and clipped screenshots
  await page.screenshot({
    path: './screens/samplechapters1.jpg',
    fullPage: true
  });

  await page.screenshot({
    path: './screens/samplechapters2.jpg',
    clip: { x: 200, y: 200, width: 500, height: 500 },
    encoding: 'binary',
    type: 'jpeg'
  });

  // Close browser
  await browser.close();
})();
