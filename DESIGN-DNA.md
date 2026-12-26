# Dar Tin — Design DNA

Sixième modèle Web Lik : une boutique à une seule pièce, la tajine en grès émaillé d'un atelier de Fès.
Démonstration uniquement (pas de paiement, pas de commande réelle).

## 1. Palette

| Rôle | Token | Valeur |
| --- | --- | --- |
| Accent unique | `--cobalt` | `#1e3f8f` (survol `#16306e`, reflet canvas `#7396e6`) |
| Terre crue | `--clay` | `#e6d9c3` (fond de l'acte « Le mur ») |
| Papier d'émail | `--paper` | `#f7f3ea` (fonds clairs, boutons sur encre) |
| Laiton | `--brass` | `#b0842f` (petits détails seulement : points, filets, rail, pastille) |
| Encre | `--ink` | `#17140f` (texte, acte « Le reçu », pied de page) |

Le cobalt est le seul accent. Le laiton ne porte jamais de grande surface.
Textes secondaires : `--ink-soft #49423a`, `--ink-mute #6b6254` sur clair ;
`--inv-soft` (papier à 78 %) et `--inv-mute` (60 %) sur encre et sur cobalt.

## 2. Typographie

- **Titres (FR)** : Fraunces variable, axes `opsz 144` (coupe display), `wght 400–480`, `SOFT 0`, `WONK 0`,
  interlettrage −0,028 à −0,032 em. L'italique (`SOFT 50`, `WONK 1`, cobalt) porte l'accent : « de Fès, ».
- **Texte (FR)** : Instrument Sans variable, 400–600, 16–20 px, ligne 1,6.
- **Titres (AR)** : Aref Ruqaa 700, ligne 1,35 à 1,5, aucun interlettrage, pas d'italique.
- **Texte (AR)** : IBM Plex Sans Arabic 400–600, ligne 1,8 à 1,95.
- Le mot-signe « Dar Tin » et le tampon du reçu restent en Fraunces latine, même en arabe.
- Polices servies en local (Fontsource). Le texte attend les polices (1,2 s max) : zéro décalage de mise en page.

## 3. Grille et espacement

Base 8 pt : 8 / 16 / 24 / 32 / 40 / 48 / 64 / 80 / 96 / 128 px.
Conteneur 1280 px, gouttière `clamp(16px, 4.5vw, 64px)`.
Sections en flux : `clamp(64px, 9vw, 128px)` de padding vertical.
En-tête 64 px (56 px sous 720 px). Cibles tactiles : 44 px minimum.
Points de rupture : 1080 (nav masquée), 980 (hero 1 colonne), 900 (tour et reçu 1 colonne),
720 (en-tête 56 px, tableaux de tailles resserrés), 420 (titres et pastille).

## 4. Moteur de défilement

Un seul moteur, un seul `requestAnimationFrame`, une seule variable : `--sc-p` (0 → 1), écrite sur chaque
`[data-sc-act]` (4 décimales) et jamais recalculée deux fois.

| Acte | Mode | Ce que `--sc-p` pilote |
| --- | --- | --- |
| 1 · Hero | `flow` | Photo de la pièce dans l'émail choisi, entrée en fondu + montée de 16 px |
| 2 · Le tour | `pin` (340svh) | La photo de la pièce fermée sort (p 0.30 → 0.45, `--out`), la base seule reste (0.45 → 0.50), puis la photo couvercle levé entre (p 0.50 → 0.65, `--in`) : jamais les deux ensemble, voile cobalt en `clip-path`, filet laiton sur la ligne, 4 noms d'émaux révélés par `--cue` |
| 3 · La table | `flow` | Révélation unique (IntersectionObserver), contrôle manuel des tailles, aucun autoplay |
| 4 · Le mur | `flow` | Rail de laiton, 4 plaques suspendues, sélection manuelle qui change la pièce, le reçu et le message WhatsApp |
| 5 · Le reçu | `scrub` (230svh) | Le papier sort de la fente (`clip-path` + translation), dents de scie en SVG |
| Pied de page | flux | Note d'atelier, « Fès, Maroc », crédit « Site de démonstration » + logo Web Lik |

Règles :
- Les actes `pin` et `scrub` ne font que coller `[data-sc-stage]` sous l'en-tête ; la hauteur vient du CSS.
- Les animations ne touchent que `opacity`, `transform` et `clip-path` (la ligne du voile et le fondu du couvercle
  n'engagent jamais de layout).
- La tajine est une photo produit détourée (fond transparent, export 2x, 1200 × 1200, `public/tajine/`).
  Cinq photos : `tajine-bleu-de-fes` (Bleu de Fès), `tajine-email-craquele`, `tajine-terre-crue`,
  `tajine-blanc-laitage`, et `tajine-couvercle-leve` (la pièce bleue, couvercle levé). Toutes sont calées sur
  la même largeur de base et la même ligne de pose. Aucune photo n'est recolorée et il n'y a plus de dessin
  Canvas : une seule représentation du produit, partout (hero, tour, table, mur, vignette du reçu).
  L'ombre de contact est une couche `drop-shadow` CSS, la même pour tous les émaux.
  Pas de three.js, pas de bibliothèque d'animation.
- `prefers-reduced-motion: reduce` : plus d'épingle, `--sc-p` figé à 1, reçu imprimé, noms visibles,
  aucun transform ni transition, la page reste lisible de haut en bas. Sans JavaScript, tout est visible.

## 5. La pastille Web Lik

Fixe, `inset-block-end: 16px`, `inset-inline-start: 16px`, `z-index: 70`, hauteur 44 px minimum.
Toujours visible, à toutes les positions de scroll, jamais liée au WhatsApp du client ni à la commande.
Clic : `https://wa.me/212619529213` avec le message prérempli
« Bonjour Web Lik, j'ai vu le site démo Dar Tin et je veux un site comme ça. ».
Anneau de focus : contour cobalt 3 px + halo papier.
