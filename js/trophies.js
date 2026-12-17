/* ==========================================================================
   js/trophies.js
   كؤوس ذهبية رمزية (SVG) — تصميم رمزي لكل مسابقة بظلّ مختلف يميزها.
   ملاحظة صريحة: هذه تصاميم رمزية تقريبية وليست صورًا رسمية لكؤوس البطولات،
   ويظهر اسم البطولة دائمًا بجوار كأسها حتى لا يحدث أي التباس.
   ========================================================================== */

'use strict';

/* خريطة اسم البطولة (كما في zamalek_timeline.json حرفيًا) → نوع الكأس الرمزي */
const TROPHY_MAP = {
  'كأس السلطان حسين': 'sultan',
  'كأس مصر': 'egyptcup',
  'دوري منطقة القاهرة': 'cairo',
  'الدوري المصري': 'league',
  'دوري أبطال إفريقيا': 'ucl',
  'كأس الكونفدرالية الإفريقية': 'confed',
  'كأس السوبر الإفريقي': 'cafsuper',
  'كأس السوبر المصري': 'egsuper',
  'كأس الكؤوس الإفريقية': 'cupwinners',
  'كأس الأفروآسيوية': 'afroasian',
  'البطولة العربية للأندية': 'arab',
  'كأس السوبر المصري السعودي': 'saegsuper',
};

/* عناصر مشتركة */
const TG = 'url(#tg)';       // تدرج ذهبي رئيسي
const TG_HI = 'url(#tgHi)';  // إضاءة علوية
const TG_DK = 'url(#tgDk)';  // ذهبي غامق
const EDGE = 'rgba(255,244,214,.5)';
const RED = '#c32027';

function starPoints(cx, cy, rOut, rIn, rot = -90) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (rot + i * 36) * Math.PI / 180;
    pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
  }
  return pts.join(' ');
}

function football(cx, cy, r) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="${TG_DK}"/>
    <path d="M${cx - r * 0.34},${cy} L${cx - r},${cy}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>
    <path d="M${cx + r * 0.34},${cy} L${cx + r},${cy}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>
    <path d="M${cx - r * 0.24},${cy - r * 0.28} L${cx - r * 0.62},${cy - r * 0.74}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>
    <path d="M${cx + r * 0.24},${cy - r * 0.28} L${cx + r * 0.62},${cy - r * 0.74}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>
    <path d="M${cx - r * 0.24},${cy + r * 0.28} L${cx - r * 0.62},${cy + r * 0.74}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>
    <path d="M${cx + r * 0.24},${cy + r * 0.28} L${cx + r * 0.62},${cy + r * 0.74}" stroke="${TG_DK}" stroke-width="2.4" fill="none"/>`;
}

/* ---------- الأشكال الاثنا عشر ---------- */
const TROPHY_SHAPES = {
  /* كأس السلطان حسين — كأس طويل أنيق بقبو رفيع وذراعين منحنيين */
  sultan: () => `
    <ellipse cx="110" cy="26" rx="9" ry="9" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <path d="M74,44 C74,92 86,108 106,114 L114,114 C134,108 146,92 146,44 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="44" rx="36" ry="8" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M74,52 C42,52 36,88 62,100" fill="none" stroke="${TG}" stroke-width="8" stroke-linecap="round"/>
    <path d="M146,52 C178,52 184,88 158,100" fill="none" stroke="${TG}" stroke-width="8" stroke-linecap="round"/>
    <rect x="88" y="62" width="44" height="11" rx="4" fill="${RED}" opacity=".9"/>
    <path d="M104,114 L100,142 L120,142 L116,114 Z" fill="${TG_DK}"/>
    <ellipse cx="110" cy="150" rx="17" ry="6" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <path d="M86,160 L134,160 L144,200 L76,200 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <rect x="64" y="202" width="92" height="14" rx="5" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <ellipse cx="110" cy="60" rx="24" ry="7" fill="rgba(255,255,255,.35)"/>`,

  /* كأس مصر — كأس واسع بذراعين كبيرين وقاعدة مدرّجة */
  egyptcup: () => `
    <path d="M50,48 C52,106 76,128 104,132 L116,132 C144,128 168,106 170,48 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="48" rx="60" ry="10" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M50,58 C12,60 8,104 46,112" fill="none" stroke="${TG}" stroke-width="9" stroke-linecap="round"/>
    <path d="M170,58 C208,60 212,104 174,112" fill="none" stroke="${TG}" stroke-width="9" stroke-linecap="round"/>
    <rect x="84" y="66" width="52" height="12" rx="4" fill="${RED}" opacity=".9"/>
    <path d="M104,132 L98,152 L122,152 L116,132 Z" fill="${TG_DK}"/>
    <rect x="78" y="154" width="64" height="13" rx="4" fill="${TG}"/>
    <rect x="62" y="169" width="96" height="15" rx="5" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="48" y="186" width="124" height="14" rx="6" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <ellipse cx="110" cy="66" rx="32" ry="8" fill="rgba(255,255,255,.32)"/>`,

  /* دوري منطقة القاهرة — درع سداسي بنجمة وقوس داخلي */
  cairo: () => `
    <polygon points="${starPoints(110, 26, 16, 6.6)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <path d="M110,40 L164,64 L164,148 C164,190 142,214 110,226 C78,214 56,190 56,148 L56,64 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M110,56 L148,73 L148,146 C148,178 132,198 110,208 C88,198 72,178 72,146 L72,73 Z" fill="none" stroke="rgba(255,244,214,.55)" stroke-width="2.4"/>
    <path d="M78,120 C90,132 130,132 142,120 L142,140 C128,150 92,150 78,140 Z" fill="${TG_DK}"/>
    <polygon points="${starPoints(110, 106, 22, 9)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="88" y="152" width="44" height="10" rx="4" fill="${RED}" opacity=".9"/>
    <ellipse cx="92" cy="84" rx="9" ry="18" fill="rgba(255,255,255,.3)" transform="rotate(-18 92 84)"/>`,

  /* الدوري المصري — درع مستقيم بشريط أحمر ونجمتان */
  league: () => `
    <path d="M110,28 C136,42 156,46 174,46 L174,126 C174,184 148,218 110,234 C72,218 46,184 46,126 L46,46 C64,46 84,42 110,28 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M110,44 C130,54 146,58 160,58 L160,124 C160,172 140,200 110,214 C80,200 60,172 60,124 L60,58 C74,58 90,54 110,44 Z" fill="none" stroke="rgba(255,244,214,.5)" stroke-width="2.2"/>
    <rect x="58" y="118" width="104" height="20" rx="5" fill="${RED}" stroke="rgba(255,244,214,.6)" stroke-width="1.6"/>
    <polygon points="${starPoints(110, 92, 24, 10)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <polygon points="${starPoints(110, 162, 17, 7)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.4"/>
    <ellipse cx="88" cy="70" rx="8" ry="20" fill="rgba(255,255,255,.3)" transform="rotate(-14 88 70)"/>`,

  /* دوري أبطال إفريقيا — نجمة كبيرة تحمل كرة على قاعدة */
  ucl: () => `
    <polygon points="${starPoints(110, 118, 88, 36)}" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <polygon points="${starPoints(110, 118, 62, 25)}" fill="${TG_DK}" opacity=".55"/>
    ${football(110, 118, 27)}
    <path d="M88,208 L132,208 L142,232 L78,232 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <rect x="66" y="234" width="88" height="12" rx="4" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="92" y="178" width="36" height="10" rx="4" fill="${RED}" opacity=".9"/>`,

  /* كأس الكونفدرالية الإفريقية — شارة دائرية بأغصان غار وكرة */
  confed: () => `
    <circle cx="110" cy="112" r="88" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <circle cx="110" cy="112" r="72" fill="none" stroke="rgba(255,244,214,.5)" stroke-width="2.2"/>
    ${football(110, 112, 30)}
    <path d="M46,158 C58,182 82,196 104,198" fill="none" stroke="${TG_DK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M174,158 C162,182 138,196 116,198" fill="none" stroke="${TG_DK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="58" cy="166" rx="10" ry="5" fill="${TG_HI}" transform="rotate(-52 58 166)"/>
    <ellipse cx="70" cy="182" rx="10" ry="5" fill="${TG_HI}" transform="rotate(-30 70 182)"/>
    <ellipse cx="86" cy="192" rx="10" ry="5" fill="${TG_HI}" transform="rotate(-10 86 192)"/>
    <ellipse cx="162" cy="166" rx="10" ry="5" fill="${TG_HI}" transform="rotate(52 162 166)"/>
    <ellipse cx="150" cy="182" rx="10" ry="5" fill="${TG_HI}" transform="rotate(30 150 182)"/>
    <ellipse cx="134" cy="192" rx="10" ry="5" fill="${TG_HI}" transform="rotate(10 134 192)"/>
    <path d="M74,226 L146,226 L154,246 L66,246 Z" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="86" y="196" width="48" height="10" rx="4" fill="${RED}" opacity=".9"/>`,

  /* كأس السوبر الإفريقي — صحن فضائي واسع على قاعدة (طبق التقديم) */
  cafsuper: () => `
    <ellipse cx="110" cy="106" rx="92" ry="26" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="106" rx="72" ry="17" fill="${TG}" stroke="rgba(255,244,214,.5)" stroke-width="1.6"/>
    <polygon points="${starPoints(110, 104, 13, 5.5)}" fill="${TG_DK}"/>
    <path d="M28,116 C40,146 72,160 110,160 C148,160 180,146 192,116 L186,130 C170,152 144,164 110,164 C76,164 50,152 34,130 Z" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <path d="M96,164 L124,164 L120,196 L100,196 Z" fill="${TG}"/>
    <rect x="70" y="196" width="80" height="13" rx="4" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="56" y="212" width="108" height="14" rx="6" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="92" y="132" width="36" height="9" rx="3.5" fill="${RED}" opacity=".9"/>`,

  /* كأس السوبر المصري — كأس قصير عريض بقاعدة قوية وشريط */
  egsuper: () => `
    <path d="M54,70 C58,116 82,132 104,136 L116,136 C138,132 162,116 166,70 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="70" rx="56" ry="9" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M54,80 C26,84 24,112 48,118" fill="none" stroke="${TG}" stroke-width="8" stroke-linecap="round"/>
    <path d="M166,80 C194,84 196,112 172,118" fill="none" stroke="${TG}" stroke-width="8" stroke-linecap="round"/>
    <rect x="82" y="86" width="56" height="12" rx="4" fill="${RED}" opacity=".9"/>
    <polygon points="${starPoints(110, 118, 12, 5)}" fill="${TG_HI}"/>
    <path d="M104,136 L100,158 L120,158 L116,136 Z" fill="${TG_DK}"/>
    <rect x="70" y="160" width="80" height="14" rx="4" fill="${TG}"/>
    <rect x="54" y="176" width="112" height="16" rx="6" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <ellipse cx="110" cy="88" rx="30" ry="7" fill="rgba(255,255,255,.3)"/>`,

  /* كأس الكؤوس الإفريقية — كأس بحلقة ذهبية وشريطين متدليين */
  cupwinners: () => `
    <ellipse cx="110" cy="30" rx="8" ry="8" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <path d="M72,48 C72,94 86,110 106,116 L114,116 C134,110 148,94 148,48 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="48" rx="38" ry="8" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <path d="M72,56 C42,56 36,90 60,102" fill="none" stroke="${TG}" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M148,56 C178,56 184,90 160,102" fill="none" stroke="${TG}" stroke-width="7.5" stroke-linecap="round"/>
    <rect x="90" y="66" width="40" height="10" rx="4" fill="${RED}" opacity=".9"/>
    <path d="M105,116 L101,140 L119,140 L115,116 Z" fill="${TG_DK}"/>
    <circle cx="110" cy="152" r="15" fill="none" stroke="${TG_HI}" stroke-width="7"/>
    <path d="M98,166 L80,224 L100,216 L106,230 L120,230 L112,214 L128,220 Z" fill="${RED}" opacity=".95"/>
    <path d="M122,166 L142,222 L122,214 Z" fill="${TG_DK}" opacity=".95"/>
    <path d="M84,236 L136,236 L146,258 L74,258 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>`,

  /* كأس الأفروآسيوية — قارة/kرة: كرة فوق كرة أرضية بخطوط طولية */
  afroasian: () => `
    <circle cx="110" cy="34" r="17" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.6"/>
    <circle cx="110" cy="34" r="6.4" fill="${TG_DK}"/>
    <circle cx="110" cy="128" r="80" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="128" rx="34" ry="80" fill="none" stroke="rgba(255,244,214,.55)" stroke-width="2.2"/>
    <ellipse cx="110" cy="128" rx="64" ry="80" fill="none" stroke="rgba(255,244,214,.4)" stroke-width="1.8"/>
    <path d="M30,128 L190,128" stroke="rgba(255,244,214,.55)" stroke-width="2.2"/>
    <path d="M38,96 C70,84 150,84 182,96" fill="none" stroke="rgba(255,244,214,.4)" stroke-width="1.8"/>
    <path d="M38,160 C70,172 150,172 182,160" fill="none" stroke="rgba(255,244,214,.4)" stroke-width="1.8"/>
    <rect x="92" y="130" width="36" height="9" rx="3.5" fill="${RED}" opacity=".9"/>
    <path d="M86,214 L134,214 L144,238 L76,238 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <rect x="64" y="240" width="92" height="13" rx="5" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>`,

  /* البطولة العربية للأندية — قوس عربي بمئذنتين وكرة */
  arab: () => `
    <path d="M62,196 C62,112 84,72 110,72 C136,72 158,112 158,196 L140,196 C140,126 128,96 110,96 C92,96 80,126 80,196 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    ${football(110, 140, 24)}
    <circle cx="58" cy="60" r="9" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="54" y="68" width="8" height="52" rx="3" fill="${TG_DK}"/>
    <circle cx="162" cy="60" r="9" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="158" y="68" width="8" height="52" rx="3" fill="${TG_DK}"/>
    <path d="M96,74 L110,54 L124,74 Z" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.4"/>
    <rect x="88" y="104" width="44" height="9" rx="3.5" fill="${RED}" opacity=".9"/>
    <rect x="60" y="196" width="100" height="14" rx="4" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <rect x="46" y="212" width="128" height="14" rx="6" fill="${TG_DK}" stroke="${EDGE}" stroke-width="1.5"/>`,

  /* كأس السوبر المصري السعودي — كأس بحلقتين متشابكتين ونجمتين (بلدان) */
  saegsuper: () => `
    <polygon points="${starPoints(84, 34, 13, 5.5)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.3"/>
    <polygon points="${starPoints(136, 34, 13, 5.5)}" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.3"/>
    <path d="M62,54 C64,100 84,118 104,123 L116,123 C136,118 156,100 158,54 Z" fill="${TG}" stroke="${EDGE}" stroke-width="2"/>
    <ellipse cx="110" cy="54" rx="48" ry="9" fill="${TG_HI}" stroke="${EDGE}" stroke-width="2"/>
    <circle cx="94" cy="86" r="17" fill="none" stroke="${TG_HI}" stroke-width="6"/>
    <circle cx="126" cy="86" r="17" fill="none" stroke="${RED}" stroke-width="5"/>
    <path d="M104,123 L100,146 L120,146 L116,123 Z" fill="${TG_DK}"/>
    <rect x="72" y="148" width="76" height="14" rx="4" fill="${TG}"/>
    <rect x="56" y="164" width="108" height="16" rx="6" fill="${TG_HI}" stroke="${EDGE}" stroke-width="1.5"/>
    <ellipse cx="110" cy="72" rx="26" ry="7" fill="rgba(255,255,255,.3)"/>`,
};

/* إرجاع SVG الكأس الرمزي باسم البطولة (مع رجوع آمن لشكل عام إن ورد اسم غير معروف) */
function trophySvgFor(title) {
  const kind = TROPHY_MAP[title] || 'league';
  const inner = (TROPHY_SHAPES[kind] || TROPHY_SHAPES.league)();
  return `<svg viewBox="0 0 220 280" width="220" height="280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}
