/* ==========================================================================
   js/engine.js
   محرك الحركة: دوال زمنية خالصة (pure functions of time) — كل إطار دالة
   في الزمن فقط، لذا المعاينة والتصدير إطارًا بإطار متطابقان تمامًا،
   والجسيمات مبنية على مولد عشوائي مبذّور (لا Math.random عند التشغيل).
   ========================================================================== */

'use strict';

/* ---------- رياضيات الحركة ---------- */
const MX = {
  clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp: (a, b, p) => a + (b - a) * p,

  easeOutCubic: (p) => 1 - Math.pow(1 - p, 3),
  easeInOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  easeOutBack: (p) => { const c = 1.35; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  easeOutQuint: (p) => 1 - Math.pow(1 - p, 5),

  /* تقدم مقطع زمني [a,b] داخل t مع دالة تخفيف — يعيد 0..1 */
  seg(t, a, b, ease) {
    if (b <= a) return t >= b ? 1 : 0;
    const p = MX.clamp((t - a) / (b - a), 0, 1);
    return ease ? ease(p) : p;
  },

  /* جرس للشفافية: يظهر ثم يخفت حول مركز */
  bell(p) {
    p = MX.clamp(p, 0, 1);
    return Math.sin(Math.PI * p);
  },
};

/* ---------- عشوائي مبذّور (نتائج ثابتة عبر التشغيلات) ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- الجسيمات الضوئية (ذهبية/بيضاء/حمراء) ---------- */
const Particles = {
  list: [],
  bokeh: [],
  canvas: null,
  ctx: null,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    const rnd = mulberry32(20251216);

    this.list = [];
    for (let i = 0; i < 110; i++) {
      const kind = rnd() < 0.62 ? 'gold' : (rnd() < 0.68 ? 'white' : 'red');
      this.list.push({
        x0: rnd() * 1080,
        y0: rnd() * 1920,
        r: 1.6 + rnd() * 4.6,
        speed: 14 + rnd() * 30,          // px/ثانية صعودًا
        sway: 26 + rnd() * 60,           // مدى التمايل الأفقي
        swayFreq: 0.25 + rnd() * 0.5,    // هرتز تقريبي
        phase: rnd() * Math.PI * 2,
        tw: 0.8 + rnd() * 1.6,           // سرعة اللمعان
        kind,
      });
    }

    this.bokeh = [];
    for (let i = 0; i < 9; i++) {
      this.bokeh.push({
        x0: 60 + rnd() * 960,
        y0: rnd() * 1920,
        r: 26 + rnd() * 52,
        speed: 8 + rnd() * 14,
        sway: 30 + rnd() * 50,
        phase: rnd() * Math.PI * 2,
        alpha: 0.05 + rnd() * 0.075,
        hue: rnd() < 0.6 ? '212,175,55' : (rnd() < 0.5 ? '248,246,239' : '210,35,42'),
      });
    }
  },

  colorOf(kind, a) {
    if (kind === 'gold') return `rgba(230,190,90,${a})`;
    if (kind === 'white') return `rgba(248,246,239,${a})`;
    return `rgba(226,84,88,${a})`;
  },

  /* رسم الإطار عند الزمن t (مللي ثانية) — حتمي تمامًا */
  draw(t, globalFade = 1) {
    const { ctx } = this;
    if (!ctx) return;
    const s = t / 1000;
    ctx.clearRect(0, 0, 1080, 1920);
    ctx.globalCompositeOperation = 'lighter';

    for (const b of this.bokeh) {
      const y = ((b.y0 - b.speed * s) % 2200 + 2200) % 2200 - 140;
      const x = b.x0 + Math.sin(s * 0.5 + b.phase) * b.sway;
      const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
      g.addColorStop(0, `rgba(${b.hue},${(b.alpha * globalFade).toFixed(3)})`);
      g.addColorStop(1, `rgba(${b.hue},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of this.list) {
      const y = ((p.y0 - p.speed * s) % 2100 + 2100) % 2100 - 90;
      const x = p.x0 + Math.sin(s * p.swayFreq * Math.PI * 2 + p.phase) * p.sway;
      const tw = 0.45 + 0.55 * Math.sin(s * p.tw + p.phase * 3);
      const a = MX.clamp((0.22 + 0.5 * Math.abs(tw)) * globalFade, 0, 1);
      const r = p.r * (0.8 + 0.2 * Math.abs(tw));
      ctx.fillStyle = this.colorOf(p.kind, a.toFixed(3));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (p.kind === 'gold' && p.r > 4.4) { // هالة صغيرة لأكبر الجسيمات الذهبية
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, `rgba(230,190,90,${(a * 0.35).toFixed(3)})`);
        g.addColorStop(1, 'rgba(230,190,90,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  },
};

/* ---------- حركة الكاميرا (zoom/pan بطيء لكل مشهد) ---------- */
function cameraTransform(scene, tLocal) {
  const d = Math.max(1, scene.duration);
  const q = tLocal / d;
  let scale = 1.045 + 0.05 * q;          // دفع بطيء للداخل
  let tx = Math.sin(scene.visualSeed * 1.7) * 16 * (q - 0.5) * 2;
  let ty = Math.cos(scene.visualSeed * 2.3) * 10 * (q - 0.5) * 2;

  if (scene.type === 'intro') {
    const T = TIMING.intro;
    const push = MX.seg(tLocal, T.cameraPush[0], T.cameraPush[1], MX.easeInOutCubic);
    scale = MX.lerp(1.0, 1.16, push);
    ty = MX.lerp(0, 90, push);           // الكاميرا تتجه نحو مركز الشعار
  } else if (scene.type === 'outro') {
    scale = MX.lerp(1.10, 1.02, MX.seg(tLocal, 0, scene.duration, MX.easeInOutCubic));
    ty = 0;
  } else if (scene.type === 'era') {
    scale = 1.03 + 0.04 * q;
    tx *= 0.5; ty *= 0.5;
  }
  return `translate(${(-tx).toFixed(2)}px, ${(-ty).toFixed(2)}px) scale(${scale.toFixed(4)})`;
}

/* ---------- شريط الضوء الذهبي للانتقالات ---------- */
function renderSweep(el, scene, tLocal) {
  const d = scene.duration;
  const cf = TIMING.crossFade;
  let p = -1;
  if (tLocal < cf) p = tLocal / cf;                       // دخول المشهد
  else if (tLocal > d - cf) p = (d - tLocal) / cf + 1;    // خروج المشهد
  if (p < 0 || p > 2) { el.style.opacity = '0'; return; }
  const bell = MX.bell(p / 2);
  el.style.opacity = (bell * 0.85).toFixed(3);
  const fromLeft = (tLocal > d - cf) ? 1 : 0;             // اتجاه معاكس للخروج
  const x = MX.lerp(-460, 1340, fromLeft ? 1 - p / 2 : p / 2);
  el.style.transform = `translateX(${x.toFixed(1)}px) rotate(${fromLeft ? -8 : 8}deg)`;
}

/* ---------- حبيبات الفيلم (إزاحة حتمية بالزمن) ---------- */
function renderGrain(el, t) {
  const step = Math.floor(t / 55) % 7;
  el.style.transform = `translate(${(step * 37 - 111).toFixed(0)}px, ${(step * 53 - 159).toFixed(0)}px)`;
}

/* ---------- إيجاد المشهد النشط ---------- */
function sceneAt(t) {
  for (let i = 0; i < TIMELINE.length; i++) {
    const s = TIMELINE[i];
    if (t < s.end || i === TIMELINE.length - 1) return s;
  }
  return TIMELINE[TIMELINE.length - 1];
}
