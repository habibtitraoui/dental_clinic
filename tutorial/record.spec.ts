// Run with: node record.spec.ts (from tutorial/, with the site on port 8000).
// This standalone Playwright recording script keeps the production site unchanged.
process.env.PLAYWRIGHT_BROWSERS_PATH = require('path').join(__dirname, '.browser-cache');
const { chromium } = require('playwright');
const bundledChromium = require('@sparticuz/chromium').default;
const fs = require('fs');
const path = require('path');
const root = __dirname;
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(root, '.browser-cache');
const wait = ms => new Promise(r => setTimeout(r, ms));
const pause = (ms = 1600) => wait(ms);
async function smoothScroll(page, px, durationMs = 1600) {
  await page.evaluate(({px, durationMs}) => new Promise(resolve => {
    const start = scrollY, startTime = performance.now();
    function frame(now) { const t = Math.min(1, (now-startTime)/durationMs); window.scrollTo(0, start + px * (t < .5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2)); if (t < 1) requestAnimationFrame(frame); else resolve(); }
    requestAnimationFrame(frame);
  }), {px, durationMs});
}
async function show(page, locator) {
  const box = await locator.first().boundingBox();
  if (!box) throw new Error('No box for '+locator);
  const delta = box.y - 165;
  if (Math.abs(delta) > 120) await smoothScroll(page, delta, Math.min(2800, Math.max(800, Math.abs(delta)*0.8)));
  await pause();
}
async function moveAndClick(page, locator) {
  await locator.first().waitFor({state:'visible', timeout:10000});
  const box0 = await locator.first().boundingBox();
  if (box0 && (box0.y < 80 || box0.y + box0.height > page.viewportSize().height - 30)) await show(page, locator);
  const b = await locator.first().boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:24}); await wait(400); await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await wait(450);
}
async function setup(page) {
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({path:path.join(root,'node_modules/@tailwindcss/browser/dist/index.global.js'), contentType:'application/javascript'}));
  await page.route('https://cdnjs.cloudflare.com/**', route => {
    let css=fs.readFileSync(path.join(root,'node_modules/@fortawesome/fontawesome-free/css/all.min.css'),'utf8');
    css=css.replaceAll('../webfonts/', 'http://127.0.0.1:8000/tutorial/node_modules/@fortawesome/fontawesome-free/webfonts/');
    return route.fulfill({body:css,contentType:'text/css'});
  });
  await page.route('https://fonts.googleapis.com/**', route => {
    let css='';
    for (const [family,pkg,weights] of [['Manrope','manrope',[200,300,400,500,600,700,800]],['Cormorant Garamond','cormorant-garamond',[300,400,500,600,700]]]) for(const weight of weights) for(const style of (pkg==='manrope'?['normal']:['normal','italic'])) css+=`@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};src:url('http://127.0.0.1:8000/tutorial/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-${style}.woff2') format('woff2');}\n`;
    return route.fulfill({body:css,contentType:'text/css'});
  });
  await page.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const cursor=document.createElement('div'); cursor.id='tutorial-cursor'; cursor.style.cssText='position:fixed;left:0;top:0;width:17px;height:17px;border:2px solid white;border-radius:50%;background:#c8a45d;box-shadow:0 0 0 2px #172033,0 2px 8px #000;z-index:2147483647;pointer-events:none;transform:translate(-50%,-50%)';document.body.append(cursor);document.addEventListener('mousemove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'}); }); });
  await page.goto('http://127.0.0.1:8000/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))});
  await page.mouse.move(650,390); await pause(2200);
}
(async()=>{
 const browser=await chromium.launch({executablePath:await bundledChromium.executablePath(),headless:true,args:bundledChromium.args});
 const chapters=[]; let context,page,start;
 async function newPage(size) {context=await browser.newContext({viewport:size,deviceScaleFactor:1,recordVideo:{dir:path.join(root,'raw'),size}});page=await context.newPage();start=Date.now(); await setup(page);}
 async function chapter(name,fn){const t=(Date.now()-start)/1000;console.log('BEGIN',name,t); await fn();chapters.push({name,start:t,end:(Date.now()-start)/1000});console.log('END',name);}
 await newPage({width:1372,height:880});
 if (!process.env.ONLY_REMAINING && !process.env.ONLY_FOOTER) {
 await chapter('01-accueil',async()=>{await pause();await show(page,page.locator('#stats-section'));});
 await chapter('02-prestations',async()=>{await show(page,page.locator('#services'));for(const k of ['blanchiment','orthodontie','implants','facettes','gencives','pediatrique']){await moveAndClick(page,page.locator(`#services button[onclick="openServiceModal('${k}')"]`));await pause();if(k==='pediatrique'){await moveAndClick(page,page.locator('#modal-book-btn'));await pause();}else await moveAndClick(page,page.locator('#close-modal'));}});
 await chapter('03-experience',async()=>{await show(page,page.locator('#experience'));await smoothScroll(page,350,1000);await pause();});
 await chapter('04-diagnostic',async()=>{await show(page,page.locator('#quiz'));await moveAndClick(page,page.locator('.quiz-option').nth(0));await pause();await moveAndClick(page,page.locator('#quiz-back'));await moveAndClick(page,page.locator('.quiz-option').nth(0));await pause();await moveAndClick(page,page.locator('.quiz-option').nth(0));await pause();await moveAndClick(page,page.locator('.quiz-option').nth(0));await pause();await moveAndClick(page,page.locator('#quiz-details'));await pause();await moveAndClick(page,page.locator('#close-modal'));await moveAndClick(page,page.locator('#quiz-book'));await pause();await show(page,page.locator('#quiz-result'));await moveAndClick(page,page.locator('#quiz-restart'));await pause();});
 await chapter('05-parcours',async()=>{await show(page,page.locator('#parcours'));await smoothScroll(page,300,1000);await pause();});
 await chapter('06-galerie',async()=>{await show(page,page.locator('#galerie'));for(let i=0;i<3;i++){const el=page.locator('.before-after-container').nth(i);await show(page,el);const b=await el.boundingBox();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5,{steps:20});await page.mouse.down();await page.mouse.move(b.x+b.width*.8,b.y+b.height*.5,{steps:30});await page.mouse.move(b.x+b.width*.25,b.y+b.height*.5,{steps:30});await page.mouse.up();await el.locator('.drag-handle').focus();await page.keyboard.press('ArrowRight');await pause();}});
 await chapter('07-medecins',async()=>{await show(page,page.locator('#medecins'));for(const k of ['leila','karim','sara']){await moveAndClick(page,page.locator(`#medecins button[onclick="openDoctorModal('${k}')"]`));await pause();if(k==='sara'){await moveAndClick(page,page.locator('#doctor-book'));await pause();}else await moveAndClick(page,page.locator('#doctor-close'));}});
 await chapter('08-tarifs',async()=>{await show(page,page.locator('#tarifs'));await smoothScroll(page,400,1200);await pause();await moveAndClick(page,page.locator('#tarifs button[onclick="openServiceModal(\'blanchiment\')"]'));await pause();await moveAndClick(page,page.locator('#close-modal'));});
 await chapter('09-temoignages',async()=>{await show(page,page.locator('#temoignages'));await moveAndClick(page,page.locator('#testi-next'));await pause();await moveAndClick(page,page.locator('#testi-prev'));await pause();await moveAndClick(page,page.locator('.testimonial-dot').nth(2));await pause();});
 await chapter('10-faq',async()=>{await show(page,page.locator('#faq'));for(let i=0;i<6;i++){await moveAndClick(page,page.locator('.faq-btn').nth(i));await pause();}await moveAndClick(page,page.locator('.faq-btn').nth(5));});
 }
 if (!process.env.ONLY_FOOTER) await chapter('11-reservation',async()=>{await show(page,page.locator('#reservation'));await show(page,page.locator('#booking-card'));if (await page.locator('#back-step-1').isVisible()) await moveAndClick(page,page.locator('#back-step-1'));await moveAndClick(page,page.locator('#to-step-2'));await pause();await page.locator('#nom-complet').fill('Nora Exemple');await page.locator('#tel-phone').fill('0555000000');await page.locator('#email-address').fill('nora@example.com');await moveAndClick(page,page.locator('#to-step-2'));await page.locator('#select-service').selectOption('blanchiment');const today=new Date();const sun=new Date(today);sun.setDate(today.getDate()+((7-today.getDay())%7||7));const mon=new Date(sun);mon.setDate(sun.getDate()+1);const fmt=d=>d.toISOString().slice(0,10);await page.locator('#date-rdv').fill(fmt(sun));await pause();await page.locator('#date-rdv').fill(fmt(mon));await pause();await moveAndClick(page,page.locator('#slot-grid button:not([disabled])').first());await moveAndClick(page,page.locator('#to-step-3'));await pause();await moveAndClick(page,page.locator('#back-step-2'));await pause();await moveAndClick(page,page.locator('#to-step-3'));await page.locator('#message-rdv').fill('Exemple de démonstration uniquement.');await pause();await moveAndClick(page,page.locator('#booking-form button[type=submit]'));await pause(2200);await moveAndClick(page,page.locator('#reset-booking'));await pause();});
 await chapter('12-footer',async()=>{await show(page,page.locator('footer'));await smoothScroll(page,550,1400);await pause();await moveAndClick(page,page.locator('#scroll-top-btn'));await pause(2000);});
 await pause(20000); // Give the video encoder time to flush its final frames.
 const desktopVideo=await page.video().path();await context.close();
 fs.writeFileSync(path.join(root,'raw/chapters.json'),JSON.stringify({desktopVideo,chapters},null,2));
 await newPage({width:390,height:844});
 await chapter('13-mobile',async()=>{await moveAndClick(page,page.locator('#menu-btn'));await pause();await moveAndClick(page,page.locator('#mobile-menu a[href="#services"]'));await pause();await show(page,page.locator('#services'));await moveAndClick(page,page.locator('a[aria-label="Prendre rendez-vous"]'));await pause();});
 await pause(20000); // Flush the mobile recording as well.
 const mobileVideo=await page.video().path();await context.close();await browser.close();fs.writeFileSync(path.join(root,'raw/chapters.json'),JSON.stringify({desktopVideo,chapters:chapters.filter(c => c.name !== '13-mobile'), mobileChapter:chapters.find(c => c.name === '13-mobile'),mobileVideo},null,2));console.log('FINISHED');
})().catch(e=>{console.error(e);process.exitCode=1});
