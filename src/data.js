/* =========================================================
   DAR TIN — données de la démo (tout se règle ici)
   ========================================================= */

export const SHOP = {
  name: 'Dar Tin',
  nameAr: 'دار تين',
  city: { fr: 'Fès, Maroc', ar: 'فاس، المغرب' },
  // Numéro de DÉMONSTRATION du client (format international, sans + ni espaces)
  whatsapp: '212600000000',
  whatsappDisplay: '+212 600 000 000',
  // Bouton agence Web Lik : ne pas confondre avec le numéro du client
  agencyWa:
    'https://wa.me/212619529213?text=' +
    encodeURIComponent("Bonjour Web Lik, j'ai vu le site démo Dar Tin et je veux un site comme ça."),
  currency: { fr: 'DH', ar: 'درهم' },
  deliveryFee: 40,
  delivery: { fr: '48 h', ar: '48 ساعة' },
  cod: { fr: 'Paiement à la livraison', ar: 'الدفع عند التوصيل' },
  codShort: { fr: 'À la livraison', ar: 'عند التوصيل' },
};

/* Trois tailles, un prix par taille. 690 DH = taille Petite. */
export const SIZES = [
  {
    id: 'petite',
    name: { fr: 'Petite', ar: 'صغيرة' },
    note: { fr: '2 personnes · Ø 22 cm', ar: 'لشخصين · القطر 22 سم' },
    price: 690,
    scale: 0.72,
  },
  {
    id: 'moyenne',
    name: { fr: 'Moyenne', ar: 'متوسطة' },
    note: { fr: '4 personnes · Ø 28 cm', ar: 'لأربعة أشخاص · القطر 28 سم' },
    price: 790,
    scale: 0.86,
  },
  {
    id: 'grande',
    name: { fr: 'Grande', ar: 'كبيرة' },
    note: { fr: '6 personnes · Ø 34 cm', ar: 'لستة أشخاص · القطر 34 سم' },
    price: 890,
    scale: 1,
  },
];

/* Quatre émaux. « photo » est la photo fermée de la pièce, « open » la même pièce couvercle levé
   (public/tajine, fond transparent). « split » est la ligne de coupe entre le couvercle et la base
   dans la photo ouverte (fraction de la hauteur de la photo). Les photos ne sont jamais recolorées :
   chaque émail a ses propres photos fermée, base seule et couvercle levé. */
export const LIFTED_PHOTO = 'tajine-couvercle-leve.png';
export const GLAZES = [
  {
    id: 'bleu',
    name: { fr: 'Bleu de Fès', ar: 'أزرق فاس' },
    note: {
      fr: 'Cobalt posé en deux couches, cuit à haute température.',
      ar: 'كوبالت يُوضع في طبقتين ويُحرق في حرارة عالية.',
    },
    color: '#1e3f8f',
    photo: 'tajine-bleu-de-fes.png',
    open: LIFTED_PHOTO,
    split: 0.527,
  },
  {
    id: 'craquele',
    name: { fr: 'Émail craquelé', ar: 'طلاء مشقّق' },
    note: {
      fr: 'Un ivoire qui se craquèle à la sortie du four.',
      ar: 'طلاء عاجي يتشقّق عند خروجه من الفرن.',
    },
    color: '#e9e1d0',
    photo: 'tajine-email-craquele.png',
    open: 'tajine-couvercle-leve-email-craquele.png',
    split: 0.536,
  },
  {
    id: 'terre',
    name: { fr: 'Terre crue', ar: 'طين خام' },
    note: {
      fr: "L'argile nue, polie au galet, sans émail.",
      ar: 'طين عارٍ يُصقل بالحصاة، بلا طلاء.',
    },
    color: '#b9855a',
    photo: 'tajine-terre-crue.png',
    open: 'tajine-couvercle-leve-terre-crue.png',
    split: 0.5137,
  },
  {
    id: 'blanc',
    name: { fr: 'Blanc laitage', ar: 'أبيض لبني' },
    note: {
      fr: 'Un blanc chaud et brillant, relevé d’un filet de cobalt.',
      ar: 'أبيض دافئ لامع، يزيّنه خيط من الكوبالت.',
    },
    color: '#f5efe2',
    photo: 'tajine-blanc-laitage.png',
    open: 'tajine-couvercle-leve-blanc-laitage.png',
    split: 0.4919,
  },
];

export const DEFAULT_GLAZE = 'bleu';
export const DEFAULT_SIZE = 'petite';

/* Les 12 pièces du mur et de l'arc : 4 émaux × 3 tailles. */
export const VARIANTS = SIZES.flatMap((size) =>
  GLAZES.map((glaze) => ({ size, glaze }))
);

export const PAGE_META = {
  fr: {
    title: 'Dar Tin — Tajine en grès émaillé, tournée à la main à Fès',
    desc:
      'Quatre émaux, trois tailles de tajine en grès émaillé, tournées et émaillées à la main à Fès. ' +
      'À partir de 690 DH, paiement à la livraison, livraison 40 DH en 48 h.',
  },
  ar: {
    title: 'دار تين — طاجين من الخزف الحجري المطلي، يُشكَّل باليد في فاس',
    desc:
      'أربعة طلاءات وثلاثة أحجام من الطاجين الخزفي المطلي، تُشكَّل وتُطلى باليد في فاس. ' +
      'ابتداءً من 690 درهم، الدفع عند التوصيل، والتوصيل 40 درهماً خلال 48 ساعة.',
  },
};

/* Message WhatsApp envoyé à la boutique (numéro de démonstration). */
export function orderMessage(lang, size, glaze, qty = 1) {
  const cur = SHOP.currency[lang];
  const total = size.price * qty;
  if (lang === 'ar') {
    return `مرحباً دار تين، أريد طلب ${qty} طاجين ${size.name.ar} بطلاء ${glaze.name.ar}، الثمن ${total} ${cur} مع التوصيل، الدفع عند التوصيل.`;
  }
  return `Bonjour Dar Tin, je commande ${qty} tajine${qty > 1 ? 's' : ''} ${size.name.fr}, émail ${glaze.name.fr} : ${total} ${cur} + livraison 40 DH, paiement à la livraison.`;
}

export function waUrl(lang, size, glaze, qty = 1) {
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(orderMessage(lang, size, glaze, qty))}`;
}

export function totalOf(size, qty) {
  return size.price * qty + SHOP.deliveryFee;
}

/* Recommandation de taille : nombre de personnes × appétit (1 doux, 2 bon, 3 grand). */
export function recommendSize(people, appetite) {
  const factor = [0.8, 1, 1.25][Math.max(0, Math.min(2, appetite - 1))];
  const score = people * factor;
  if (score <= 2.6) return 'petite';
  if (score <= 4.6) return 'moyenne';
  return 'grande';
}
