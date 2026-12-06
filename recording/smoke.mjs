import { chromium as pw } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import { installRoutes, sleep } from './routes.mjs';

const executablePath = await sparticuz.executablePath();
console.log('executable:', executablePath);

const browser = await pw.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
console.log('launched:', browser.version());

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: 'fr-FR',
  timezoneId: 'Africa/Algiers',
});
await installRoutes(context);
const page = await context.newPage();
page.on('console', m => { if (m.type() === 'error') console.log('[console.error]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));

await page.goto('http://127.0.0.1:8080/', { waitUntil: 'load', timeout: 30000 });
await page.waitForSelector('#preloader', { state: 'detached', timeout: 8000 }).catch(() => {});
await sleep(1500);

const checks = await page.evaluate(() => {
  const body = getComputedStyle(document.body);
  const h1 = document.querySelector('h1');
  const icon = document.querySelector('.fa-tooth');
  const nav = document.querySelector('.nav-link');
  return {
    bodyBg: body.backgroundColor,
    bodyFont: body.fontFamily,
    h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
    h1Size: h1 ? getComputedStyle(h1).fontSize : null,
    iconFont: icon ? getComputedStyle(icon).fontFamily : null,
    iconBefore: icon ? getComputedStyle(icon, '::before').content : null,
    navColor: nav ? getComputedStyle(nav).color : null,
    heroImgLoaded: (() => { const i = document.querySelector('#accueil img, #accueil picture img, .hero-img'); return i ? i.naturalWidth : 'n/a'; })(),
    tailwindApplied: !!document.querySelector('style[data-tailwind], style[type="text/tailwindcss"]') || getComputedStyle(document.querySelector('#navbar')).position,
    docHeight: document.documentElement.scrollHeight,
  };
});
console.log(JSON.stringify(checks, null, 2));

await page.screenshot({ path: 'recording/smoke.png' });
console.log('screenshot saved');
await browser.close();
