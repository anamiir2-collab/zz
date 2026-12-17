/* ==========================================================================
   js/app.js
   الإقلاع والساعة الرئيسية وواجهة التحكم.
   - يقرأ البيانات من zamalek_timeline.json ويبني TIMELINE مرة واحدة.
   - كل الحركة دالة في الزمن الرئيسي t (مللي ثانية).
   - وضع التصدير: index.html?export=1  (بدون واجهة تحكم، بدقة 1080×1920 بالضبط،
     مع واجهة بحث window.__seek(ms) و window.APP.ready / APP.totalDuration)
   - الصوت: معطَّل تمامًا في هذه المرحلة (انظر خطاف AUDIO في الأسفل).
   ========================================================================== */

'use strict';

/* ===== خطاف الصوت المستقبلي — صامت الآن تمامًا =====
   عند إضافة التعليق الصوتي لاحقًا: اجعل enabled=true وحدد src.
   عندها يرتبط الزمن الرئيسي بالصوت تلقائيًا أثناء التشغيل الفعلي فقط. */
const AUDIO = { enabled: false, src: null, el: null };

const EXPORT_MODE = new URLSearchParams(location.search).has('export');

const state = {
  t: 0,
  playing: false,
  speed: 1,
  ready: false,
  ended: false,
};

let DATA = null;
let totalDuration = 0;
let activeScene = null;

/* ---------- قراءة البيانات ---------- */
async function loadData() {
  const res = await fetch('zamalek_timeline.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

/* ---------- بناء المشاهد مرة واحدة ---------- */
function buildScenes() {
  const camera = document.getElementById('camera');
  camera.innerHTML = '';
  const eraOf = (year) => {
    const e = DATA.meta.eras.find((x) => year >= x.from && year <= x.to);
    return e ? e.title_ar : '';
  };
  const totalTitles = DATA.years.reduce((a, y) => a + y.titles.length, 0);

  for (const scene of TIMELINE) {
    scene.visualSeed = scene.start / 1000 + 1.3;
    if (scene.type === 'intro') scene.titleAr = DATA.meta.title_ar;
    if (scene.type === 'outro') scene.closingLine = DATA.meta.closing_line_ar;
    if (scene.type === 'year') {
      scene.eraTitle = eraOf(scene.year);
      scene.totalTitles = totalTitles;
    }
    scene.el = SceneBuilder[scene.type](scene);
    camera.appendChild(scene.el);
  }
}

/* ---------- الإضاءات الخلفية حسب نوع المشهد ---------- */
function renderGlows(scene, tLocal, aux) {
  const A = document.getElementById('glowA');
  const B = document.getElementById('glowB');
  const C = document.getElementById('glowC');
  let a = 0.55, b = 0.7, c = 0.5;
  if (scene.type === 'intro') {
    const T = TIMING.intro;
    a = MX.lerp(0.15, 0.9, MX.seg(tLocal, T.lightsIn[0], T.lightsIn[1], MX.easeOutCubic));
    b = MX.lerp(0.1, 0.85, MX.seg(tLocal, T.lightsIn[0], T.lightsIn[1], MX.easeOutCubic));
    c = MX.lerp(0, 0.75, MX.seg(tLocal, T.logoIn[0], T.logoIn[1], MX.easeOutCubic));
    const outP = MX.seg(tLocal, T.out[0], T.out[1], MX.easeInOutCubic);
    a *= 1 - outP; b *= 1 - outP; c *= 1 - outP;
  } else if (scene.type === 'era') {
    a = 0.4; b = 0.75; c = 0.8;
    const outP = MX.seg(tLocal, TIMING.era.out[0], TIMING.era.out[1], MX.easeInOutCubic);
    a *= 1 - outP * 0.7; b *= 1 - outP * 0.7; c *= 1 - outP * 0.7;
  } else if (scene.type === 'year') {
    a = 0.5; b = 0.62; c = 0.42;
    const Y = TIMING.year;
    const outP = MX.seg(tLocal, scene.duration - Y.out, scene.duration, MX.easeInOutCubic);
    a *= 1 - outP * 0.6; b *= 1 - outP * 0.6; c *= 1 - outP * 0.6;
  } else if (scene.type === 'outro') {
    const T = TIMING.outro;
    const fade = aux;
    c = MX.lerp(0.35, 0.95, MX.seg(tLocal, T.logoIn[0], T.logoIn[1], MX.easeOutCubic)) * fade;
    a = 0.45 * fade; b = 0.6 * fade;
  }
  A.style.opacity = a.toFixed(3);
  B.style.opacity = b.toFixed(3);
  C.style.opacity = c.toFixed(3);
}

/* ---------- الرسم الكامل لإطار عند الزمن t ---------- */
function renderAt(t) {
  t = MX.clamp(t, 0, totalDuration);
  state.t = t;

  const scene = sceneAt(t);
  const tLocal = MX.clamp(t - scene.start, 0, scene.duration);

  /* إظهار المشهد النشط وإخفاء غيره */
  if (activeScene !== scene) {
    if (activeScene) {
      activeScene.el.style.visibility = 'hidden';
      activeScene.el.style.filter = 'none';
      activeScene.el.style.transform = 'none';
    }
    activeScene = scene;
  }
  for (const s of TIMELINE) s.el.style.visibility = (s === scene) ? 'visible' : 'hidden';

  const camera = document.getElementById('camera');
  camera.style.transform = cameraTransform(scene, tLocal);

  let aux = 1;
  if (scene.type === 'intro') aux = SceneRender.intro(scene, tLocal);
  else if (scene.type === 'era') aux = SceneRender.era(scene, tLocal);
  else if (scene.type === 'year') aux = SceneRender.year(scene, tLocal);
  else if (scene.type === 'outro') aux = SceneRender.outro(scene, tLocal);

  /* خروج المشهد السابق: نحافظ على أسلوب الخروج داخل المشهد نفسه (تلاشٍ + ضبابية) */
  scene.el.style.visibility = 'visible';

  renderGlows(scene, tLocal, aux);
  renderSweep(document.getElementById('sweep'), scene, tLocal);
  renderGrain(document.getElementById('grain'), t);
  Particles.draw(t, scene.type === 'outro' ? aux : 1);

  updateControlsUI();
}

/* ---------- الساعة ---------- */
let lastRaf = 0;
function tick(now) {
  const dt = Math.min(500, now - lastRaf);
  lastRaf = now;
  if (state.playing) {
    let t = state.t + dt * state.speed;
    /* خطاف الصوت: عند تفعيله لاحقًا يصبح الزمن مربوطًا بالصوت */
    if (AUDIO.enabled && AUDIO.el) t = AUDIO.el.currentTime * 1000;
    if (t >= totalDuration) {
      t = totalDuration;
      state.playing = false;
      state.ended = true;
      setPlayIcon();
    }
    renderAt(t);
  }
  requestAnimationFrame(tick);
}

/* ---------- واجهة التحكم ---------- */
function fmt(ms) {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function setPlayIcon() {
  const b = document.getElementById('btn-play');
  b.innerHTML = state.playing
    ? '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
}

function updateControlsUI() {
  const fill = document.getElementById('progress-fill');
  const knob = document.getElementById('progress-knob');
  const pct = totalDuration ? (state.t / totalDuration) * 100 : 0;
  fill.style.width = pct + '%';
  knob.style.left = pct + '%';
  document.getElementById('t-cur').textContent = fmt(state.t);
  document.getElementById('t-total').textContent = fmt(totalDuration);
}

function togglePlay() {
  if (!state.ready) return;
  if (state.ended && !state.playing) { seekTo(0); state.ended = false; }
  state.playing = !state.playing;
  if (AUDIO.enabled && AUDIO.el) { state.playing ? AUDIO.el.play().catch(() => {}) : AUDIO.el.pause(); }
  setPlayIcon();
}

function seekTo(ms) {
  if (AUDIO.enabled && AUDIO.el) { try { AUDIO.el.currentTime = ms / 1000; } catch (e) {} }
  renderAt(ms);
}

function setupControls() {
  document.getElementById('btn-play').addEventListener('click', togglePlay);

  document.getElementById('btn-restart').addEventListener('click', () => {
    state.ended = false;
    if (state.playing && AUDIO.enabled && AUDIO.el) { AUDIO.el.currentTime = 0; }
    seekTo(0);
    if (!state.playing) { state.playing = true; setPlayIcon(); }
  });

  const wrap = document.getElementById('progress-wrap');
  const seekFromEvent = (e) => {
    const r = wrap.getBoundingClientRect();
    const p = MX.clamp((e.clientX - r.left) / r.width, 0, 1);
    state.ended = false;
    seekTo(p * totalDuration);
  };
  wrap.addEventListener('pointerdown', (e) => {
    try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* حدث اصطناعي في الاختبارات */ }
    seekFromEvent(e);
    const move = (ev) => seekFromEvent(ev);
    const up = () => {
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerup', up);
    };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerup', up);
  });

  document.getElementById('speed').addEventListener('change', (e) => {
    state.speed = parseFloat(e.target.value);
  });

  document.getElementById('btn-fs').addEventListener('click', () => {
    const app = document.getElementById('app');
    if (document.fullscreenElement) document.exitFullscreen();
    else app.requestFullscreen().catch(() => {});
  });

  document.addEventListener('keydown', (e) => {
    if (EXPORT_MODE) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') seekTo(state.t - 5000);
    else if (e.key === 'ArrowLeft') seekTo(state.t + 5000);
    else if (e.key.toLowerCase() === 'r') { state.ended = false; seekTo(0); }
    else if (e.key.toLowerCase() === 'f') document.getElementById('btn-fs').click();
  });

  setPlayIcon();
}

/* ---------- ملاءمة المسرح لأي شاشة (معاينة فقط — التصدير ثابت 1080×1920) ---------- */
function fitStage() {
  const stage = document.getElementById('stage');
  if (EXPORT_MODE) { stage.style.transform = 'none'; return; }
  const holder = document.getElementById('stage-holder');
  const isFs = !!document.fullscreenElement;
  const controlsH = isFs ? 0 : document.getElementById('controls').offsetHeight;
  const availW = holder.clientWidth;
  const availH = holder.clientHeight - (isFs ? 0 : 0);
  const s = Math.min(availW / 1080, availH / 1920);
  stage.style.transform = `scale(${s.toFixed(4)})`;
}

/* ---------- الإقلاع ---------- */
async function boot() {
  const loading = document.getElementById('loading');
  const errBox = document.getElementById('load-error');
  try {
    DATA = await loadData();
  } catch (err) {
    loading.querySelector('.spin').style.display = 'none';
    errBox.hidden = false;
    errBox.innerHTML =
      'تعذّر قراءة ملف البيانات <code>zamalek_timeline.json</code>.<br>' +
      'المشروع يحتاج خادمًا محليًا (لا يفتح عبر فتح الملف مباشرة).<br>' +
      'شغّل من مجلد المشروع: <code>python3 -m http.server 8080</code><br>' +
      'ثم افتح <code>http://localhost:8080</code>';
    return;
  }

  TIMELINE.length = 0;
  TIMELINE.push(...buildTimeline(DATA));
  totalDuration = TIMELINE[TIMELINE.length - 1].end;

  buildScenes();
  Particles.init(document.getElementById('particles'));

  /* تحميل الشعار والخط قبل أول إطار (مهم للتصدير الحتمي) */
  const logoPre = new Image();
  logoPre.src = LOGO_SRC;
  await Promise.all([
    new Promise((r) => { logoPre.complete ? r() : (logoPre.onload = r, logoPre.onerror = r); }),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]);

  if (AUDIO.enabled && AUDIO.src) {
    AUDIO.el = new Audio(AUDIO.src);
    AUDIO.el.preload = 'auto';
  }

  document.body.classList.toggle('export', EXPORT_MODE);
  setupControls();
  window.addEventListener('resize', fitStage);
  document.addEventListener('fullscreenchange', fitStage);
  fitStage();

  renderAt(0);
  state.ready = true;
  loading.classList.add('hide');

  window.APP = {
    ready: true,
    totalDuration,
    fps: TIMING.exportFps,
    timeline: TIMELINE,
    data: DATA,
    seek: (ms) => seekTo(ms),
    play: () => { if (!state.playing) togglePlay(); },
    pause: () => { if (state.playing) togglePlay(); },
    isPlaying: () => state.playing,
    getTime: () => state.t,
    isExportMode: EXPORT_MODE,
    audioConfig: { enabled: AUDIO.enabled, src: AUDIO.src },
  };

  requestAnimationFrame((n) => { lastRaf = n; requestAnimationFrame(tick); });
}

/* واجهة بحث خارجية للتصدير إطارًا بإطار */
window.__seek = (ms) => seekTo(Number(ms) || 0);

boot();
