// Mobile UX walkthrough — iPhone-ish viewport 390x844 (retina 2x), touch interactions.
import { chromium as pw } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import { installRoutes, sleep } from './routes.mjs';

const BASE = 'http://127.0.0.1:8080/';
const OUT = 'recording/videos';

const browser = await pw.launch({
  executablePath: await sparticuz.executablePath(),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  locale: 'fr-FR',
  timezoneId: 'Africa/Algiers',
  recordVideo: { dir: OUT, size: { width: 390, height: 844 } },
});
await installRoutes(context);

// Touch ripple so taps are visible in the recording.
await context.addInitScript(`(() => {
  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;left:-60px;top:-60px;width:44px;height:44px;border:3px solid #c8a45d;border-radius:50%;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%) scale(.4);opacity:0;transition:transform .25s ease,opacity .25s ease;background:rgba(200,164,93,.18);';
  const attach = () => document.documentElement.appendChild(ring);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach); else attach();
  const show = (x, y) => {
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    ring.style.opacity = '1'; ring.style.transform = 'translate(-50%,-50%) scale(1)';
    clearTimeout(ring.__t);
    ring.__t = setTimeout(() => { ring.style.opacity = '0'; ring.style.transform = 'translate(-50%,-50%) scale(.4)'; }, 350);
  };
  document.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) show(t.clientX, t.clientY); }, true);
  document.addEventListener('mousedown', e => show(e.clientX, e.clientY), true);
})();`);

const page = await context.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
const phase = (n) => console.log(`\n=== ${n} ===`);

async function settle(ms = 350) {
  let last = -1, stable = 0, t0 = Date.now();
  while (Date.now() - t0 < 3000) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    if (y === last) { stable += 90; if (stable >= ms) return; } else stable = 0;
    last = y;
    await sleep(90);
  }
}

async function tap(sel, { after = 550, pre = 250 } = {}) {
  await page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(pre);
  await page.locator(sel).first().tap({ timeout: 5000 });
  await sleep(after);
}

async function wheelScroll(px, step = 300, stepDelay = 65) {
  const dir = Math.sign(px);
  let left = Math.abs(px);
  while (left > 0) {
    const s = Math.min(step, left);
    await page.mouse.wheel(0, dir * s);
    left -= s;
    await sleep(stepDelay);
  }
  await settle(350);
  await sleep(300);
}

async function typeInto(sel, text, delay = 70) {
  await page.locator(sel).tap();
  await sleep(300);
  await page.keyboard.type(text, { delay });
  await sleep(350);
}

async function navToMobile(hash) {
  const expanded = await page.locator('#menu-btn').getAttribute('aria-expanded');
  if (expanded !== 'true') await tap('#menu-btn', { after: 750, pre: 150 });
  await tap(`#mobile-menu a[href="${hash}"]`, { after: 300, pre: 200 });
  await settle(450);
  await sleep(650);
}

async function runPhase(name, fn) {
  phase(name);
  try { await fn(); } catch (e) { console.log(`[phase failed] ${name}:`, e.message); }
}

const video = page.video();
try {
  await runPhase('load + hero', async () => {
    await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#preloader', { state: 'detached', timeout: 9000 }).catch(() => {});
    await sleep(1800);
    await page.mouse.wheel(0, 300);
    await sleep(900);
  });

  await runPhase('mobile menu', async () => {
    await tap('#menu-btn', { after: 900 });
    await sleep(600);
    await tap('#mobile-menu a[href="#services"]', { after: 350 });
    await settle(450);
    await sleep(700);
  });

  await runPhase('services + modal', async () => {
    await wheelScroll(600);
    await sleep(700);
    await tap('#services button[onclick*="blanchiment"]', { after: 1100 });
    await sleep(600);
    await tap('#close-modal', { after: 900 });
  });

  await runPhase('quiz', async () => {
    await wheelScroll(2600, 320, 60);
    await sleep(800);
    await tap('#quiz-options button:has-text("Aligner mon sourire")', { after: 900 });
    await tap('#quiz-options button:has-text("La discrétion totale")', { after: 900 });
    await tap('#quiz-options button:has-text("Ce mois-ci")', { after: 1600 });
    await sleep(600);
    await tap('#quiz-details', { after: 1200 });
    await page.keyboard.press('Escape');
    await sleep(900);
  });

  await runPhase('parcours', async () => {
    await wheelScroll(1500, 320, 60);
    await sleep(1400);
  });

  await runPhase('galerie drags', async () => {
    await navToMobile('#galerie');
    await sleep(700);
    for (const i of [0, 1]) {
      const box = await page.locator('.before-after-container').nth(i).boundingBox();
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.5, y, { steps: 8 });
      await sleep(250);
      await page.mouse.down();
      await sleep(180);
      await page.mouse.move(box.x + box.width * 0.28, y, { steps: 18 });
      await sleep(300);
      await page.mouse.move(box.x + box.width * 0.68, y, { steps: 18 });
      await sleep(250);
      await page.mouse.up();
      await sleep(500);
      await page.locator('.before-after-container').nth(i + 1).scrollIntoViewIfNeeded().catch(() => {});
      await sleep(500);
    }
  });

  await runPhase('médecins', async () => {
    await navToMobile('#medecins');
    await sleep(600);
    await tap('#medecins button[onclick*="karim"]', { after: 1300 });
    await sleep(600);
    await tap('#doctor-close-btn', { after: 900 });
  });

  await runPhase('tarifs + témoignages', async () => {
    await navToMobile('#tarifs');
    await sleep(1100);
    await wheelScroll(900, 300, 60);
    await sleep(800);
    await tap('#testi-next', { after: 1300 });
    await tap('#testi-next', { after: 1300 });
  });

  await runPhase('FAQ', async () => {
    await navToMobile('#faq');
    await sleep(600);
    await tap('.faq-item >> nth=0 >> .faq-btn', { after: 1200 });
    await tap('.faq-item >> nth=1 >> .faq-btn', { after: 1300 });
  });

  await runPhase('réservation', async () => {
    await navToMobile('#reservation');
    await sleep(900);
    await typeInto('#nom-complet', 'Lina Cherif', 75);
    await typeInto('#tel-phone', '0661 98 76 54', 75);
    await typeInto('#email-address', 'lina.cherif@gmail.com', 65);
    await tap('#to-step-2', { after: 900 });
    await page.locator('#select-service').tap();
    await sleep(300);
    await page.locator('#select-service').selectOption('facettes');
    await sleep(800);
    await page.locator('#date-rdv').fill('2026-12-09');
    await page.locator('#date-rdv').dispatchEvent('change');
    await sleep(1400);
    await tap('#slot-grid .slot-btn:not([disabled]) >> nth=2', { after: 700 });
    await tap('#to-step-3', { after: 1200 });
    await sleep(600);
    await tap('#booking-form button[type="submit"]', { after: 2400 });
    await page.waitForSelector('#booking-success', { state: 'visible', timeout: 5000 }).catch(() => {});
    await sleep(2400);
  });

  await runPhase('footer + top', async () => {
    await wheelScroll(4000, 380, 55);
    await sleep(1400);
    await tap('#scroll-top-btn', { after: 300 });
    await settle(450);
    await sleep(2000);
  });
} finally {
  const p = await video.path().catch(() => null);
  await context.close().catch(() => {});
  await browser.close().catch(() => {});
  console.log('\nVIDEO:', p);
}
