// Full UX walkthrough of the PureSmile dental clinic site — desktop 1440x900.
import { chromium as pw } from 'playwright-core';
import sparticuz from '@sparticuz/chromium';
import { installRoutes, CURSOR_INIT, sleep } from './routes.mjs';

const BASE = 'http://127.0.0.1:8080/';
const OUT = 'recording/videos';

const browser = await pw.launch({
  executablePath: await sparticuz.executablePath(),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: 'fr-FR',
  timezoneId: 'Africa/Algiers',
  recordVideo: { dir: OUT, size: { width: 1440, height: 900 } },
});
await installRoutes(context);
await context.addInitScript(CURSOR_INIT);

const page = await context.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));

const phase = (name) => console.log(`\n=== ${name} ===`);

async function settle(ms = 350) {
  let last = -1, stable = 0, t0 = Date.now();
  while (Date.now() - t0 < 3000) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    if (y === last) { stable += 90; if (stable >= ms) return; } else stable = 0;
    last = y;
    await sleep(90);
  }
}

async function hover(sel, ms = 550) {
  await page.locator(sel).first().hover({ timeout: 5000 });
  await sleep(ms);
}

async function click(sel, { hoverMs = 350, after = 550 } = {}) {
  await hover(sel, hoverMs);
  await page.locator(sel).first().click({ timeout: 5000 });
  await sleep(after);
}

async function navTo(hash) {
  await click(`header nav a[href="${hash}"]`, { hoverMs: 300, after: 250 });
  await settle(450);
  await sleep(500);
}

async function wheelScroll(px, step = 260, stepDelay = 70) {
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
  await page.locator(sel).click();
  await sleep(250);
  await page.keyboard.type(text, { delay });
  await sleep(350);
}

async function dragBeforeAfter(index, stops) {
  const box = await page.locator('.before-after-container').nth(index).boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.5, y, { steps: 10 });
  await sleep(250);
  await page.mouse.down();
  await sleep(200);
  for (const f of stops) {
    await page.mouse.move(box.x + box.width * f, y, { steps: 22 });
    await sleep(280);
  }
  await page.mouse.up();
  await sleep(400);
}

async function runPhase(name, fn) {
  phase(name);
  try { await fn(); } catch (e) { console.log(`[phase failed] ${name}:`, e.message); }
}

const video = page.video();
try {
  /* ---------- 1. LOAD & HERO ---------- */
  await runPhase('load + hero', async () => {
    await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#preloader', { state: 'detached', timeout: 9000 }).catch(() => {});
    await sleep(1800);
    await page.mouse.move(640, 330, { steps: 25 });
    await sleep(500);
    await page.mouse.move(300, 630, { steps: 25 }); // toward CTAs
    await hover('#accueil a[href="#reservation"]', 900);
    await hover('#accueil a[href="#galerie"]', 800);
    await page.mouse.move(940, 320, { steps: 20 }); // rating badge
    await sleep(700);
  });

  /* ---------- 2. SCROLL → STATS → SERVICES ---------- */
  await runPhase('stats + services', async () => {
    await wheelScroll(950);
    await sleep(2200); // counters animate
    await wheelScroll(1000);
    await sleep(800);
    await hover('#services article.spotlight-card >> nth=0', 700);
    await hover('#services article.spotlight-card >> nth=1', 600);
    await hover('#services article.spotlight-card >> nth=2', 600);
  });

  /* ---------- 3. SERVICE MODALS ---------- */
  await runPhase('service modal — blanchiment', async () => {
    await click('#services button[onclick*="blanchiment"]', { hoverMs: 450, after: 900 });
    await hover('#modal-price', 700);
    await hover('#modal-features li >> nth=0', 600);
    await hover('#modal-close-btn', 500);
    await page.mouse.click(70, 470); // backdrop close
    await sleep(800);
  });

  await runPhase('service modal — implants', async () => {
    await page.locator('#services button[onclick*="implants"]').scrollIntoViewIfNeeded();
    await sleep(500);
    await click('#services button[onclick*="implants"]', { hoverMs: 450, after: 900 });
    await hover('#modal-duration', 600);
    await page.keyboard.press('Escape');
    await sleep(800);
  });

  /* ---------- 4. EXPERIENCE ---------- */
  await runPhase('experience section', async () => {
    await wheelScroll(1150);
    await sleep(1600);
    await page.mouse.move(720, 450, { steps: 15 });
    await sleep(600);
  });

  /* ---------- 5. QUIZ ---------- */
  await runPhase('diagnostic quiz', async () => {
    await wheelScroll(1050);
    await sleep(900);
    await hover('#quiz-options .quiz-option >> nth=0', 650);
    await click('#quiz-options button:has-text("Des dents plus blanches")', { hoverMs: 300, after: 900 });
    await hover('#quiz-options .quiz-option >> nth=1', 550);
    await click('#quiz-options button:has-text("Un résultat rapide")', { hoverMs: 300, after: 900 });
    await hover('#quiz-options .quiz-option >> nth=0', 550);
    await click('#quiz-options button:has-text("Dès que possible")', { hoverMs: 300, after: 1600 });
    await hover('#quiz-result-price', 700);
    await hover('#quiz-details', 600);
    await click('#quiz-details', { hoverMs: 350, after: 1100 });
    await hover('#modal-features li >> nth=1', 500);
    await page.keyboard.press('Escape');
    await sleep(900);
  });

  /* ---------- 6. PARCOURS ---------- */
  await runPhase('parcours (patient journey)', async () => {
    await wheelScroll(1250);
    await sleep(1500);
    await wheelScroll(700);
    await sleep(900);
  });

  /* ---------- 7. GALERIE (before/after drags) ---------- */
  await runPhase('galerie — before/after sliders', async () => {
    await navTo('#galerie');
    await sleep(700);
    await page.locator('.before-after-container').first().scrollIntoViewIfNeeded();
    await sleep(700);
    await dragBeforeAfter(0, [0.24, 0.72, 0.5]);
    await page.locator('.before-after-container').nth(1).scrollIntoViewIfNeeded();
    await sleep(700);
    await dragBeforeAfter(1, [0.3, 0.66, 0.48]);
    await page.locator('.before-after-container').nth(2).scrollIntoViewIfNeeded();
    await sleep(600);
    await dragBeforeAfter(2, [0.35, 0.6]);
  });

  /* ---------- 8. MÉDECINS ---------- */
  await runPhase('médecins — profile modals', async () => {
    await navTo('#medecins');
    await sleep(700);
    await hover('#medecins article >> nth=0 >> button', 700);
    await click('#medecins button[onclick*="leila"]', { hoverMs: 400, after: 1200 });
    await hover('#doctor-quote', 700);
    await hover('#doctor-close', 400);
    await page.keyboard.press('Escape');
    await sleep(900);
    await click('#medecins button[onclick*="sara"]', { hoverMs: 400, after: 1200 });
    await hover('#doctor-exp', 600);
    await page.mouse.click(70, 470); // backdrop close
    await sleep(900);
  });

  /* ---------- 9. TARIFS ---------- */
  await runPhase('tarifs (pricing)', async () => {
    await navTo('#tarifs');
    await sleep(700);
    await hover('#tarifs button[onclick*="scrollIntoView"]', 700);
    await hover('#tarifs button[onclick*="blanchiment"]', 650);
    await hover('#tarifs button[onclick*="facettes"]', 650);
    await hover('#tarifs button[onclick*="implants"]', 650);
  });

  /* ---------- 10. TÉMOIGNAGES ---------- */
  await runPhase('témoignages carousel', async () => {
    await navTo('#temoignages');
    await sleep(800);
    await hover('#testi-next', 500);
    await page.locator('#testi-next').click();
    await sleep(1300);
    await page.locator('#testi-next').click();
    await sleep(1300);
    await hover('.testimonial-dot >> nth=0', 400);
    await page.locator('.testimonial-dot').nth(0).click();
    await sleep(1200);
  });

  /* ---------- 11. FAQ ---------- */
  await runPhase('FAQ accordion', async () => {
    await navTo('#faq');
    await sleep(700);
    await click('.faq-item >> nth=0 >> .faq-btn', { hoverMs: 400, after: 1300 });
    await click('.faq-item >> nth=1 >> .faq-btn', { hoverMs: 350, after: 1300 });
    await click('.faq-item >> nth=3 >> .faq-btn', { hoverMs: 350, after: 1400 });
  });

  /* ---------- 12. RÉSERVATION (full booking) ---------- */
  await runPhase('réservation — full booking flow', async () => {
    await click('header nav a[href="#reservation"]', { hoverMs: 300, after: 300 });
    await settle(450);
    await sleep(900);

    // Step 1 — coordonnées
    await typeInto('#nom-complet', 'Amine Bensalem', 75);
    await typeInto('#tel-phone', '0555 12 34 56', 75);
    await typeInto('#email-address', 'amine.bensalem@gmail.com', 65);
    await hover('#to-step-2', 500);
    await click('#to-step-2', { hoverMs: 300, after: 900 });

    // Step 2 — traitement & date
    await hover('#select-service', 450);
    await page.locator('#select-service').selectOption('blanchiment');
    await sleep(800);
    await page.locator('#date-rdv').fill('2026-12-08');
    await page.locator('#date-rdv').dispatchEvent('change');
    await sleep(1400);
    const slot = page.locator('#slot-grid .slot-btn:not([disabled])').nth(1);
    await hover('#slot-grid .slot-btn:not([disabled]) >> nth=1', 550);
    await slot.click();
    await sleep(700);
    await hover('#to-step-3', 450);
    await click('#to-step-3', { hoverMs: 300, after: 1100 });

    // Step 3 — récapitulatif
    await hover('#booking-recap dd >> nth=0', 600);
    await hover('#booking-recap dd >> nth=4', 600);
    await typeInto('#message-rdv', 'Je préfère un rendez-vous en fin de journée, merci.', 55);
    await hover('#booking-form button[type="submit"]', 550);
    await click('#booking-form button[type="submit"]', { hoverMs: 300, after: 2200 });

    // Success
    await page.waitForSelector('#booking-success', { state: 'visible', timeout: 5000 }).catch(() => {});
    await sleep(2400);
    await hover('#booking-ref', 700);
    await hover('#reset-booking', 600);
    await click('#reset-booking', { hoverMs: 300, after: 1400 });
  });

  /* ---------- 13. FOOTER + MAP ---------- */
  await runPhase('footer', async () => {
    await wheelScroll(6000, 420, 60);
    await sleep(900);
    await wheelScroll(6000, 420, 60);
    await sleep(1200);
    await hover('footer a[aria-label="Instagram"]', 600);
    await hover('footer a[aria-label="Facebook"]', 600);
    await page.mouse.move(720, 500, { steps: 12 });
    await sleep(1400); // faux map in view
  });

  /* ---------- 14. BACK TO TOP ---------- */
  await runPhase('back to top', async () => {
    await hover('#scroll-top-btn', 600);
    await click('#scroll-top-btn', { hoverMs: 300, after: 300 });
    await settle(450);
    await sleep(2200);
    await page.mouse.move(660, 400, { steps: 20 });
    await sleep(800);
  });
} finally {
  const p = await video.path().catch(() => null);
  await context.close().catch(() => {});
  await browser.close().catch(() => {});
  console.log('\nVIDEO:', p);
}
