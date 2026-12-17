/* ==========================================================================
   js/timeline.js
   المصدر الوحيد لكل توقيتات المشاهد والحركات — كل القيم بالمللي ثانية.
   عدِّل TIMING فقط، وتُبنى مصفوفة TIMELINE تلقائيًا منه عند تحميل البيانات.
   لا توجد أي مدد زمنية ثابتة في أي ملف آخر.
   ========================================================================== */

'use strict';

/* ---------- كل التوقيتات في مكان واحد ---------- */
const TIMING = {
  exportFps: 30,            // معدل الإطارات الثابت عند التصدير عبر export.js

  /* المشهد الافتتاحي */
  intro: {
    duration: 9000,         // مدة الافتتاحية كاملة
    lightsIn: [0, 1800],    // دخول الإضاءات الحمراء/البيضاء/الذهبية
    logoIn: [1000, 3200],   // ظهور شعار الزمالك الرسمي
    ringIn: [1900, 3600],   // الحلقة الذهبية حول الشعار
    cameraPush: [2200, 6400], // اقتراب الكاميرا تدريجيًا ناحية الشعار
    logoShift: [6000, 7400], // انزلاق الشعار للأعلى عند ظهور العبارة
    titleIn: [6100, 7600],  // ظهور: رحلة بطولات نادي الزمالك عبر التاريخ
    subIn: [6700, 8200],    // ظهور: ZAMALEK HISTORY
    out: [8300, 9000],      // خروج سينمائي
  },

  /* بطاقة المرحلة التاريخية (تظهر عند بداية كل حقبة — وفيها الشعار) */
  era: {
    duration: 4600,
    logoIn: [150, 1050],
    titleIn: [550, 1500],
    ruleIn: [950, 1750],
    rangeIn: [1150, 1900],
    tagIn: [1500, 2200],
    out: [3900, 4600],
  },

  /* مشهد السنة الواحدة */
  year: {
    base: 3200,        // مدة سنة تحتوي لقبًا واحدًا
    extraEach: 800,    // يُضاف لكل لقب إضافي في السنة نفسها
    yearIn: [0, 700],        // دخول الرقم الضخم للسنة
    eraTagIn: [120, 620],    // دخول اسم المرحلة
    counterIn: [220, 720],   // دخول عداد الألقاب
    underIn: [520, 1000],    // الخط الذهبي تحت السنة
    firstTrophy: 950,        // لحظة بدء ظهور أول لقب
    trophyIn: 600,           // مدة دخول الكأس واسم البطولة
    lastHold: 800,           // أقل مدة بقاء لآخر لقب قبل الخروج
    out: 650,                // نافذة الخروج السينمائي في نهاية المشهد
    shineAt: 0.55,           // موضع انعكاس الضوء على الكأس ضمن دخوله (0..1)
  },

  /* المشهد الختامي */
  outro: {
    duration: 9500,
    yearIn: [100, 1300],     // ظهور آخر سنة (2025)
    lastNameIn: [700, 1800], // ظهور اسم آخر بطولة
    yearOut: [2200, 3100],   // انصراف السنة لصالح الشعار
    logoIn: [2400, 4200],    // ظهور شعار الزمالك الرسمي
    lineIn: [4700, 6700],    // العبارة الختامية
    brandIn: [6900, 7800],   // ZAMALEK HISTORY
    fadeEnd: [8200, 9500],   // خفوت هادئ إلى الأسود
  },

  crossFade: 350,  // تلاشٍ متقاطع بين المشاهد المتتالية
};

/* ---------- نوافذ ظهور الألقاب داخل مشهد السنة ---------- */
function yearSceneDuration(nTitles) {
  const Y = TIMING.year;
  return Y.base + (Math.max(0, nTitles - 1)) * Y.extraEach;
}

function trophyWindows(nTitles, sceneDuration) {
  const Y = TIMING.year;
  const outStart = sceneDuration - Y.out;
  const wins = [];
  for (let i = 0; i < nTitles; i++) {
    const s = Y.firstTrophy + i * Y.extraEach;
    wins.push({ inStart: s, inEnd: s + Y.trophyIn, visibleUntil: outStart });
  }
  return wins;
}

/* ---------- بناء مصفوفة TIMELINE من البيانات (مصفوفة واحدة فقط في المشروع) ---------- */
function buildTimeline(data) {
  const TL = [];
  let t = 0;
  const push = (scene) => {
    scene.start = t;
    t += scene.duration;
    scene.end = t;
    TL.push(scene);
  };

  push({ type: 'intro', duration: TIMING.intro.duration });

  const eras = data.meta.eras || [];
  let eraIdx = 0;
  let trophyCounter = 0; // العدد التراكمي للألقاب حتى بداية المشهد

  for (const y of data.years) {
    while (eraIdx < eras.length && y.year === eras[eraIdx].from) {
      push({ type: 'era', era: eras[eraIdx], duration: TIMING.era.duration });
      eraIdx += 1;
    }
    const n = y.titles.length;
    const duration = yearSceneDuration(n);
    push({
      type: 'year',
      year: y.year,
      titles: y.titles,
      windows: trophyWindows(n, duration),
      counterFrom: trophyCounter, // رقم أول لقب في هذه السنة ضمن العد الكلي
      duration,
    });
    trophyCounter += n;
  }

  push({ type: 'outro', duration: TIMING.outro.duration, lastYear: data.years[data.years.length - 1] });
  return TL;
}

/* مصفوفة TIMELINE الوحيدة — تُملأ مرة واحدة من app.js بعد قراءة zamalek_timeline.json */
const TIMELINE = [];
