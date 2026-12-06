import { chromium as pw } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import { installRoutes, sleep } from './routes.mjs';

const browser = await pw.launch({
  executablePath: await sparticuz.executablePath(),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const context = await browser.newContext({
  viewport: { width: 720, height: 480 },
  recordVideo: { dir: 'recording/videos-test', size: { width: 720, height: 480 } },
});
await installRoutes(context);
const page = await context.newPage();
await page.goto('http://127.0.0.1:8080/', { waitUntil: 'load' });
await page.waitForSelector('#preloader', { state: 'detached', timeout: 8000 }).catch(() => {});
await page.mouse.move(200, 200);
await sleep(400);
await page.mouse.move(500, 300, { steps: 20 });
await sleep(800);
const video = page.video();
await context.close();
const p = await video.path();
console.log('video path:', p);
await browser.close();
