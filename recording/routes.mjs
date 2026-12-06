// Offline shim: fulfills the site's CDN dependencies (Tailwind, Google Fonts,
// Font Awesome, blocked images, Google Maps) from local npm packages.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NM = path.join(__dirname, 'node_modules');
const REPO = path.join(__dirname, '..');

function fontsCss() {
  const corm = [
    [300, 'normal'], [400, 'normal'], [500, 'normal'], [600, 'normal'], [700, 'normal'],
    [400, 'italic'], [500, 'italic'], [600, 'italic'],
  ];
  let css = '';
  for (const [w, s] of corm) {
    css += `@font-face{font-family:'Cormorant Garamond';font-style:${s};font-weight:${w};font-display:swap;src:url(https://fonts.gstatic.com/cormorant-garamond-latin-${w}-${s}.woff2) format('woff2');}\n`;
  }
  css += `@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(https://fonts.gstatic.com/manrope-latin-wght-normal.woff2) format('woff2');}\n`;
  return css;
}

function fontFile(base) {
  if (base.startsWith('cormorant-garamond-')) return path.join(NM, '@fontsource/cormorant-garamond/files', base);
  if (base.startsWith('manrope-')) return path.join(NM, '@fontsource-variable/manrope/files', base);
  return null;
}

const MAP_HTML = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;height:100%;font-family:ui-sans-serif,system-ui,sans-serif;background:#e5e8ec;overflow:hidden}
.map{position:relative;height:100%;background:
 linear-gradient(90deg,rgba(255,255,255,0) 46%,#ffffff 46%,#ffffff 54%,rgba(255,255,255,0) 54%) 0 30px/140px 140px,
 linear-gradient(rgba(255,255,255,0) 46%,#ffffff 46%,#ffffff 54%,rgba(255,255,255,0) 54%) 30px 0/140px 140px,
 #e7e5e1;}
.map:before{content:"";position:absolute;left:-10%;top:-20%;width:55%;height:70%;background:#cfe3c9;border-radius:50%;filter:blur(2px);opacity:.8}
.map:after{content:"";position:absolute;right:-15%;bottom:-25%;width:60%;height:65%;background:#c6d7ea;border-radius:45%;opacity:.9}
.rd{position:absolute;background:#f6c76a;box-shadow:0 0 0 3px #fff}
.pin{position:absolute;left:50%;top:46%;transform:translate(-50%,-100%);z-index:5;text-align:center}
.pin .dot{width:26px;height:26px;margin:0 auto;background:#c8a45d;border:4px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,.35);animation:b 1.6s ease-in-out infinite}
@keyframes b{0%,100%{transform:rotate(-45deg) scale(1)}50%{transform:rotate(-45deg) scale(1.15)}}
.card{position:absolute;left:50%;top:46%;transform:translate(-50%,14px);background:#fff;border-radius:10px;padding:9px 14px;box-shadow:0 6px 22px rgba(0,0,0,.22);white-space:nowrap;z-index:6}
.card b{display:block;font-size:13px;color:#0b1220}.card span{font-size:11px;color:#5b6472}
.z{position:absolute;right:12px;bottom:12px;background:rgba(255,255,255,.9);border-radius:8px;padding:5px 10px;font-size:11px;color:#5b6472;z-index:7}
</style></head><body><div class="map">
<div class="rd" style="left:0;top:52%;width:100%;height:10px;transform:rotate(-8deg)"></div>
<div class="rd" style="left:38%;top:0;width:9px;height:100%;transform:rotate(6deg)"></div>
<div class="pin"><div class="dot"></div></div>
<div class="card"><b>PureSmile Dental Studio</b><span>12 Rue des Fleurs, Alger</span></div>
<div class="z">Plan d'accès · Alger, DZ</div>
</div></body></html>`;

export async function installRoutes(context) {
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) return route.continue();

    if (url.includes('cdn.jsdelivr.net/npm/@tailwindcss/browser')) {
      return route.fulfill({
        contentType: 'application/javascript; charset=utf-8',
        body: readFileSync(path.join(NM, '@tailwindcss/browser/dist/index.global.js')),
      });
    }
    if (url.includes('fonts.googleapis.com/css')) {
      return route.fulfill({ contentType: 'text/css; charset=utf-8', body: fontsCss() });
    }
    if (url.includes('fonts.gstatic.com/')) {
      const base = url.split('/').pop().split('?')[0];
      const f = fontFile(base);
      if (f) return route.fulfill({ contentType: 'font/woff2', body: readFileSync(f) });
      return route.fulfill({ status: 404, body: '' });
    }
    if (url.includes('cdnjs.cloudflare.com') && url.includes('font-awesome')) {
      if (url.endsWith('.css')) {
        return route.fulfill({
          contentType: 'text/css; charset=utf-8',
          body: readFileSync(path.join(NM, '@fortawesome/fontawesome-free/css/all.min.css')),
        });
      }
      const base = url.split('/').pop().split('?')[0];
      return route.fulfill({
        contentType: 'font/woff2',
        body: readFileSync(path.join(NM, '@fortawesome/fontawesome-free/webfonts', base)),
      });
    }
    if (url.includes('static.vecteezy.com')) {
      return route.fulfill({
        contentType: 'image/jpeg',
        body: readFileSync(path.join(REPO, 'assets/teeth-whitening-pair-preview.jpg')),
      });
    }
    if (url.includes('google.com/maps')) {
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: MAP_HTML });
    }
    // Any other external request: fail fast so nothing hangs.
    return route.fulfill({ status: 404, body: 'offline' });
  });
}

// A visible gold cursor ring so the recording reads like a real screen capture.
export const CURSOR_INIT = `(() => {
  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;left:-40px;top:-40px;width:26px;height:26px;border:2px solid #c8a45d;border-radius:50%;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);transition:width .12s ease,height .12s ease,background-color .12s ease;box-shadow:0 0 10px rgba(200,164,93,.55);';
  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;left:-40px;top:-40px;width:5px;height:5px;background:#e9d3a0;border-radius:50%;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);';
  const attach = () => { document.documentElement.appendChild(ring); document.documentElement.appendChild(dot); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach); else attach();
  document.addEventListener('mousemove', e => {
    ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
    dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px';
  }, true);
  document.addEventListener('mousedown', () => { ring.style.width = '17px'; ring.style.height = '17px'; ring.style.backgroundColor = 'rgba(200,164,93,.3)'; }, true);
  document.addEventListener('mouseup', () => { ring.style.width = '26px'; ring.style.height = '26px'; ring.style.backgroundColor = 'transparent'; }, true);
})();`;

export function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
