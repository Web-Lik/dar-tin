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
  delivery: { fr: '48 h', ar: '48 ساعة' },
  cod: { fr: 'Paiement à la livraison', ar: 'الدفع عند التوصيل' },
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

/* Quatre émaux. « photo » est la photo de la pièce dans cet émail (public/tajine, fond transparent).
   Les photos ne sont jamais recolorées : chaque émail a sa propre photo. */
export const GLAZES = [
  {
    id: 'bleu',
    name: { fr: 'Bleu de Fès', ar: 'أزرق فاس' },
    note: {
      fr: 'Cobalt posé en deux couches, cuit à haute température.',
      ar: 'كوبالت يُوضع في طبقتين ويُحرق في حرارة عالية.',
    },
    photo: 'tajine-bleu-de-fes.png',
  },
  {
    id: 'craquele',
    name: { fr: 'Émail craquelé', ar: 'طلاء مشقّق' },
    note: {
      fr: 'Un ivoire qui se craquèle à la sortie du four.',
      ar: 'طلاء عاجي يتشقّق عند خروجه من الفرن.',
    },
    photo: 'tajine-email-craquele.png',
  },
  {
    id: 'terre',
    name: { fr: 'Terre crue', ar: 'طين خام' },
    note: {
      fr: "L'argile nue, polie au galet, sans émail.",
      ar: 'طين عارٍ يُصقل بالحصاة، بلا طلاء.',
    },
    photo: 'tajine-terre-crue.png',
  },
  {
    id: 'blanc',
    name: { fr: 'Blanc laitage', ar: 'أبيض لبني' },
    note: {
      fr: "Un blanc chaud et brillant, relevé d'un filet de cobalt.",
      ar: 'أبيض دافئ لامع، يزيّنه خيط من الكوبالت.',
    },
    photo: 'tajine-blanc-laitage.png',
  },
];

export const DEFAULT_GLAZE = 'bleu';
export const DEFAULT_SIZE = 'petite';

export const PAGE_META = {
  fr: {
    title: 'Dar Tin — Tajine en grès émaillé, tournée à la main à Fès',
    desc:
      "Une seule pièce : une tajine en grès émaillé, tournée et émaillée à la main à Fès. " +
      "690 DH, paiement à la livraison, livraison en 48 h. Commande sur WhatsApp.",
  },
  ar: {
    title: 'دار تين — طاجين من الخزف الحجري المطلي، يُشكَّل باليد في فاس',
    desc:
      'قطعة واحدة: طاجين من الخزف الحجري المطلي، يُشكَّل ويُطلى باليد في فاس. ' +
      '690 درهم، الدفع عند التوصيل، والتوصيل خلال 48 ساعة. الطلب عبر واتساب.',
  },
};

/* Message WhatsApp envoyé à la boutique (numéro de démonstration). */
export function orderMessage(lang, size, glaze) {
  const cur = SHOP.currency[lang];
  if (lang === 'ar') {
    return `مرحباً دار تين، أريد طلب الطاجين ${size.name.ar} بطلاء ${glaze.name.ar}، الثمن ${size.price} ${cur}، الدفع عند التوصيل.`;
  }
  return `Bonjour Dar Tin, je commande la tajine ${size.name.fr}, émail ${glaze.name.fr} : ${size.price} ${cur}, paiement à la livraison.`;
}

export function waUrl(lang, size, glaze) {
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(orderMessage(lang, size, glaze))}`;
}
