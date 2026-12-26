/* =========================================================
   DAR TIN — moteur d'actes + logique de la démo
   ---------------------------------------------------------
   Un seul moteur, un seul requestAnimationFrame de lecture :
   la position de scroll donne une progression --sc-p (0 → 1)
   par acte (flow | pin | pan). Le CSS fait le reste.
   ========================================================= */

import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/instrument-sans/wght.css';
import '@fontsource/aref-ruqaa/arabic-400.css';
import '@fontsource/aref-ruqaa/arabic-700.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import './style.css';

import {
  SHOP,
  SIZES,
  GLAZES,
  DEFAULT_GLAZE,
  DEFAULT_SIZE,
  VARIANTS,
  PAGE_META,
  waUrl,
  totalOf,
  recommendSize,
} from './data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const clamp01 = (x) => clamp(x, 0, 1);
const smooth = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};
const mod = (a, n) => ((a % n) + n) % n;

const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduce = reduceMQ.matches;

const state = {
  lang: 'fr',
  sizeId: DEFAULT_SIZE,
  glazeId: DEFAULT_GLAZE,
  qty: 1,
};

const sizeById = (id) => SIZES.find((s) => s.id === id) || SIZES[0];
const glazeById = (id) => GLAZES.find((g) => g.id === id) || GLAZES[0];
const photoOf = (glaze) => `./tajine/${glaze.photo}`;
const openPhotoOf = (glaze) => `./tajine/${glaze.open}`;
const variantIndex = (gid, sid) => VARIANTS.findIndex((v) => v.glaze.id === gid && v.size.id === sid);

/* ---------- textes dynamiques FR / AR ---------- */
const TXT = {
  fr: {
    people: (n) => `${n} personne${n > 1 ? 's' : ''}`,
    appetites: ['Petit appétit', 'Bon appétit', 'Grand appétit'],
    pieces: (n) => `${n} pièce${n > 1 ? 's' : ''}`,
    choose: 'Choisir',
    available: 'Disponible',
    order: 'Commander',
    orderWa: 'Commander sur WhatsApp',
    edit: 'Modifier',
    price: (p) => `${p} DH · Livraison 40 DH`,
    buyName: (g) => `Tajine · ${g}`,
    glazeLab: (g) => `Émail · ${g}`,
    adviseMsg: (glaze) =>
      `Bonjour Dar Tin, j'hésite sur la taille de la tajine ${glaze}. Pouvez-vous me conseiller ?`,
    altClosed: (g) => `Tajine en grès émaillé, émail ${g}, couvercle fermé.`,
    altOpen: (g) => `Tajine en grès émaillé, émail ${g}, couvercle levé au-dessus de la base.`,
  },
  ar: {
    people: (n) => `${n} أشخاص`,
    appetites: ['شهية خفيفة', 'شهية عادية', 'شهية كبيرة'],
    pieces: (n) => `${n} قطعة`,
    choose: 'اختر',
    available: 'متوفر',
    order: 'اطلب',
    orderWa: 'اطلب عبر واتساب',
    edit: 'تعديل',
    price: (p) => `${p} درهم · التوصيل 40 درهم`,
    buyName: (g) => `طاجين · ${g}`,
    glazeLab: (g) => `الطلاء · ${g}`,
    adviseMsg: (glaze) => `مرحباً دار تين، أحتاج نصيحة حول حجم الطاجين ${glaze}.`,
    altClosed: (g) => `طاجين من الخزف الحجري المطلي، طلاء ${g}، الغطاء مغلق.`,
    altOpen: (g) => `طاجين من الخزف الحجري المطلي، طلاء ${g}، الغطاء مرفوع عن القاعدة.`,
  },
};
const t = () => TXT[state.lang];

/* =========================================================
   MOTEUR D'ACTES (flow | pin | pan)
   ========================================================= */
const acts = [];
const progressBar = $('[data-sc-progress]');
let vh = window.innerHeight;
let vw = window.innerWidth;

function splitLines(el) {
  if (el.__scSplit) return el.__scSplit;
  const text = el.textContent;
  if (el.dataset.scKinetic === 'words') {
    el.textContent = '';
    const parts = text.split(/(\s+)/);
    const units = [];
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(part));
        return;
      }
      const mask = document.createElement('span');
      mask.className = 'sc-split';
      const inner = document.createElement('span');
      inner.className = 'sc-split__i';
      inner.textContent = part;
      mask.appendChild(inner);
      el.appendChild(mask);
      units.push(inner);
    });
    el.classList.add('sc-is-split');
    el.__scSplit = units;
    return units;
  }
  const words = text.split(/\s+/).filter(Boolean);
  el.textContent = '';
  const probes = words.map((w, i) => {
    const s = document.createElement('span');
    s.textContent = w;
    el.appendChild(s);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return s;
  });
  const lines = [];
  let cur = null;
  let lastTop = null;
  probes.forEach((s) => {
    const top = s.offsetTop;
    if (lastTop === null || Math.abs(top - lastTop) > 1) {
      cur = [];
      lines.push(cur);
      lastTop = top;
    }
    cur.push(s.textContent);
  });
  el.textContent = '';
  const units = [];
  lines.forEach((ws, li) => {
    const mask = document.createElement('span');
    mask.className = 'sc-split sc-split--line';
    const inner = document.createElement('span');
    inner.className = 'sc-split__i';
    inner.textContent = ws.join(' ');
    mask.appendChild(inner);
    el.appendChild(mask);
    if (li < lines.length - 1) el.appendChild(document.createTextNode(' '));
    units.push(inner);
  });
  el.classList.add('sc-is-split');
  el.__scSplit = units;
  return units;
}

function setupActs() {
  acts.length = 0;
  $$('.sc-stage').forEach((s) => s.classList.remove('sc-stage'));
  applyMurMode();
  $$('[data-sc-act]').forEach((el) => {
    const mode = el.dataset.scAct || 'flow';
    const pinned = mode !== 'flow';
    const act = {
      el,
      mode,
      pinned,
      span: parseFloat(el.dataset.scSpan) || 1.5,
      stage: pinned ? el.querySelector('[data-sc-stage]') : null,
      cues: $$('[data-sc-cue]', el).map((c) => ({
        el: c,
        from: parseFloat((c.dataset.scCue || '0').trim().split(/\s+/)[0]) || 0,
        kinetic: c.dataset.scKinetic || null,
        rise: c.dataset.scRise === '0' ? 0 : 1,
        units: null,
        state: -1,
      })),
      reveals: $$('[data-sc-reveal]', el).map((r) => {
        const at = (r.dataset.scRevealAt || '0 0.5').trim().split(/\s+/).map(parseFloat);
        return { el: r, dir: r.dataset.scReveal || 'up', from: at[0] || 0, to: at[1] || 0.5 };
      }),
      rail: el.querySelector('[data-sc-pan]'),
      railExtra: 0,
      top: 0,
      height: 0,
      p: 0,
      live: false,
      parked: false,
    };
    if (act.rail) act.railExtra = parseFloat(act.rail.dataset.scPan) || 0;
    if (pinned) {
      el.classList.add('sc-act--pinned');
      if (act.stage) act.stage.classList.add('sc-stage');
    }
    acts.push(act);
  });
}

function layout() {
  vh = window.innerHeight;
  vw = window.innerWidth;
  for (const a of acts) {
    if (a.pinned) a.el.style.height = a.span * 100 + 'vh';
  }
  read();
  for (const a of acts) {
    const r = a.el.getBoundingClientRect();
    a.top = r.top + window.scrollY;
    a.height = r.height;
  }
  read();
}

function parkAct(a) {
  if (a.parked) return;
  a.parked = true;
  for (const q of a.cues) {
    q.el.style.opacity = '0';
    q.el.style.pointerEvents = 'none';
    q.state = 0;
    if (q.units) for (const u of q.units) u.style.opacity = '0';
  }
}

function read() {
  const y = window.scrollY || window.pageYOffset || 0;
  vh = window.innerHeight;
  for (const a of acts) {
    let p;
    if (reduce) p = 1;
    else if (a.pinned) p = clamp01((y - a.top) / Math.max(a.height - vh, 1));
    else p = clamp01((y + vh - a.top) / (a.height + vh));
    a.p = p;
    a.el.style.setProperty('--sc-p', p.toFixed(4));
    a.live = reduce ? true : y > a.top - vh * 1.25 && y < a.top + a.height + vh * 1.25;

    if (a.rail && !reduce) {
      const over = a.rail.scrollWidth - vw;
      if (over > 0) {
        const extra = over * a.railExtra;
        const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
        a.rail.style.transform = `translate3d(${(dir * (over + extra) * p).toFixed(2)}px,0,0)`;
      }
    }

    if (!a.live) {
      parkAct(a);
      continue;
    }
    a.parked = false;

    for (const q of a.cues) {
      const vis = reduce ? 1 : smooth((p - q.from) / 0.18);
      if (q.kinetic) {
        if (!q.units) q.units = splitLines(q.el);
        const n = q.units.length;
        for (let u = 0; u < n; u++) {
          const uStart = (u / Math.max(n, 1)) * 0.62;
          const uv = reduce ? 1 : smooth(clamp01((vis - uStart) / (1 - 0.62 + 0.001)));
          q.units[u].style.opacity = uv.toFixed(3);
          q.units[u].style.transform = reduce ? 'none' : `translate3d(0,${((1 - uv) * 100).toFixed(2)}%,0)`;
        }
        q.el.style.opacity = '1';
      } else {
        q.el.style.opacity = vis.toFixed(3);
        q.el.style.transform = reduce ? 'none' : `translate3d(0,${((1 - vis) * 2.4 * q.rise).toFixed(2)}vh,0)`;
      }
      const on = vis > 0.5;
      if (on !== (q.state === 1)) {
        q.state = on ? 1 : 0;
        q.el.style.pointerEvents = on ? 'auto' : 'none';
      }
    }

    for (const R of a.reveals) {
      const tt = reduce ? 1 : smooth((p - R.from) / Math.max(R.to - R.from, 0.001));
      const pct = ((1 - tt) * 100).toFixed(2);
      R.el.style.clipPath =
        R.dir === 'down'
          ? `inset(${pct}% 0 0 0)`
          : R.dir === 'left'
          ? `inset(0 ${pct}% 0 0)`
          : R.dir === 'right'
          ? `inset(0 0 0 ${pct}%)`
          : `inset(0 0 ${pct}% 0)`;
    }
  }
  if (progressBar) {
    const max = Math.max(document.documentElement.scrollHeight - vh, 1);
    progressBar.style.transform = `scaleX(${clamp01(y / max).toFixed(4)})`;
  }
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    read();
  });
}

/* ---- révélations en flux (une seule fois) ---- */
function initReveals() {
  const items = $$('[data-sc-in]');
  const reveal = (el) => {
    el.classList.add('sc-in');
    if (el.hasAttribute('data-sc-stagger')) {
      [...el.children].forEach((c, i) => {
        c.style.transitionDelay = reduce ? '0ms' : i * 70 + 'ms';
        c.classList.add('sc-in');
      });
    }
  };
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(reveal);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          reveal(e.target);
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
  );
  items.forEach((el) => io.observe(el));
  requestAnimationFrame(() => {
    for (const el of items) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) {
        reveal(el);
        io.unobserve(el);
      }
    }
  });
}

/* =========================================================
   CABINE — l'arc des 12 pièces (4 émaux × 3 tailles)
   ========================================================= */
const arcEl = $('#arc');
const stage = $('#stage');
const cabin = $('#cabine');
const frame = $('#frame');
const mCur = $('#mCur');
const mNext = $('#mNext');
const grid = frame.querySelector('.grid');
const scan = frame.querySelector('.scan');

const cards = VARIANTS.map((v, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'card glass';
  b.dataset.i = i;
  b.innerHTML = `<img src="${photoOf(v.glaze)}" alt="" /><span class="nm"></span><span class="pr"></span><span class="tag in"></span>`;
  arcEl.appendChild(b);
  return {
    el: b,
    seed: i * 1.7,
    nm: b.querySelector('.nm'),
    pr: b.querySelector('.pr'),
    tag: b.querySelector('.tag'),
    img: b.querySelector('img'),
  };
});

const N = VARIANTS.length;
const H = N / 2;
let W = window.innerWidth;
let Hh = window.innerHeight;
let phone = W < 768;
let XS = [];

function sizeArc() {
  W = window.innerWidth;
  Hh = cabin.clientHeight;
  phone = W < 768;
  const fh = phone ? Math.min(Hh * 0.4, W * 0.88) : Math.min(Hh * 0.66, W * 0.36);
  cabin.style.setProperty('--FH', fh + 'px');
  const cw = phone ? Math.min(W * 0.3, 150) : Math.min(W * 0.13, Hh * 0.27);
  cabin.style.setProperty('--CW', cw + 'px');
  XS = (phone ? [0, 0.36, 0.5, 0.56, 0.6, 0.62, 0.63] : [0, 0.215, 0.33, 0.41, 0.46, 0.49, 0.5]).map((v) => v * W);
}
const xAt = (a) => {
  const i = Math.min(Math.floor(a), XS.length - 2);
  const f = a - i;
  return XS[i] + (XS[i + 1] - XS[i]) * Math.min(f, 1);
};

let pos = 0;
let target = 0;
let shown = -1;
let intro = reduce ? 1 : 0;
let tBob = 0;
let sx = 0;
let sy = 0;
let tx = 0;
let ty = 0;
let drag = null;

function arcLoop() {
  if (!reduce) tBob += 1 / 60;
  if (intro < 1) intro = Math.min(1, intro + 0.014);
  const ie = 1 - Math.pow(1 - intro, 3);
  if (!drag) pos += (target - pos) * (reduce ? 1 : 0.11);
  sx += (tx - sx) * 0.06;
  sy += (ty - sy) * 0.06;

  for (let i = 0; i < N; i++) {
    const u = mod(i - pos + H, N) - H;
    const a = Math.abs(u);
    const sg = Math.sign(u) || 1;
    let s;
    let z;
    let op = 1;
    let ry;
    let bl = 0;
    if (a < 1) {
      s = 0.55 + 0.45 * a;
      z = -260 * (1 - a);
      op = a;
      ry = -sg * 16 * a;
    } else {
      s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15));
      z = -110 * (a - 1);
      ry = -sg * (16 + 9 * Math.min(2, a - 1));
      bl = Math.max(0, a - 1.6) * 2.4;
    }
    if (a > 3.4) op = Math.max(0, 1 - (a - 3.4) / 0.8);
    const bob = reduce ? 0 : Math.sin(tBob * 1.1 + cards[i].seed) * Hh * 0.006 * Math.min(1, a);
    const x = sg * xAt(a) * ie;
    const y = bob - (1 - s) * Hh * 0.04;
    ry += sx * 10;
    const el = cards[i].el;
    op *= ie;
    el.style.opacity = op;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    el.style.zIndex = a < 1 ? 1 : Math.round(100 - 10 * a);
    el.style.filter = bl ? `blur(${bl.toFixed(2)}px)` : 'none';
    el.style.transform = `translate(${x}px,${y}px) perspective(1300px) translateZ(${z}px) rotateY(${ry}deg) rotateX(${-sy * 6}deg) scale(${s * (0.6 + 0.4 * ie)})`;
  }
  const g = $('.ghost');
  g.style.transform = `translate(calc(-50% - ${sx * 40}px), ${-sy * 16}px)`;
  [...g.children].forEach((c, i) => {
    c.style.transform = reduce ? 'none' : `translateY(${(1 - ie) * (60 + 20 * i)}px)`;
  });
  if (!drag && Math.abs(target - pos) < 0.02) {
    const k = mod(Math.round(target), N);
    if (k !== shown) tryOn(k);
  }
  requestAnimationFrame(arcLoop);
}

/* =========================================================
   ÉTAT, PANIER, REÇU, WHATSAPP
   ========================================================= */
function roll(el, txt) {
  if (reduce || el.textContent === txt) {
    el.textContent = txt;
    return;
  }
  const o = el.cloneNode(true);
  o.style.position = 'absolute';
  o.style.inset = '0';
  el.parentNode.appendChild(o);
  el.textContent = txt;
  o.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], {
    duration: 620,
    easing: 'cubic-bezier(.2,.8,.2,1)',
  }).onfinish = () => o.remove();
  el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], {
    duration: 620,
    easing: 'cubic-bezier(.2,.8,.2,1)',
  });
}

/* ---- barre d'achat ---- */
const bSizes = $('#bSizes');
SIZES.forEach((s) => {
  const c = document.createElement('button');
  c.type = 'button';
  c.className = 'chip';
  c.dataset.size = s.id;
  c.addEventListener('click', () => selectVariant(state.glazeId, s.id));
  bSizes.appendChild(c);
});
const bDots = $('#bDots');
GLAZES.forEach((g) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.className = 'dot';
  d.dataset.glaze = g.id;
  d.style.background = g.color;
  d.addEventListener('click', () => selectVariant(g.id, state.sizeId));
  bDots.appendChild(d);
});

function renderBuyBar(doRoll) {
  const lang = state.lang;
  const size = sizeById(state.sizeId);
  const glaze = glazeById(state.glazeId);
  const name = t().buyName(glaze.name[lang]);
  const price = t().price(size.price);
  if (doRoll) {
    roll($('#bName'), name);
    roll($('#bPrice'), price);
  } else {
    $('#bName').textContent = name;
    $('#bPrice').textContent = price;
  }
  const th = $('#bThumb');
  th.src = photoOf(glaze);
  th.alt = '';
  $('#bGlazeLab').textContent = t().glazeLab(glaze.name[lang]);
  for (const c of bSizes.children) {
    const s = sizeById(c.dataset.size);
    c.textContent = s.name[lang];
    const on = s.id === size.id;
    c.classList.toggle('on', on);
    c.setAttribute('aria-pressed', String(on));
  }
  for (const d of $$('#bDots .dot')) {
    const on = d.dataset.glaze === glaze.id;
    d.classList.toggle('on', on);
    d.setAttribute('aria-pressed', String(on));
    const g = glazeById(d.dataset.glaze);
    d.setAttribute('aria-label', g.name[lang]);
  }
  $('#qVal').textContent = state.qty;
  const url = waUrl(lang, size, glaze, state.qty);
  $('#bGo').href = url;
  $('#bGo').textContent = t().order;
}

/* ---- image de la cabine : balayage vertical au changement ---- */
let anims = [];
let curFrameGlaze = '';

function cancelAnims() {
  anims.forEach((a) => a.cancel());
  anims = [];
}

function swapFrame(glaze) {
  const src = photoOf(glaze);
  cancelAnims();
  mNext.src = src;
  if (reduce) {
    mCur.src = src;
    return;
  }
  const e = 'cubic-bezier(.65,0,.35,1)';
  const a1 = mNext.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], {
    duration: 950,
    easing: e,
    fill: 'forwards',
  });
  anims.push(
    a1,
    grid.animate(
      [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: 0.5 }, { clipPath: 'inset(100% 0 0 0)' }],
      { duration: 1092, easing: e }
    ),
    scan.animate(
      [
        { top: '0%', transform: 'scaleX(.2)', opacity: 0 },
        { top: '6%', transform: 'scaleX(1)', opacity: 1, offset: 0.08 },
        { top: '94%', transform: 'scaleX(1)', opacity: 1, offset: 0.92 },
        { top: '100%', transform: 'scaleX(.2)', opacity: 0 },
      ],
      { duration: 950, easing: e }
    ),
    mNext.animate([{ transform: 'scale(1.012)' }, { transform: 'scale(1)' }], { duration: 1250, easing: 'ease-out' })
  );
  a1.onfinish = () => {
    mCur.src = src;
    cancelAnims();
  };
}

function setFrameImg(glaze, animateScan) {
  mCur.alt = t().altClosed(glaze.name[state.lang]);
  if (curFrameGlaze === glaze.id) return;
  const first = !curFrameGlaze;
  curFrameGlaze = glaze.id;
  if (first || reduce || !animateScan) {
    cancelAnims();
    mCur.src = photoOf(glaze);
    mNext.src = photoOf(glaze);
    return;
  }
  swapFrame(glaze);
}

/* ---- coupe : le chercheur de taille ---- */
const fit = $('#fit');
const inP = $('#inP');
const inA = $('#inA');
const fitSizes = $('#fitSizes');
const SZ_CARDS = SIZES.map((s) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sz';
  b.dataset.size = s.id;
  b.innerHTML = `<b></b><span></span><em></em>`;
  b.addEventListener('click', () => selectVariant(state.glazeId, s.id));
  fitSizes.appendChild(b);
  return { el: b, id: s.id, name: b.querySelector('b'), note: b.querySelector('span'), price: b.querySelector('em') };
});

function renderFit() {
  const lang = state.lang;
  const people = +inP.value;
  const app = +inA.value;
  const recId = recommendSize(people, app);
  const rec = sizeById(recId);
  const glaze = glazeById(state.glazeId);
  $('#fitSize').textContent = rec.name[lang];
  const img = $('#fitImg');
  img.src = photoOf(glaze);
  img.alt = t().altClosed(glaze.name[lang]);
  fit.style.setProperty('--gs', rec.scale.toFixed(3));
  const frac = (people - 2) / 6;
  $('#markH').style.top = 6 + (1 - frac) * 88 + '%';
  $('#markB').textContent = rec.name[lang];
  $('#outP').textContent = t().people(people);
  $('#outA').textContent = t().appetites[app - 1];
  for (const inp of [inP, inA]) {
    inp.style.setProperty('--v', ((inp.value - inp.min) / (inp.max - inp.min)) * 100 + '%');
  }
  for (const c of SZ_CARDS) {
    const s = sizeById(c.id);
    c.name.textContent = s.name[lang];
    c.note.textContent = s.note[lang];
    c.price.textContent = `${s.price} ${SHOP.currency[lang]}`;
    const on = s.id === recId;
    c.el.classList.toggle('on', on);
    c.el.setAttribute('aria-pressed', String(on));
  }
  $('#fitWa').href =
    `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t().adviseMsg(glaze.name[lang]))}`;
}

inP.addEventListener('input', renderFit);
inA.addEventListener('input', renderFit);

/* ---- tournez-le : couvercle en deux temps + plateau qui tourne ---- */
const tourSec = $('#tour');
const turnView = $('#turnView');
const turnSpin = $('#turnSpin');
const turnShade = $('.turn__shade');
const turnClosed = $('#turnClosed');
const turnBase = $('#turnBase');
const turnLid = $('#turnLid');
let turnMode = 'leve';
let turnP = reduce ? 1 : 0;
let turnViewIdx = 0; // émail (index GLAZES) dont la face regarde le visiteur
let turnAngle = 0; // degrés depuis cette face ; ±90° = vue de profil
let turnVel = 0; // degrés / seconde (élan)
let turnShown = ''; // émail réellement affiché
let turnSpinDrag = null;
let turnLast = performance.now();
const TURN_DEG_FULL = 360; // un glissé sur toute la largeur = un tour complet

const turnCols = $('#turnCols');
GLAZES.forEach((g) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.glaze = g.id;
  b.style.background = g.color;
  b.addEventListener('click', () => selectVariant(g.id, state.sizeId));
  turnCols.appendChild(b);
});

for (const b of $$('#turnModes button')) {
  b.addEventListener('click', () => {
    turnMode = b.dataset.m;
    for (const x of $$('#turnModes button')) {
      const on = x === b;
      x.classList.toggle('on', on);
      x.setAttribute('aria-selected', String(on));
    }
  });
}

/* La photo affichée change seulement quand la tajine est pile de profil
   (angle ±90°, largeur nulle) : on ne voit jamais deux tajines à la fois. */
function paintTurn(force) {
  const n = Math.floor((turnAngle + 90) / 180);
  const local = turnAngle - n * 180;
  const g = GLAZES[mod(turnViewIdx + n, GLAZES.length)];
  if (force || g.id !== turnShown) {
    turnShown = g.id;
    const lang = state.lang;
    turnClosed.src = photoOf(g);
    turnClosed.alt = t().altClosed(g.name[lang]);
    turnBase.src = openPhotoOf(g);
    turnLid.src = openPhotoOf(g);
    turnBase.alt = '';
    turnLid.alt = t().altOpen(g.name[lang]);
    turnView.style.setProperty('--split', (g.split * 100).toFixed(2) + '%');
  }
  turnSpin.style.setProperty('--rot', local.toFixed(2) + 'deg');
  if (turnShade) {
    const s = Math.abs(Math.sin((local * Math.PI) / 180));
    turnShade.style.opacity = (s * 0.5).toFixed(3);
  }
}

function settleTurn() {
  const k = Math.round(turnAngle / 180);
  if (!k) return;
  turnViewIdx = mod(turnViewIdx + k, GLAZES.length);
  turnAngle = 0;
  turnVel = 0;
  paintTurn(true);
  const g = GLAZES[turnViewIdx];
  if (g.id !== state.glazeId) selectVariant(g.id, state.sizeId);
}

turnView.addEventListener('pointerdown', (e) => {
  if (reduce) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  turnSpinDrag = {
    id: e.pointerId,
    x: e.clientX,
    a0: turnAngle,
    lx: e.clientX,
    lt: performance.now(),
    v: 0,
  };
  turnVel = 0;
  try {
    turnView.setPointerCapture(e.pointerId);
  } catch (err) {
    /* pointeur non capturable : le glissé marche quand même */
  }
  e.preventDefault();
});
turnView.addEventListener('pointermove', (e) => {
  if (!turnSpinDrag || e.pointerId !== turnSpinDrag.id) return;
  const w = Math.max(turnView.clientWidth, 1);
  turnAngle = turnSpinDrag.a0 + ((e.clientX - turnSpinDrag.x) / w) * TURN_DEG_FULL;
  const now = performance.now();
  const dt = Math.max(1, now - turnSpinDrag.lt);
  const inst = (((e.clientX - turnSpinDrag.lx) / w) * TURN_DEG_FULL * 1000) / dt;
  turnSpinDrag.v = turnSpinDrag.v * 0.55 + inst * 0.45;
  turnSpinDrag.lx = e.clientX;
  turnSpinDrag.lt = now;
  paintTurn(false);
});
const endTurnDrag = (e) => {
  if (!turnSpinDrag) return;
  if (e && e.type !== 'lostpointercapture' && e.pointerId !== turnSpinDrag.id) return;
  const still = performance.now() - turnSpinDrag.lt > 110;
  turnVel = e && e.type === 'pointercancel' ? 0 : still ? 0 : clamp(turnSpinDrag.v, -900, 900);
  if (e && e.pointerId !== undefined) {
    try {
      turnView.releasePointerCapture(e.pointerId);
    } catch (err) {
      /* déjà relâché */
    }
  }
  turnSpinDrag = null;
};
turnView.addEventListener('pointerup', endTurnDrag);
turnView.addEventListener('pointercancel', endTurnDrag);
turnView.addEventListener('lostpointercapture', endTurnDrag);

function renderTour() {
  const lang = state.lang;
  const glaze = glazeById(state.glazeId);
  turnViewIdx = Math.max(0, GLAZES.findIndex((g) => g.id === glaze.id));
  turnAngle = 0;
  turnVel = 0;
  paintTurn(true);
  for (const d of $$('#turnCols button')) {
    const on = d.dataset.glaze === glaze.id;
    d.classList.toggle('on', on);
    d.setAttribute('aria-pressed', String(on));
    d.setAttribute('aria-label', glazeById(d.dataset.glaze).name[lang]);
  }
}

function turnTick() {
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - turnLast) / 1000));
  turnLast = now;
  const r = tourSec.getBoundingClientRect();
  const span = tourSec.offsetHeight - window.innerHeight;
  const p = clamp01(-r.top / Math.max(1, span));
  turnP += (p - turnP) * (reduce ? 1 : 0.14);
  const eff = reduce ? 1 : turnP;
  turnView.classList.toggle('is-ferme', turnMode === 'ferme');
  /* Ouverture en deux temps, calée sur la progression du scroll :
     1. la photo fermée s'efface entièrement (p 0,30 → 0,45) ;
     2. la base seule apparaît quand elle est à 0 (dès 0,45), tient jusqu'à 0,52 ;
     3. le couvercle levé entre et monte (0,52 → 0,76, ease-out cubic), dépasse
        légèrement puis se pose (0,76 → 0,90) ; son ombre passe dans la base. */
  const tOut = clamp01((eff - 0.3) / 0.15);
  const r1 = clamp01((eff - 0.52) / 0.24);
  const r2 = clamp01((eff - 0.76) / 0.14);
  const easeOut = 1 - Math.pow(1 - r1, 3);
  const rise = easeOut * (1 + 0.08 * Math.sin(Math.PI * r2));
  const lidIn = smooth(clamp01(r1 / 0.45));
  const cast = smooth(clamp01(r1 / 0.3)) * (1 - easeOut);
  turnView.style.setProperty('--fade', tOut.toFixed(3));
  turnView.style.setProperty('--out', (1 - tOut * tOut).toFixed(3));
  turnView.style.setProperty('--base', eff >= 0.45 ? '1' : '0');
  turnView.style.setProperty('--in', lidIn.toFixed(3));
  turnView.style.setProperty('--rise', rise.toFixed(4));
  turnView.style.setProperty('--cast', cast.toFixed(3));
  const lbl = $$('#turnLabels span');
  const ferme = turnMode === 'ferme' || eff < 0.45;
  const leve = turnMode === 'leve' && eff >= 0.5;
  lbl[0].classList.toggle('on', ferme);
  lbl[1].classList.toggle('on', leve);
  if (!reduce) {
    if (!turnSpinDrag) {
      if (Math.abs(turnVel) > 14) {
        turnAngle += turnVel * dt;
        turnVel *= Math.exp(-3.4 * dt);
      } else {
        turnVel = 0;
        const goal = Math.round(turnAngle / 180) * 180;
        const d = goal - turnAngle;
        if (Math.abs(d) > 0.05) turnAngle += d * (1 - Math.exp(-16 * dt));
        else {
          turnAngle = goal;
          settleTurn();
        }
      }
    }
    paintTurn(false);
  }
  requestAnimationFrame(turnTick);
}

/* ---- le mur : rail qui se balance ---- */
const rail = $('#rail');
const rod = $('.rod');
const wallItems = VARIANTS.map((v, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'item';
  b.innerHTML = `<div class="ph"><img src="${photoOf(v.glaze)}" alt="" loading="lazy" /><span class="badge in"></span></div><h3></h3><div class="meta"><b></b><span></span></div>`;
  b.addEventListener('click', () => selectVariant(v.glaze.id, v.size.id));
  rail.appendChild(b);
  return {
    el: b,
    img: b.querySelector('img'),
    badge: b.querySelector('.badge'),
    nm: b.querySelector('h3'),
    pr: b.querySelector('.meta b'),
    meta: b.querySelector('.meta span'),
  };
});

const rodW = () => {
  if (rod) rod.style.width = rail.scrollWidth + 'px';
};

const ang = wallItems.map(() => 0);
const angV = wallItems.map(() => 0);
let lastY = window.scrollY;
let lastX = 0;
let railVel = 0;

function swingLoop() {
  const dy = window.scrollY - lastY;
  lastY = window.scrollY;
  const dx = rail.scrollLeft - lastX;
  lastX = rail.scrollLeft;
  railVel += (dy + dx - railVel) * 0.2;
  if (!reduce) {
    wallItems.forEach((w, i) => {
      const lag = 1 - i * 0.035;
      const f = -railVel * 0.5 * lag - ang[i] * 0.08;
      angV[i] = (angV[i] + f) * 0.9;
      ang[i] = Math.max(-16, Math.min(16, ang[i] + angV[i] * 0.12));
      w.el.style.transform = `rotate(${ang[i].toFixed(2)}deg)`;
    });
  }
  requestAnimationFrame(swingLoop);
}

/* ---- le mur : en flux (téléphone ou mouvement réduit) ---- */
function applyMurMode() {
  const mur = $('#mur');
  const plain = window.innerWidth < 768 || reduce;
  if (plain) {
    mur.dataset.scAct = 'flow';
    mur.removeAttribute('data-sc-span');
    mur.classList.add('sc-section');
    rail.removeAttribute('data-sc-pan');
    rail.style.transform = '';
  } else {
    mur.dataset.scAct = 'pan';
    mur.dataset.scSpan = '3.2';
    mur.classList.remove('sc-section');
    rail.setAttribute('data-sc-pan', '0.08');
  }
}

/* =========================================================
   RENDU GLOBAL
   ========================================================= */
function renderAll(opts = {}) {
  const doRoll = !!opts.roll;
  const lang = state.lang;
  const cur = SHOP.currency[lang];
  const size = sizeById(state.sizeId);
  const glaze = glazeById(state.glazeId);
  const total = totalOf(size, state.qty);
  const url = waUrl(lang, size, glaze, state.qty);

  renderBuyBar(doRoll);

  cards.forEach((c, i) => {
    const v = VARIANTS[i];
    c.nm.textContent = v.glaze.name[lang];
    c.pr.textContent = `${v.size.price} ${cur}`;
    c.tag.textContent = v.size.name[lang];
    c.el.setAttribute('aria-label', `${v.glaze.name[lang]}, ${v.size.name[lang]}, ${v.size.price} ${cur}`);
    const src = photoOf(v.glaze);
    if (!c.img.getAttribute('src')) c.img.src = src;
  });

  const ligneWord = $('#ligneWord');
  ligneWord.innerHTML = `${SIZES[0].price}<small>${cur}</small>`;

  $('#matA').alt = t().altClosed(glazeById('bleu').name[lang]);
  $('#matB').alt = t().altClosed(glazeById('terre').name[lang]);

  renderFit();
  renderTour();
  setFrameImg(glaze, false);

  wallItems.forEach((w, i) => {
    const v = VARIANTS[i];
    const on = v.glaze.id === glaze.id && v.size.id === size.id;
    w.el.classList.toggle('on', on);
    w.el.setAttribute('aria-pressed', String(on));
    w.nm.textContent = `${v.glaze.name[lang]} · ${v.size.name[lang]}`;
    w.pr.textContent = `${v.size.price} ${cur}`;
    w.meta.textContent = t().choose;
    w.badge.textContent = t().available;
    w.img.alt = t().altClosed(v.glaze.name[lang]);
    w.el.setAttribute('aria-label', `${v.glaze.name[lang]}, ${v.size.name[lang]}, ${v.size.price} ${cur}`);
  });

  $('#rc-item').textContent = `${size.price} ${cur}`;
  $('#rc-glaze').textContent = glaze.name[lang];
  $('#rc-size').textContent = size.name[lang];
  $('#rc-qty').textContent = `× ${state.qty}`;
  $('#rc-deliv').textContent = `${SHOP.deliveryFee} ${cur}`;
  $('#rc-cod').textContent = SHOP.codShort[lang];
  $('#rc-total').textContent = `${total} ${cur}`;

  const cta = $('#ctaFinal');
  cta.href = url;
  cta.textContent = `${t().order} · ${total} ${cur}`;
  const ghost = $('#ctaGhost');
  ghost.href = url;
  ghost.textContent = t().orderWa;
  const sum = $('#ctaSum');
  sum.innerHTML = `${glaze.name[lang]} · ${size.name[lang]} · ${t().pieces(state.qty)} · <a href="#top" id="ctaEdit">${t().edit}</a>`;
  const edit = $('#ctaEdit');
  if (edit) {
    edit.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  if (rod) rodW();
}

/* ---- sélection d'une variante (arc, barre d'achat, mur, tour) ---- */
function applyVariant(k) {
  const v = VARIANTS[k];
  if (!v) return;
  if (v.glaze.id === state.glazeId && v.size.id === state.sizeId) return;
  state.glazeId = v.glaze.id;
  state.sizeId = v.size.id;
  renderAll({ roll: true });
  setFrameImg(v.glaze, true);
}

function tryOn(k) {
  shown = k;
  applyVariant(k);
}

function goArc(index) {
  const u = mod(index - pos + H, N) - H;
  target = Math.round(pos + u);
}

function selectVariant(gid, sid) {
  const k = variantIndex(gid, sid);
  if (k < 0) return;
  applyVariant(k);
  goArc(k);
}

$('#qMinus').addEventListener('click', () => {
  state.qty = Math.max(1, state.qty - 1);
  renderAll();
});
$('#qPlus').addEventListener('click', () => {
  state.qty = Math.min(10, state.qty + 1);
  renderAll();
});

/* =========================================================
   ENTRÉES DE LA CABINE
   ========================================================= */
const step = (d) => {
  target = Math.round(target) + d;
};
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
window.addEventListener('keydown', (e) => {
  const r = cabin.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
stage.addEventListener('pointerdown', (e) => {
  drag = {
    x: e.clientX,
    y: e.clientY,
    p0: pos,
    t: performance.now(),
    v: 0,
    lx: e.clientX,
    moved: false,
    card: e.target.closest ? e.target.closest('.card') : null,
    locked: null,
  };
});
window.addEventListener('pointermove', (e) => {
  const r = cabin.getBoundingClientRect();
  tx = e.clientX / window.innerWidth - 0.5;
  ty = (e.clientY - r.top) / r.height - 0.5;
  if (!drag) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (drag.locked === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) drag.locked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (drag.locked === 'y') {
    drag = null;
    return;
  }
  if (drag.locked === 'x') {
    drag.moved = true;
    pos = drag.p0 - dx / XS[1];
    const now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t);
    drag.lx = e.clientX;
    drag.t = now;
  }
});
window.addEventListener('pointerup', () => {
  if (!drag) return;
  if (!drag.moved && drag.card) {
    const i = +drag.card.dataset.i;
    const u = mod(i - pos + H, N) - H;
    target = Math.round(pos + u);
  } else if (drag.moved) {
    target = Math.round(pos - drag.v * 3.2);
  }
  drag = null;
});
window.addEventListener('pointercancel', () => {
  if (drag) {
    target = Math.round(pos);
    drag = null;
  }
});
let wacc = 0;
let wlast = 0;
stage.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    wacc += e.deltaX;
    const n = performance.now();
    if (Math.abs(wacc) > 60 && n - wlast > 260) {
      step(Math.sign(wacc));
      wacc = 0;
      wlast = n;
    }
  },
  { passive: false }
);

/* =========================================================
   LANGUE, MODE
   ========================================================= */
function setLang(lang) {
  state.lang = lang === 'ar' ? 'ar' : 'fr';
  const html = document.documentElement;
  html.lang = state.lang;
  html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

  for (const el of $$('[data-fr]')) {
    const v = el.getAttribute('data-' + state.lang);
    if (v !== null) el.textContent = v;
  }
  for (const el of $$('[data-aria-fr]')) {
    const v = el.getAttribute(state.lang === 'fr' ? 'data-aria-fr' : 'data-aria-ar');
    if (v !== null) el.setAttribute('aria-label', v);
  }
  for (const b of $$('.lang button')) {
    const on = b.dataset.lang === state.lang;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  }
  document.title = PAGE_META[state.lang].title;
  $('#metaDesc').setAttribute('content', PAGE_META[state.lang].desc);

  for (const a of acts) {
    for (const q of a.cues) {
      if (q.kinetic) {
        q.units = null;
        q.el.__scSplit = null;
        q.el.classList.remove('sc-is-split');
      }
    }
  }

  try {
    localStorage.setItem('dartin-lang', state.lang);
  } catch (e) {
    /* stockage indisponible : la langue reste pour la session */
  }
  renderAll();
  layout();
}

function setMode(mode) {
  document.documentElement.dataset.mode = mode;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = mode === 'light' ? '#f7f3ea' : '#17140f';
  try {
    localStorage.setItem('dartin-mode', mode);
  } catch (e) {
    /* stockage indisponible */
  }
}
$('#modeBtn').addEventListener('click', () => {
  setMode(document.documentElement.dataset.mode === 'light' ? 'dark' : 'light');
});
for (const b of $$('.lang button')) b.addEventListener('click', () => setLang(b.dataset.lang));

/* =========================================================
   DÉMARRAGE
   ========================================================= */
setupActs();
sizeArc();

let stored = 'fr';
try {
  stored = localStorage.getItem('dartin-lang') || 'fr';
} catch (e) {
  stored = 'fr';
}

renderAll();
setLang(stored);
initReveals();

window.addEventListener('scroll', onScroll, { passive: true });
let resizeRaf = 0;
window.addEventListener('resize', () => {
  if (resizeRaf) return;
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0;
    sizeArc();
    rodW();
    layout();
  });
});

if (reduceMQ.addEventListener) {
  reduceMQ.addEventListener('change', () => {
    reduce = reduceMQ.matches;
    setupActs();
    initReveals();
    sizeArc();
    rodW();
    layout();
  });
}

window.addEventListener('load', () => {
  rodW();
  layout();
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    rodW();
    layout();
    document.documentElement.classList.remove('fonts-wait');
    document.documentElement.classList.add('is-ready');
  });
} else {
  document.documentElement.classList.remove('fonts-wait');
  document.documentElement.classList.add('is-ready');
}

if (typeof ResizeObserver !== 'undefined') {
  let roRaf = 0;
  const ro = new ResizeObserver(() => {
    if (roRaf) return;
    roRaf = requestAnimationFrame(() => {
      roRaf = 0;
      layout();
    });
  });
  ro.observe(document.body);
}

requestAnimationFrame(arcLoop);
requestAnimationFrame(turnTick);
requestAnimationFrame(swingLoop);
