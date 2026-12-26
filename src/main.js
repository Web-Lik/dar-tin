/* =========================================================
   DAR TIN — moteur de défilement + logique de la démo
   ---------------------------------------------------------
   Un seul moteur : la position de scroll donne une progression
   --sc-p (0 → 1) par acte. Le CSS fait le reste (voile cobalt,
   nom de l'émail, couvercle levé, reçu imprimé). Ici : les
   photos de la tajine, la taille, l'émail, la langue FR / AR
   et les liens WhatsApp.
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

import { SHOP, SIZES, GLAZES, DEFAULT_GLAZE, DEFAULT_SIZE, PAGE_META, orderMessage, waUrl } from './data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  lang: 'fr',
  sizeId: DEFAULT_SIZE,
  glazeId: DEFAULT_GLAZE,
};

const sizeById = (id) => SIZES.find((s) => s.id === id) || SIZES[0];
const glazeById = (id) => GLAZES.find((g) => g.id === id) || GLAZES[0];
const photoOf = (glaze) => `./tajine/${glaze.photo}`;

/* ---------- éléments ---------- */
const heroImg = $('#hero-img');
const tourObj = $('.tour__obj');
const tourImg = $('#tour-img');
const tourLid = $('#tour-lid');
const wallImg = $('#wall-img');
const receiptThumb = $('#rc-thumb');
const sizeImgs = $$('[data-size-img]');
const plates = $$('.plate');
const langBtns = $$('.lang__btn');
const metaDesc = $('#metaDesc');

/* =========================================================
   MOTEUR DE DÉFILEMENT (un seul rAF, une seule variable --sc-p)
   ========================================================= */
const acts = $$('[data-sc-act]');
const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const head = $('#head');
let metrics = [];
let ticking = false;

function headHeight() {
  return head ? head.offsetHeight : 0;
}

function measure() {
  const y = window.scrollY || window.pageYOffset || 0;
  metrics = acts.map((el) => {
    const r = el.getBoundingClientRect();
    return { el, top: r.top + y, height: r.height, mode: el.dataset.scAct };
  });
}

function applyStatic() {
  for (const el of acts) el.style.setProperty('--sc-p', '1');
}

function update() {
  if (mqReduce.matches) return;
  const y = window.scrollY || window.pageYOffset || 0;
  const vh = window.innerHeight;
  const hh = headHeight();
  for (const m of metrics) {
    let p;
    if (m.mode === 'flow') {
      p = (y + vh - m.top) / (m.height + vh);
    } else {
      p = (y + hh - m.top) / Math.max(1, m.height - vh);
    }
    p = Math.min(1, Math.max(0, p));
    const rounded = Math.round(p * 10000) / 10000;
    if (rounded !== m.p) {
      m.p = rounded;
      m.el.style.setProperty('--sc-p', String(rounded));
    }
  }
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    ticking = false;
    update();
  });
}

let resizeRaf = 0;
function onResize() {
  if (resizeRaf) return;
  resizeRaf = window.requestAnimationFrame(() => {
    resizeRaf = 0;
    measure();
    if (mqReduce.matches) applyStatic();
    else update();
  });
}

/* =========================================================
   RÉVÉLATIONS (actes en flux : une seule fois par élément)
   ========================================================= */
let io = null;
function initReveals() {
  const items = $$('.reveal');
  if (!('IntersectionObserver' in window) || mqReduce.matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
  );
  items.forEach((el) => io.observe(el));
  // déjà visibles au chargement
  requestAnimationFrame(() => {
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) {
        el.classList.add('is-in');
        io.unobserve(el);
      }
    });
  });
}

/* =========================================================
   RENDU (textes dynamiques + liens WhatsApp + photos)
   ========================================================= */
function altHero(lang, glaze) {
  return lang === 'ar'
    ? `طاجين من الخزف الحجري المطلي، طلاء ${glaze.name.ar}، مشكَّل باليد في فاس.`
    : `Tajine en grès émaillé, émail ${glaze.name.fr}, tournée à la main à Fès.`;
}
function altTour(lang, glaze) {
  return lang === 'ar'
    ? `طاجين من الخزف الحجري المطلي، طلاء ${glaze.name.ar}، ثم نسخة وقد رُفع غطاؤها.`
    : `Tajine en grès émaillé, émail ${glaze.name.fr}, puis la même pièce ouverte, couvercle levé.`;
}

let shownPhoto = '';
let shownSizePhoto = '';

function render() {
  const lang = state.lang;
  const size = sizeById(state.sizeId);
  const glaze = glazeById(state.glazeId);
  const src = photoOf(glaze);

  // photos de la pièce : hero, tour, mur, reçu
  if (src !== shownPhoto) {
    shownPhoto = src;
    heroImg.src = src;
    tourImg.src = src;
    wallImg.src = src;
    receiptThumb.src = src;
  }
  if (src !== shownSizePhoto) {
    shownSizePhoto = src;
    for (const img of sizeImgs) img.src = src;
  }
  // le couvercle levé n'existe qu'en bleu de Fès
  tourObj.classList.toggle('has-lid', glaze.id === 'bleu');

  // prix et devise
  for (const el of $$('[data-price]')) {
    el.textContent = String(sizeById(el.dataset.price).price);
  }
  for (const el of $$('[data-cur]')) {
    el.textContent = SHOP.currency[lang];
  }

  // taille choisie
  for (const input of $$('.size__input')) {
    const on = input.value === size.id;
    input.checked = on;
    input.closest('.size').classList.toggle('is-on', on);
  }

  // émail choisi
  for (const btn of plates) {
    const on = btn.dataset.glaze === glaze.id;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
  }

  // textes liés à la sélection
  $('#hero-glaze').textContent = glaze.name[lang];
  $('#wall-glaze').textContent = glaze.name[lang];
  $('#wall-note').textContent = glaze.note[lang];
  $('#wa-msg').textContent = orderMessage(lang, size, glaze);
  $('#rc-size').textContent = size.name[lang];
  $('#rc-glaze').textContent = glaze.name[lang];
  $('#rc-delivery').textContent = SHOP.delivery[lang];
  $('#rc-cod').textContent = SHOP.cod[lang];
  $('#rc-total').textContent = String(size.price);

  // liens WhatsApp (boutique : numéro de démonstration)
  const url = waUrl(lang, size, glaze);
  for (const a of $$('[data-wa]')) a.setAttribute('href', url);

  // textes alternatifs des photos
  heroImg.alt = altHero(lang, glaze);
  tourImg.alt = altTour(lang, glaze);
  if (tourLid) {
    tourLid.alt =
      lang === 'ar'
        ? `طاجين ${glaze.name.ar} وقد رُفع غطاؤه عن القاعدة.`
        : `Tajine ${glaze.name.fr} ouverte, couvercle levé au-dessus de la base.`;
  }
  wallImg.alt = `${lang === 'ar' ? 'معاينة الطاجين بطلاء' : 'Aperçu de la tajine, émail'} ${glaze.name[lang]}.`;
}

/* =========================================================
   LANGUE (FR par défaut, AR fusha en RTL)
   ========================================================= */
function setLang(lang) {
  state.lang = lang === 'ar' ? 'ar' : 'fr';
  const html = document.documentElement;
  html.lang = state.lang;
  html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

  for (const el of $$('[data-fr]')) {
    const v = el.dataset[state.lang];
    if (typeof v === 'string') el.textContent = v;
  }
  for (const el of $$('[data-aria-fr]')) {
    el.setAttribute('aria-label', el.dataset[state.lang === 'fr' ? 'ariaFr' : 'ariaAr']);
  }
  for (const btn of langBtns) {
    const on = btn.dataset.lang === state.lang;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  document.title = PAGE_META[state.lang].title;
  if (metaDesc) metaDesc.setAttribute('content', PAGE_META[state.lang].desc);

  try {
    localStorage.setItem('dartin-lang', state.lang);
  } catch (e) {
    /* stockage indisponible : la langue reste pour la session */
  }
  render();
}

/* =========================================================
   INTERACTIONS
   ========================================================= */
for (const btn of langBtns) {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
}

for (const input of $$('.size__input')) {
  input.addEventListener('change', () => {
    if (!input.checked) return;
    state.sizeId = input.value;
    render();
  });
}

for (const btn of plates) {
  btn.addEventListener('click', () => {
    const glaze = glazeById(btn.dataset.glaze);
    if (state.glazeId === glaze.id) return;
    state.glazeId = glaze.id;
    render();
    const status = $('#wall-status');
    if (status) {
      status.textContent =
        state.lang === 'ar' ? `الطلاء المختار: ${glaze.name.ar}.` : `Émail choisi : ${glaze.name.fr}.`;
    }
  });
}

/* =========================================================
   DÉMARRAGE
   ========================================================= */
let stored = 'fr';
try {
  stored = localStorage.getItem('dartin-lang') || 'fr';
} catch (e) {
  stored = 'fr';
}

measure();
setLang(stored);
initReveals();

if (mqReduce.matches) {
  applyStatic();
} else {
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
}

window.addEventListener('resize', onResize);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    measure();
    update();
    document.documentElement.classList.remove('fonts-wait');
    document.documentElement.classList.add('is-ready');
  });
} else {
  document.documentElement.classList.remove('fonts-wait');
  document.documentElement.classList.add('is-ready');
}
if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(() => onResize());
  ro.observe(document.body);
}
if (mqReduce.addEventListener) {
  mqReduce.addEventListener('change', () => {
    if (mqReduce.matches) {
      window.removeEventListener('scroll', onScroll);
      applyStatic();
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
      measure();
      update();
    }
  });
}
