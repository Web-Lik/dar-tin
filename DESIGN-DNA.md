# Dar Tin — Design DNA

Sixième modèle Web Lik : une boutique à une seule pièce, la tajine en grès émaillé d'un atelier de Fès.
Démonstration uniquement (pas de paiement, pas de commande réelle).

**Version actuelle : réplique de la structure de la page medorauniforms.store (modèle « acts »), avec l'identité Dar Tin.**
Même ordre et mêmes actes que la référence, mêmes proportions et mêmes interactions ; aucun texte, aucune image,
aucun produit de la référence n'est repris. Seules les photos produit locales `public/tajine/` sont utilisées.

## 1. Palette (deux modes)

| Rôle | Encre (mode sombre, défaut) | Émail (mode clair) |
| --- | --- | --- |
| Fond | `--ink #17140f` | `--paper #f7f3ea`, surfaces `--clay #e6d9c3` |
| Texte | `--paper #f7f3ea` | `--ink #17140f` |
| Accent unique | laiton `--brass #b0842f` (reflet `#e2c07a`) | cobalt `--cobalt #1e3f8f` |
| Texte sur accent | `#17140f` | `#f7f3ea` |

- Le bandeau défilant du haut est toujours laiton (`#b0842f`, texte encre).
- Le reçu garde sa **palette papier locale** dans les deux modes : papier crème `#f2ead9`, feuille `#fbf9f3`,
  encre `#1b1712`, accent cobalt `#1e3f8f`.
- Les tokens d'identité (`--cobalt`, `--clay`, `--paper`, `--brass`, `--brass-hi`, `--ink`) restent fixes pour la
  pastille Web Lik, le bandeau et le reçu.
- Bascule clair/sombre : bouton rond en verre dans l'en-tête, choix gardé dans `localStorage` (`dartin-mode`),
  défaut = préférence système, sinon encre.
- Mode clair : verre teinté émail/terre avec bordure encre `rgba(23,20,15,.16)`, scènes produit en dégradé sable
  (`--g1 #f6ecd8`, `--g2 #e6d9c3`, `--g3 #d2be9d`), texte secondaire `#51483a`, reflet `--hi #8a6420` (laiton
  foncé pour les petits libellés et la ligne de balayage). Tous les textes gardent un contraste ≥ 2,6:1 dans les
  deux modes (audit automatisé par acte, FR/AR, 390/1440).

## 2. Typographie (police locale, Fontsource)

- **Titres (FR)** : Fraunces variable (display, 600–800, interlettrage serré −0,03 à −0,05 em).
- **Texte (FR)** : Instrument Sans variable (400–600).
- **Titres (AR)** : Aref Ruqaa 700, ligne 1,35, aucun interlettrage.
- **Texte (AR)** : IBM Plex Sans Arabic 400–600.
- Le mot-signe « Dar Tin » (en-tête, fantômes, pied de page) et le bandeau du reçu restent en Fraunces latine,
  même en arabe. Les chiffres restent en chiffres latins.

## 3. Moteur de défilement (un seul rAF, une seule variable)

Chaque section est un acte `<section data-sc-act="flow|pin|pan" data-sc-span="n">`. Le moteur maison (dans
`src/main.js`, ~150 lignes, aucune dépendance) écrit `--sc-p` (0 → 1) sur chaque acte à chaque frame de lecture :

- `flow` : `p = (scrollY + vh − top) / (hauteur + vh)`.
- `pin` / `pan` : la section fait `span × 100vh`, le premier `[data-sc-stage]` est collé en haut (`sticky`),
  `p = (scrollY − top) / (hauteur − vh)`.
- `data-sc-cue="t"` : fondu + montée (ou révélation mot par mot avec `data-sc-kinetic="words"`).
- `data-sc-reveal="up"` + `data-sc-reveal-at="a b"` : voile `clip-path` piloté par `p`.
- `data-sc-in` / `data-sc-stagger` : révélation unique en flux (IntersectionObserver).
- `data-sc-pan` : rail horizontal translaté par `p` (sens inversé en RTL).
- `prefers-reduced-motion: reduce` : `--sc-p` figé à 1, transforms supprimés, reçu imprimé, aucune rotation du plateau.

### Actes, dans l'ordre

| # | Acte | Mode | Ce que fait l'acte |
| --- | --- | --- | --- |
| 0 | Chrome fixe | — | Bandeau laiton 30 px (boucle linéaire 28 s, 5 messages Dar Tin), en-tête verre fixe : mot-signe « Dar Tin » + point accent, bascule FR/AR, bouton rond clair/sombre, pilule accent « Commander ». |
| 1 | Cabine | `100svh`, sans scroll | Fantôme « Dar Tin », titre + texte en haut à gauche, pilule verre « Livraison 40 DH · 48 h », cadre arche 3:4 (photo réelle, `object-fit: contain`), **12 cartes en arc** (4 émaux × 3 tailles), glisser avec verrouillage horizontal, flick, molette horizontale, flèches, précédent/suivant, clic sur une carte latérale ; aucun autoplay. Barre d'achat en verre : vignette, nom, prix, 3 tailles, 4 pastilles d'émail, quantité, CTA WhatsApp. Changement de pièce : balayage vertical de la photo (ligne de lumière + grille) de 950 ms. |
| 2 | La ligne | `flow` 150vh, sticky | « 690 » géant Fraunces 800 (`min(30vw, 52vh)`) découpé dans la photo cobalt (`background-clip: text`, fond cobalt sous la transparence), échelle 2,6 → 1, texte qui monte en fondu. |
| 3 | Matière | `pin` span 3 | Deux recadrages identiques du même tajine fermé (Bleu de Fès / Terre crue), superposés ; `--q` (p 0,42 → 0,73) pilote `clip-path` + ligne de 2 px lumineuse ; 4 légendes en fondu (0,06 / 0,14 / 0,22 / 0,30) ; titre « Bleu de Fès. » → « Terre crue. » en deux phases (l'un sort à `--q` 0–0,45, l'autre entre à 0,55–1 : jamais les deux textes superposés). |
| 4 | Coupe | `flow` | Chercheur de taille : curseurs « Personnes » (2–8) et « Appétit » (3 crans), règle graduée dessinée en JS, ligne de mesure pointillée avec pilule du **nom de la taille** choisie, tajine à l'échelle réelle de la taille (0,72 / 0,86 / 1), 3 cartes 690 / 790 / 890 DH (la recommandée est encadrée, un clic la sélectionne), lien conseil WhatsApp. Carte révélée une fois par `clip-path`. |
| 5 | Tournez-le | `pin` span 2,6 | Vue tajine (cadre carré) sur un **plateau qui tourne vraiment** : glisser (souris ou doigt) fait tourner `.turn__spin` autour de l'axe vertical (`perspective: 1200px`, `rotateY`), 360° pour une largeur de glissé, élan inertiel après le lâcher puis aimantation sur la vue la plus proche ; la photo change seulement quand la tajine est pile de profil (angle ±90°, largeur nulle), donc jamais deux tajines à la fois. Les 4 émaux se suivent en boucle et la vue atteinte met à jour la pastille, la barre d'achat et le reçu. Chaque émail a sa propre photo couvercle levé (`open`) et sa ligne de coupe couvercle / base (`split`, posée en `--split` sur `.turn__view`) : la base seule est le bas de la photo ouverte (`clip-path: inset(var(--split) 0 0 0)`), le couvercle levé en est le haut. Ouverture en deux temps, pilotée par le scroll : photo fermée 1 → 0 par easing d'entrée (p 0,30–0,45, `--out`), puis la base seule n'apparaît qu'à 0,45 (`--base`) et tient jusqu'à 0,52, puis le couvercle levé entre (`--in`, fondu sur le premier 45 % de la montée) et monte en ease-out cubic avec un léger dépassement puis se pose (p 0,52–0,76 puis 0,76–0,90, `--rise` : translation 12 % + échelle 0,965 → 1 autour de la ligne de coupe) ; une ombre portée douce (`--cast`, `.turn__cast`) passe dans la base pendant la montée. Jamais deux tajines visibles, la photo fermée étant à 0 avant toute apparition. Onglets « Fermé » / « Couvercle levé », 4 pastilles d'émail dans la pilule du bas ; changer d'émail rejoue la même ouverture avec les photos de cet émail. |
| 6 | Le mur | `pan` span 3,2 (bureau) / `flow` (téléphone ou mouvement réduit) | Rail horizontal sur tige laiton avec crochets SVG, balancement amorti par la vitesse de défilement (lag 1 − i·0,035, ±16°), 12 pièces (4 émaux × 3 tailles) avec photo, nom, prix et badge « Disponible » ; un clic met la pièce dans la barre d'achat, le message WhatsApp et le reçu. Sur téléphone : carrousel natif `scroll-snap` en 62vw, première diapo = texte d'intro. |
| 7 | Le reçu | `flow` 125svh, palette papier | « Vous payez à la porte. Pas avant. » + papier qui sort de la fente (`clip-path` + `translateY`, `--q` p 0,20 → 0,48, donc papier entier, tampon et code-barres visibles quand le reçu est à l'écran), dents de scie (masque conique), lignes pointillées : Tajine, Taille, Émail, Quantité, Livraison, Paiement, Total (prix × quantité + 40 DH), tampon incliné « Payé à la porte » (dès `--q` 0,55), code-barres en dégradés répétés. |
| 8 | Commander | `pin` span 1,15 | Fantôme « Dar Tin » (échelle liée à p), titre cinétique mot par mot, bouton accent « Commander · total live », bouton fantôme WhatsApp, ligne récapitulative émail · taille · quantité + « Modifier », pied de page avec crédit « Site de démonstration » + logo Web Lik. |

## 4. Produits et données (`src/data.js`)

- 4 émaux : Bleu de Fès (`#1e3f8f`), Émail craquelé (`#e9e1d0`), Terre crue (`#b9855a`), Blanc laitage (`#f5efe2`).
- 3 tailles : Petite 690 DH (Ø 22 cm), Moyenne 790 DH (Ø 28 cm), Grande 890 DH (Ø 34 cm).
- 12 variantes = 3 tailles × 4 émaux (arc de la cabine + mur).
- Livraison 40 DH partout au Maroc, 48 h, paiement à la livraison, WhatsApp démo `+212 600 000 000`.
- Photos : huit PNG transparents 1200 × 1200 dans `public/tajine/` : quatre photos fermées (`tajine-bleu-de-fes`,
  `tajine-email-craquele`, `tajine-terre-crue`, `tajine-blanc-laitage`) et quatre photos couvercle levé
  (`tajine-couvercle-leve` pour le bleu, `tajine-couvercle-leve-email-craquele`,
  `tajine-couvercle-leve-terre-crue`, `tajine-couvercle-leve-blanc-laitage`). Les photos ouvertes sont recadrées
  et alignées sur la base de la photo fermée du même émail (base à la même place, fond et ombre de table retirés)
  et leur ligne de coupe couvercle / base (`split` dans `data.js`) tombe dans le vide entre les deux pièces.
  Jamais renommés, jamais recolorés, aucune tajine dessinée, aucun three.js, aucun canvas.
- `totalOf` = prix × quantité + 40 DH. `recommendSize(personnes, appétit)` : score = personnes × (0,8 / 1 / 1,25),
  Petite ≤ 2,6, Moyenne ≤ 4,6, sinon Grande.

## 5. Langue et accessibilité

- FR par défaut, AR fusha complète (RTL, `dir="rtl"`), bascule FR/AR dans l'en-tête, choix gardé (`dartin-lang`).
  Tous les textes ont leur version arabe ; les mises en page utilisent les propriétés logiques (`inset-inline`,
  `padding-inline`, `text-align: start`) et le rail/mur s'inverse en RTL.
- Libellés ARIA et `aria-pressed` / `aria-selected` mis à jour, `aria-live` sur le cadre de la cabine et les tailles.
- Aucun débordement horizontal à 360, 390, 430, 768, 1024, 1440 et 1920 (vérifié), aucune erreur console.
- En-tête : à ≤ 430 px, tailles réduites (mot-signe 24 px, bascule 36 px, pilule 36 px) pour que « Commander » tienne
  entièrement à 360 px ; le pied de page de Commander garde 68 px sous le texte pour ne jamais passer sous la pastille Web Lik.
- `prefers-reduced-motion: reduce` : pas d'animations ni de transforms, actes figés à p = 1, le mur passe en flux
  avec défilement horizontal natif, la tajine du tour n'apparaît qu'une fois (base + couvercle levé).

## 6. La pastille Web Lik

Inchangée : fixe, `inset-block-end: 16px`, `inset-inline-start: 16px`, `z-index: 95` (au-dessus du bandeau 85,
de l'en-tête 80 et de la barre d'achat 70), jamais déplacée. Clic : `https://wa.me/212619529213` avec le message
prérempli « Bonjour Web Lik, j'ai vu le site démo Dar Tin et je veux un site comme ça. ».

## 7. Captures de contrôle

`screenshots/` contient le jeu frais (JPEG) : pour FR et AR, à 1440 et 390 px, en-tête + cabine, ligne, matière
0 / 50 / 100 %, coupe (et cartes de tailles à 390), tournez-le à 0,35 / 0,45 / 0,50 / 0,55 / 0,65, mur début / fin,
reçu mi-impression / fin, commander ; plus le mode clair, le mouvement réduit et la cabine à 768 px.
