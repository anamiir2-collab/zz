/* ==========================================================================
   js/scenes.js
   بناء مشاهد DOM مرة واحدة عند الإقلاع + دوال رسم حتمية بالزمن:
   كل إطار = دالة في (الزمن المحلي للمشهد) فقط — لا transition ولا CSS animation
   داخل محتوى الفيديو، حتى يتطابق التصدير إطارًا بإطار مع المعاينة.
   ========================================================================== */

'use strict';

const LOGO_SRC = 'assets/zamalek_official_logo.svg';

function el(tag, className, html) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function makeLogo(className) {
  const img = el('img', className);
  img.src = LOGO_SRC;
  img.alt = 'شعار نادي الزمالك الرسمي';
  img.draggable = false;
  return img;
}

/* ---------- بناء المشاهد ---------- */
const SceneBuilder = {
  intro(scene) {
    const root = el('div', 'scene sc-intro');
    const logoWrap = el('div', 'in-logo-wrap');
    const glow = el('div', 'in-logo-glow');
    const ring = el('div', 'in-ring');
    const logo = makeLogo('in-logo');
    logoWrap.append(glow, ring, logo);

    const titleBlock = el('div', 'in-title-block');
    const title = el('div', 'in-title', scene.titleAr);
    const rule = el('div', 'in-rule');
    const sub = el('div', 'in-sub', 'ZAMALEK&nbsp;HISTORY');
    titleBlock.append(title, rule, sub);

    root.append(logoWrap, titleBlock);
    scene.parts = { glow, ring, logo, titleBlock, title, rule, sub };
    return root;
  },

  era(scene) {
    const root = el('div', 'scene sc-era');
    const logoWrap = el('div', 'era-logo-wrap');
    const glow = el('div', 'era-logo-glow');
    const logo = makeLogo('era-logo');
    logoWrap.append(glow, logo);

    const title = el('div', 'era-title', scene.era.title_ar);
    const rule = el('div', 'era-rule');
    const range = el('div', 'era-range', `${scene.era.from} — ${scene.era.to}`);
    const tag = el('div', 'era-tag', 'المرحلة التالية من الرحلة');
    root.append(logoWrap, title, rule, range, tag);
    scene.parts = { glow, logo, title, rule, range, tag };
    return root;
  },

  year(scene) {
    const root = el('div', 'scene sc-year');
    const eraTag = el('div', 'yr-era-tag', scene.eraTitle);
    const counter = el('div', 'yr-counter');
    const year = el('div', 'yr-year', String(scene.year));
    const under = el('div', 'yr-year-under');

    const zone = el('div', 'yr-trophy-zone');
    const items = scene.titles.map((t) => {
      const item = el('div', 'yr-trophy-item');
      item.innerHTML =
        `<div class="trophy-glow"></div>` +
        `<div class="trophy-svg">${trophySvgFor(t)}</div>` +
        `<div class="trophy-shine"></div>` +
        `<img class="trophy-mirror" src="${trophyMirrorData(t)}" alt="">`;
      return item;
    });
    items.forEach((i) => zone.append(i));

    const names = scene.titles.map((t) => el('div', 'yr-name-item', t));
    const totalTitles = scene.totalTitles;
    const chips = scene.titles.map((t) => el('div', 'yr-chip', t));
    const chipsRow = el('div', 'yr-chips');
    chips.forEach((c) => chipsRow.append(c));

    const journey = el('div', 'yr-journey', '<i></i>');

    root.append(eraTag, counter, year, under, zone, ...names, chipsRow, journey);
    scene.parts = { eraTag, counter, year, under, zone, items, names, chips, chipsRow, journeyFill: journey.firstElementChild };
    scene._counterText = '';
    scene._chipState = chips.map(() => false);
    return root;
  },

  outro(scene) {
    const root = el('div', 'scene sc-outro');
    const year = el('div', 'out-year', String(scene.lastYear.year));
    const lastName = el('div', 'out-last-name', scene.lastYear.titles[scene.lastYear.titles.length - 1]);

    const logoWrap = el('div', 'out-logo-wrap');
    const glow = el('div', 'out-logo-glow');
    const logo = makeLogo('out-logo');
    logoWrap.append(glow, logo);

    const line = el('div', 'out-line', scene.closingLine + '<div class="out-rule"></div>');
    const brand = el('div', 'out-brand', 'ZAMALEK&nbsp;HISTORY');
    root.append(year, lastName, logoWrap, line, brand);
    scene.parts = { year, lastName, glow, logo, line, brand };
    return root;
  },
};

/* انعكاس الكأس: نعيد استخدام نفس الـSVG عبر رابط بيانات حتى يظهر معكوسًا بطبقة مستقلة */
const _mirrorCache = {};
function trophyMirrorData(title) {
  if (_mirrorCache[title]) return _mirrorCache[title];
  const svg = trophySvgFor(title);
  const url = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  _mirrorCache[title] = url;
  return url;
}

/* ---------- دوال الرسم ---------- */
const SceneRender = {
  /* يُطبَّق على جذر المشهد عند الخروج المشترك */
  rootOut(scene, tLocal, window) {
    const p = MX.seg(tLocal, window[0], window[1], MX.easeInOutCubic);
    if (p <= 0) return '';
    return `opacity:${(1 - p).toFixed(3)}; filter:blur(${(p * 14).toFixed(1)}px); transform:scale(${(1 + p * 0.08).toFixed(4)})`;
  },

  intro(scene, t) {
    const T = TIMING.intro;
    const P = scene.parts;
    const li = MX.seg(t, T.lightsIn[0], T.lightsIn[1], MX.easeOutCubic);

    const logoP = MX.seg(t, T.logoIn[0], T.logoIn[1], MX.easeOutCubic);
    const shift = MX.seg(t, T.logoShift[0], T.logoShift[1], MX.easeInOutCubic);
    P.logo.style.opacity = logoP.toFixed(3);
    P.logo.style.filter = `blur(${((1 - logoP) * 14).toFixed(1)}px) drop-shadow(0 24px 60px rgba(0,0,0,.65))`;
    P.logo.style.transform = `translate(-50%, calc(-50% - ${(shift * 150).toFixed(1)}px)) scale(${MX.lerp(0.84, 1, logoP).toFixed(4)})`;
    P.glow.style.opacity = logoP.toFixed(3);
    P.glow.style.transform = `translateY(${(-shift * 150).toFixed(1)}px) scale(${MX.lerp(1.25, 1, logoP).toFixed(4)})`;

    const ringP = MX.seg(t, T.ringIn[0], T.ringIn[1], MX.easeOutBack);
    P.ring.style.opacity = ringP.toFixed(3);
    P.ring.style.transform = `scale(${(MX.lerp(1.3, 1, ringP) + Math.sin(t / 320) * 0.008).toFixed(4)})`;

    const titleP = MX.seg(t, T.titleIn[0], T.titleIn[1], MX.easeOutCubic);
    P.titleBlock.style.opacity = titleP.toFixed(3);
    P.titleBlock.style.transform = `translateY(${((1 - titleP) * 70).toFixed(1)}px)`;
    P.titleBlock.style.filter = `blur(${((1 - titleP) * 10).toFixed(1)}px)`;
    const ruleP = MX.seg(t, T.titleIn[0] + 160, T.titleIn[1] + 160, MX.easeOutCubic);
    P.rule.style.transform = `scaleX(${ruleP.toFixed(4)})`;
    P.rule.style.opacity = ruleP.toFixed(3);
    const subP = MX.seg(t, T.subIn[0], T.subIn[1], MX.easeOutCubic);
    P.sub.style.opacity = subP.toFixed(3);
    P.sub.style.transform = `translateY(${((1 - subP) * 40).toFixed(1)}px)`;

    scene.el.style.opacity = (MX.lerp(1, 0, MX.seg(t, T.out[0], T.out[1], MX.easeInOutCubic)) * MX.lerp(0, 1, MX.seg(t, 0, 300, MX.easeOutCubic))).toFixed(3);
    return li; // لإضاءة الخلفية
  },

  era(scene, t) {
    const T = TIMING.era;
    const P = scene.parts;
    const logoP = MX.seg(t, T.logoIn[0], T.logoIn[1], MX.easeOutCubic);
    P.logo.style.opacity = logoP.toFixed(3);
    P.logo.style.transform = `scale(${MX.lerp(0.8, 1, logoP).toFixed(4)}) translateY(${((1 - logoP) * 30).toFixed(1)}px)`;
    P.logo.style.filter = `blur(${((1 - logoP) * 10).toFixed(1)}px) drop-shadow(0 18px 44px rgba(0,0,0,.6))`;
    P.glow.style.opacity = logoP.toFixed(3);

    const titleP = MX.seg(t, T.titleIn[0], T.titleIn[1], MX.easeOutCubic);
    P.title.style.opacity = titleP.toFixed(3);
    P.title.style.transform = `translateY(${((1 - titleP) * 60).toFixed(1)}px)`;
    P.title.style.filter = `blur(${((1 - titleP) * 8).toFixed(1)}px)`;

    const ruleP = MX.seg(t, T.ruleIn[0], T.ruleIn[1], MX.easeOutCubic);
    P.rule.style.transform = `scaleX(${ruleP.toFixed(4)})`;
    P.rule.style.opacity = ruleP.toFixed(3);

    const rangeP = MX.seg(t, T.rangeIn[0], T.rangeIn[1], MX.easeOutCubic);
    P.range.style.opacity = rangeP.toFixed(3);
    P.range.style.transform = `translateY(${((1 - rangeP) * 40).toFixed(1)}px)`;

    const tagP = MX.seg(t, T.tagIn[0], T.tagIn[1]);
    P.tag.style.opacity = tagP.toFixed(3);

    scene.el.style.opacity = (MX.lerp(1, 0, MX.seg(t, T.out[0], T.out[1], MX.easeInOutCubic)) * MX.lerp(0, 1, MX.seg(t, 0, 300, MX.easeOutCubic))).toFixed(3);
    return logoP;
  },

  year(scene, t) {
    const Y = TIMING.year;
    const P = scene.parts;
    const outStart = scene.duration - Y.out;

    const eraP = MX.seg(t, Y.eraTagIn[0], Y.eraTagIn[1], MX.easeOutCubic);
    P.eraTag.style.opacity = eraP.toFixed(3);
    P.eraTag.style.transform = `translateY(${((1 - eraP) * -26).toFixed(1)}px)`;

    const counterP = MX.seg(t, Y.counterIn[0], Y.counterIn[1], MX.easeOutCubic);
    P.counter.style.opacity = counterP.toFixed(3);
    P.counter.style.transform = `translateX(-50%) translateY(${((1 - counterP) * 26).toFixed(1)}px)`;

    const yearP = MX.seg(t, Y.yearIn[0], Y.yearIn[1], MX.easeOutQuint);
    P.year.style.opacity = yearP.toFixed(3);
    P.year.style.transform = `scale(${MX.lerp(1.32, 1, yearP).toFixed(4)})`;
    P.year.style.filter = `blur(${((1 - yearP) * 16).toFixed(1)}px) drop-shadow(0 16px 46px rgba(0,0,0,.75)) drop-shadow(0 0 26px rgba(212,175,55,.25))`;

    const underP = MX.seg(t, Y.underIn[0], Y.underIn[1], MX.easeOutCubic);
    P.under.style.opacity = underP.toFixed(3);
    P.under.style.transform = `scaleX(${underP.toFixed(4)})`;

    /* الكأس النشط: آخر لقب دخل وبقي مرئيًا */
    let active = -1;
    for (let i = 0; i < scene.windows.length; i++) {
      if (t >= scene.windows[i].inStart) active = i;
    }

    for (let i = 0; i < scene.windows.length; i++) {
      const w = scene.windows[i];
      const item = P.items[i];
      const name = P.names[i];

      if (t < w.inStart) {
        item.style.opacity = '0';
        name.style.opacity = '0';
        item.style.visibility = 'hidden';
        name.style.visibility = 'hidden';
        continue;
      }
      item.style.visibility = 'visible';
      name.style.visibility = 'visible';

      const inP = MX.seg(t, w.inStart, w.inEnd, MX.easeOutBack);
      /* إخفاء اللقب السابق عند دخول التالي */
      let fadeOutP = 0;
      if (i < scene.windows.length - 1) {
        fadeOutP = MX.seg(t, scene.windows[i + 1].inStart, scene.windows[i + 1].inStart + 260, MX.easeInOutCubic);
      }
      const op = inP * (1 - fadeOutP);

      const bob = -10 * Math.sin((t - w.inStart) / 520); // ارتفاع بسيط مستمر
      item.style.opacity = op.toFixed(3);
      item.style.transform = `translateY(${((1 - inP) * 140 + bob * inP).toFixed(1)}px) scale(${MX.lerp(0.72, 1, inP).toFixed(4)})`;

      const glowEl = item.querySelector('.trophy-glow');
      const shineEl = item.querySelector('.trophy-shine');
      const mirrorEl = item.querySelector('.trophy-mirror');
      glowEl.style.opacity = (inP * 0.9 * (1 - fadeOutP)).toFixed(3);
      mirrorEl.style.opacity = (inP * 0.16 * (1 - fadeOutP)).toFixed(3);

      const shineP = MX.seg(inP, Y.shineAt, Math.min(1, Y.shineAt + 0.45), MX.easeInOutCubic);
      if (shineP > 0 && shineP < 1) {
        shineEl.style.opacity = MX.bell(shineP).toFixed(3);
        shineEl.style.transform = `translateX(${MX.lerp(-140, 520, shineP).toFixed(1)}px)`;
      } else {
        shineEl.style.opacity = '0';
      }

      const nameP = MX.seg(t, w.inStart + 110, w.inEnd + 110, MX.easeOutCubic);
      name.style.opacity = (nameP * (1 - fadeOutP)).toFixed(3);
      name.style.transform = `translateY(${((1 - nameP) * 60).toFixed(1)}px)`;
      name.style.filter = `blur(${((1 - nameP) * 8).toFixed(1)}px)`;
    }

    /* شرائح الأسماء أسفل المشهد — كل اسم يظهر مع لقبه ويبقى واضحًا */
    for (let i = 0; i < P.chips.length; i++) {
      const on = t >= scene.windows[i].inStart;
      const chip = P.chips[i];
      const chipP = MX.seg(t, scene.windows[i].inStart, scene.windows[i].inStart + 320, MX.easeOutCubic);
      chip.style.opacity = chipP.toFixed(3);
      chip.style.transform = `translateY(${((1 - chipP) * 30).toFixed(1)}px)`;
      if (on !== scene._chipState[i]) {
        chip.classList.toggle('on', on);
        scene._chipState[i] = on;
      }
    }

    /* عداد الألقاب */
    const shown = scene.counterFrom + (active >= 0 ? active + 1 : 0);
    if (shown > 0) {
      const txt = `اللقب <b>${shown}</b> من <b>${scene.totalTitles}</b>`;
      if (txt !== scene._counterText) { P.counter.innerHTML = txt; scene._counterText = txt; }
    }
    P.journeyFill.style.width = ((shown / scene.totalTitles) * 100).toFixed(2) + '%';

    scene.el.style.opacity = (MX.lerp(1, 0, MX.seg(t, outStart, scene.duration, MX.easeInOutCubic)) * MX.lerp(0, 1, MX.seg(t, 0, 300, MX.easeOutCubic))).toFixed(3);
    return active;
  },

  outro(scene, t) {
    const T = TIMING.outro;
    const P = scene.parts;

    const yIn = MX.seg(t, T.yearIn[0], T.yearIn[1], MX.easeOutQuint);
    const yOut = MX.seg(t, T.yearOut[0], T.yearOut[1], MX.easeInOutCubic);
    P.year.style.opacity = (yIn * (1 - yOut)).toFixed(3);
    P.year.style.transform = `scale(${(MX.lerp(1.4, 1, yIn) * MX.lerp(1, 0.6, yOut)).toFixed(4)}) translateY(${(-yOut * 150).toFixed(1)}px)`;
    P.year.style.filter = `blur(${((1 - yIn) * 14 + yOut * 10).toFixed(1)}px)`;
    P.lastName.style.opacity = (MX.seg(t, T.lastNameIn[0], T.lastNameIn[1], MX.easeOutCubic) * (1 - yOut)).toFixed(3);

    const logoP = MX.seg(t, T.logoIn[0], T.logoIn[1], MX.easeOutBack);
    P.logo.style.opacity = logoP.toFixed(3);
    P.logo.style.transform = `translate(-50%, -50%) scale(${MX.lerp(0.7, 1, MX.clamp(logoP, 0, 1)).toFixed(4)})`;
    P.logo.style.filter = `blur(${(Math.max(0, 1 - logoP) * 12).toFixed(1)}px) drop-shadow(0 22px 56px rgba(0,0,0,.65))`;
    P.glow.style.opacity = logoP.toFixed(3);

    const lineP = MX.seg(t, T.lineIn[0], T.lineIn[1], MX.easeOutCubic);
    P.line.style.opacity = lineP.toFixed(3);
    P.line.style.transform = `translateY(${((1 - lineP) * 60).toFixed(1)}px)`;
    P.line.style.filter = `blur(${((1 - lineP) * 8).toFixed(1)}px)`;
    const ruleEl = P.line.querySelector('.out-rule');
    if (ruleEl) ruleEl.style.transform = `scaleX(${MX.seg(t, T.lineIn[0] + 200, T.lineIn[1] + 200, MX.easeOutCubic).toFixed(4)})`;

    P.brand.style.opacity = MX.seg(t, T.brandIn[0], T.brandIn[1]).toFixed(3);

    const fade = 1 - MX.seg(t, T.fadeEnd[0], T.fadeEnd[1], MX.easeInOutCubic);
    scene.el.style.opacity = (fade * MX.lerp(0, 1, MX.seg(t, 0, 300, MX.easeOutCubic))).toFixed(3);
    return fade; // يُستخدم لإخفات الجسيمات والإضاءات
  },
};
