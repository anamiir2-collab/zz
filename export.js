#!/usr/bin/env node
/* ==========================================================================
   export.js — تصدير الفيديو MP4 من المشهد الحي (Puppeteer + FFmpeg)
   --------------------------------------------------------------------------
   الاستخدام:
     node export.js                        تصدير كامل 1080×1920 بإطارات ثابتة
     node export.js --fps 60               تغيير معدل الإطارات الثابت
     node export.js --from 0 --to 12       تصدير مقطع للتجربة (ثوانٍ)
     node export.js --out export/my.mp4    اسم ملف آخر
     node export.js --crf 16               جودة أعلى (أقل حجمًا = crf أصغر)
   --------------------------------------------------------------------------
   آلية العمل: يفتح المشروع في متصفح Chromium بوضع ?export=1 بدقة 1080×1920
   بالضبط، ثم يطلب من محرك الحركة كل إطار على حدة (window.__seek) عند زمنه
   الحتمي بدقة، ويصوّره ويدفعه مباشرة إلى FFmpeg (أنبوبة) لتوليد MP4
   بمعدل إطارات ثابت. لا صوت في هذه المرحلة عمدًا.
   يتحقق السكربت من الملف الناتج عبر ffprobe قبل إعلان النجاح.
   ========================================================================== */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
const STAGE_W = 1080, STAGE_H = 1920;

/* ---------- خيارات سطر الأوامر ---------- */
function parseArgs(argv) {
  const o = { fps: 30, from: null, to: null, out: path.join(ROOT, 'export', 'zamalek_history_1080x1920.mp4'), crf: 17, jpegQ: 96 };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--fps') o.fps = parseFloat(argv[++i]);
    else if (k === '--from') o.from = parseFloat(argv[++i]);
    else if (k === '--to') o.to = parseFloat(argv[++i]);
    else if (k === '--out') o.out = path.resolve(argv[++i]);
    else if (k === '--crf') o.crf = parseInt(argv[++i], 10);
    else if (k === '--jpegq') o.jpegQ = parseInt(argv[++i], 10);
    else if (k === '--help' || k === '-h') { console.log(__doc__ || ''); process.exit(0); }
  }
  return o;
}
const OPTS = parseArgs(process.argv);

/* ---------- إيجاد متصفح Chromium ---------- */
function findChrome() {
  const candidates = [];
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  const msPl = path.join(process.env.HOME || '/home/z', '.cache', 'ms-playwright');
  try {
    for (const d of fs.readdirSync(msPl)) {
      if (d.startsWith('chromium_headless_shell-')) {
        candidates.push(path.join(msPl, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
      }
      if (d.startsWith('chromium-')) {
        for (const sub of ['chrome-linux64', 'chrome-linux']) {
          candidates.push(path.join(msPl, d, sub, 'chrome'));
        }
      }
    }
  } catch (e) { /* لا يوجد مجلد playwright */ }
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable']) {
    candidates.push(p);
  }
  for (const c of candidates) {
    try { if (fs.existsSync(c)) return c; } catch (e) {}
  }
  return null;
}

async function loadPuppeteer() {
  try { return require('puppeteer'); } catch (e) { /* غير مثبت */ }
  try { return require('puppeteer-core'); } catch (e) {
    console.error('خطأ: ثبّت التبعيات أولًا:  npm install');
    process.exit(1);
  }
}

/* ---------- خادم محلي للمشروع ---------- */
function startServer() {
  const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    let fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
    if (!fp.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(fp, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- التحقق النهائي عبر ffprobe ---------- */
function ffprobe(file) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]);
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code) => code === 0 ? resolve(JSON.parse(out)) : reject(new Error(err)));
    p.on('error', reject);
  });
}

/* ---------- الرئيسي ---------- */
(async () => {
  const t0 = Date.now();
  console.log('== تصدير فيديو الزمالك التاريخي ==');
  console.log(`خيارات: fps=${OPTS.fps} crf=${OPTS.crf} from=${OPTS.from} to=${OPTS.to}`);

  const server = await startServer();
  const port = server.address().port;
  console.log('خادم محلي:', `http://127.0.0.1:${port}/?export=1`);

  const puppeteer = await loadPuppeteer();
  const chrome = findChrome();
  if (!chrome) { console.error('لم أجد متصفح Chromium. ثبّت بـ: npm i puppeteer  أو حدد CHROME_PATH'); process.exit(1); }
  console.log('المتصفح:', chrome);

  const isHeadlessShell = chrome.includes('headless-shell') || chrome.includes('headless_shell');
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: isHeadlessShell ? 'shell' : true,
    args: [
      '--no-sandbox',
      '--disable-gpu',
      '--force-color-profile=srgb',
      '--force-device-scale-factor=1',
      '--hide-scrollbars',
      '--disable-dev-shm-usage',
      '--disable-lcd-text',
    ],
    defaultViewport: { width: STAGE_W, height: STAGE_H, deviceScaleFactor: 1 },
  });

  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[console.error]', m.text()); });

  await page.goto(`http://127.0.0.1:${port}/index.html?export=1`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.APP && window.APP.ready === true', { timeout: 30000 });
  await page.evaluate('document.fonts.ready');
  await sleep(400);

  const total = await page.evaluate('window.APP.totalDuration');
  const fps = OPTS.fps;
  const fromMs = OPTS.from != null ? Math.max(0, OPTS.from * 1000) : 0;
  const toMs = OPTS.to != null ? Math.min(total, OPTS.to * 1000) : total;
  const startFrame = Math.round(fromMs / 1000 * fps);
  const endFrame = Math.round(toMs / 1000 * fps);
  const frames = endFrame - startFrame;
  console.log(`مدة الفيديو الكاملة: ${(total / 1000).toFixed(2)}ث — إطارات للتصدير: ${frames} (${(frames / fps).toFixed(1)}ث)`);

  fs.mkdirSync(path.dirname(OPTS.out), { recursive: true });

  /* تشغيل FFmpeg: أنبوبة صور JPEG → x264 بمعدل إطارات ثابت */
  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe',
    '-framerate', String(fps),
    '-c:v', 'mjpeg',
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', String(OPTS.crf),
    '-pix_fmt', 'yuv420p',
    '-r', String(fps),           // إخراج بمعدل ثابت تمامًا
    '-vsync', 'cfr',
    '-movflags', '+faststart',
    '-metadata', 'title=ZAMALEK HISTORY - رحلة بطولات نادي الزمالك عبر التاريخ',
    OPTS.out,
  ];
  const ffmpeg = spawn('ffmpeg', ffmpegArgs);
  const ffErr = [];
  ffmpeg.stderr.on('data', (d) => { ffErr.push(d); if (ffErr.length > 40) ffErr.shift(); });
  const ffClosed = new Promise((resolve, reject) => {
    ffmpeg.on('close', (code) => code === 0 ? resolve() : reject(new Error('FFmpeg فشل (كود ' + code + '):\n' + ffErr.join('').slice(-2000))));
    ffmpeg.on('error', reject);
  });

  async function writeFrame(buf) {
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once('drain', r));
    }
  }

  /* تسخين: إطار تجريبي قبل العدّ */
  await page.evaluate(`window.__seek(${fromMs})`);
  await page.screenshot({ type: 'jpeg', quality: OPTS.jpegQ });
  await page.evaluate(`window.__seek(${fromMs + 16})`);

  let lastLog = Date.now();
  for (let i = startFrame; i < endFrame; i++) {
    const frameMs = i * 1000 / fps;
    await page.evaluate(`window.__seek(${frameMs})`);
    const buf = await page.screenshot({ type: 'jpeg', quality: OPTS.jpegQ });
    await writeFrame(buf);
    const now = Date.now();
    if (now - lastLog > 15000) {
      lastLog = now;
      const done = i - startFrame + 1;
      const eta = ((endFrame - i) * (now - t0) / Math.max(1, done) / 1000).toFixed(0);
      console.log(`تقدم: ${done}/${frames} (${(done / frames * 100).toFixed(1)}%) — متوقع الانتهاء خلال ~${eta}ث`);
    }
  }
  ffmpeg.stdin.end();
  await ffClosed;
  await browser.close();
  server.close();

  /* ---------- التحقق من الملف الناتج ---------- */
  const size = fs.statSync(OPTS.out).size;
  console.log(`\nتم توليد الملف: ${OPTS.out} (${(size / 1048576).toFixed(1)} MB)`);
  const info = await ffprobe(OPTS.out);
  const v = info.streams.find((s) => s.codec_type === 'video');
  const dur = parseFloat(info.format.duration);
  const expected = frames / fps;
  const checks = [
    ['العرض', v.width === STAGE_W, `${v.width} (المطلوب ${STAGE_W})`],
    ['الارتفاع', v.height === STAGE_H, `${v.height} (المطلوب ${STAGE_H})`],
    ['معدل الإطارات', v.r_frame_rate === `${fps}/1` || Math.abs(eval(v.r_frame_rate) - fps) < 0.01, `${v.r_frame_rate}`],
    ['المدة', Math.abs(dur - expected) < 0.35, `${dur.toFixed(2)}ث (المتوقع ${expected.toFixed(2)}ث)`],
    ['عدد الإطارات', (v.nb_frames || 0) >= frames - 2, `${v.nb_frames} (المتوقع ${frames})`],
    ['الحجم', size > 500000, `${(size / 1048576).toFixed(1)} MB`],
    ['الصوت', !info.streams.some((s) => s.codec_type === 'audio'), 'لا مسار صوتي (مقصود في هذه المرحلة)'],
  ];
  let ok = true;
  console.log('\n== فحص الملف الناتج ==');
  for (const [name, pass, detail] of checks) {
    console.log(`${pass ? '✔' : '✘'} ${name}: ${detail}`);
    if (!pass) ok = false;
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (ok) {
    console.log(`\nنتيجة التصدير: ناجح — الملف جاهز في export/ (استغرق ${secs}ث)`);
    process.exit(0);
  } else {
    console.error('\nنتيجة التصدير: فشل الفحص النهائي');
    process.exit(2);
  }
})().catch((e) => { console.error('فشل التصدير:', e); process.exit(1); });
