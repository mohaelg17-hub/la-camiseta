/* ==========================================================================
   LA CAMISETA : moteur de rendu des maillots en SVG
   Utilisé par l'atelier de création (navigateur) et par le script qui génère
   les visuels du catalogue (Node.js).

   genererMaillot({
     motif: 'uni' | 'rayures' | 'fines-rayures' | 'cerceaux' | 'echarpe' | 'moities'
            | 'quartiers' | 'chevron' | 'bande-centrale' | 'degrade',
     couleur1, couleur2, couleur3,   // fond, motif, finitions (col, poignets, texte)
     col: 'rond' | 'v' | 'polo',
     manches: true|false,            // manches de la couleur 2
     vue: 'avant' | 'arriere',
     nom, numero, sponsor,           // textes facultatifs
     id                              // préfixe unique si plusieurs SVG inline sur une page
   }) -> chaîne SVG
   ========================================================================== */
(function (racine) {
  'use strict';

  const CORPS_AVANT =
    'M160 38 C140 44 118 50 100 58 L30 132 L74 178 L108 150 C112 230 110 330 112 404 ' +
    'Q200 418 288 404 C290 330 288 230 292 150 L326 178 L370 132 L300 58 ' +
    'C282 50 260 44 240 38 C228 64 172 64 160 38 Z';
  const CORPS_ARRIERE =
    'M160 38 C140 44 118 50 100 58 L30 132 L74 178 L108 150 C112 230 110 330 112 404 ' +
    'Q200 418 288 404 C290 330 288 230 292 150 L326 178 L370 132 L300 58 ' +
    'C282 50 260 44 240 38 C226 46 174 46 160 38 Z';
  const MANCHE_G = 'M100 58 L30 132 L74 178 L108 150 C104 118 102 88 100 58 Z';
  const MANCHE_D = 'M300 58 L370 132 L326 178 L292 150 C296 118 298 88 300 58 Z';

  const echapper = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Assombrit / éclaircit une couleur hexadécimale (pour l'intérieur du col)
  function nuance(hex, f) {
    const n = parseInt(hex.replace('#', ''), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function motifSVG(motif, c2, ref) {
    let s = '';
    switch (motif) {
      case 'rayures':
        for (let x = 122; x < 400; x += 52) s += `<rect x="${x}" y="0" width="26" height="440" fill="${c2}"/>`;
        for (let x = 70; x > -60; x -= 52) s += `<rect x="${x}" y="0" width="26" height="440" fill="${c2}"/>`;
        break;
      case 'fines-rayures':
        for (let x = 8; x < 400; x += 22) s += `<rect x="${x}" y="0" width="4" height="440" fill="${c2}"/>`;
        break;
      case 'cerceaux':
        for (let y = 70; y < 440; y += 64) s += `<rect x="0" y="${y}" width="400" height="32" fill="${c2}"/>`;
        break;
      case 'echarpe':
        s = `<polygon points="80,40 150,40 330,420 260,420" fill="${c2}"/>`;
        break;
      case 'moities':
        s = `<rect x="200" y="0" width="200" height="440" fill="${c2}"/>`;
        break;
      case 'quartiers':
        s = `<rect x="200" y="0" width="200" height="220" fill="${c2}"/><rect x="0" y="220" width="200" height="220" fill="${c2}"/>`;
        break;
      case 'chevron':
        s = `<polygon points="100,90 200,170 300,90 300,140 200,220 100,140" fill="${c2}"/>`;
        break;
      case 'bande-centrale':
        s = `<rect x="150" y="0" width="100" height="440" fill="${c2}"/>`;
        break;
      case 'degrade':
        s = `<rect width="400" height="440" fill="url(#${ref}dg)"/>`;
        break;
    }
    return s;
  }

  function colSVG(col, c3, interieur, vue) {
    if (vue === 'arriere') {
      return `<path d="M160 38 C174 46 226 46 240 38" fill="none" stroke="${c3}" stroke-width="9" stroke-linecap="round"/>`;
    }
    // intérieur du col (dos visible par l'encolure)
    let s = `<path d="M160 38 C176 30 224 30 240 38 C228 64 172 64 160 38 Z" fill="${interieur}"/>`;
    if (col === 'v') {
      s = `<path d="M160 38 C176 30 224 30 240 38 L200 92 Z" fill="${interieur}"/>` +
          `<path d="M158 36 L200 94 L242 36" fill="none" stroke="${c3}" stroke-width="10" stroke-linejoin="round"/>`;
    } else if (col === 'polo') {
      s += `<path d="M160 38 L148 70 L190 74 L200 60 Z" fill="${c3}"/>` +
           `<path d="M240 38 L252 70 L210 74 L200 60 Z" fill="${c3}"/>` +
           `<path d="M200 60 V112" stroke="${c3}" stroke-width="3"/>` +
           `<circle cx="206" cy="78" r="2.6" fill="${c3}"/><circle cx="206" cy="96" r="2.6" fill="${c3}"/>` +
           `<path d="M160 38 C176 30 224 30 240 38" fill="none" stroke="${c3}" stroke-width="6"/>`;
    } else {
      s += `<path d="M160 38 C172 66 228 66 240 38" fill="none" stroke="${c3}" stroke-width="10" stroke-linecap="round"/>`;
    }
    return s;
  }

  function genererMaillot(o) {
    const opt = Object.assign({
      motif: 'uni', couleur1: '#FFFFFF', couleur2: '#0B0D10', couleur3: '#0B0D10',
      col: 'rond', manches: false, vue: 'avant', nom: '', numero: '', sponsor: '', id: 'm'
    }, o);
    const r = opt.id;
    const avant = opt.vue !== 'arriere';
    const corps = avant ? CORPS_AVANT : CORPS_ARRIERE;
    const interieur = nuance(opt.couleur1, -0.35);
    const police = "'Barlow Condensed', Impact, 'Arial Narrow', sans-serif";

    let textes = '';
    if (avant) {
      // symbole de la marque (cœur gauche vu de face) + écusson générique (cœur droit)
      textes += `<path d="M141 104 l9 -12 h11 l-9 12z" fill="${opt.couleur3}"/>`;
      textes += `<path d="M250 92 h22 v14 c0 10 -6 16 -11 19 c-5 -3 -11 -9 -11 -19z" fill="none" stroke="${opt.couleur3}" stroke-width="2.5"/>`;
      if (opt.sponsor) {
        textes += `<text x="200" y="210" text-anchor="middle" font-family="${police}" font-weight="800" font-size="40" letter-spacing="1" fill="${opt.couleur3}" stroke="${opt.couleur1}" stroke-width="5" paint-order="stroke">${echapper(opt.sponsor.toUpperCase().slice(0, 14))}</text>`;
      }
    } else {
      if (opt.nom) {
        textes += `<text x="200" y="118" text-anchor="middle" font-family="${police}" font-weight="800" font-size="32" letter-spacing="3" fill="${opt.couleur3}" stroke="${opt.couleur1}" stroke-width="5" paint-order="stroke">${echapper(opt.nom.toUpperCase().slice(0, 14))}</text>`;
      }
      if (opt.numero !== '') {
        textes += `<text x="200" y="300" text-anchor="middle" font-family="${police}" font-weight="800" font-size="168" fill="${opt.couleur3}" stroke="${opt.couleur1}" stroke-width="8" paint-order="stroke">${echapper(String(opt.numero).slice(0, 2))}</text>`;
      }
    }

    const manches = opt.manches ? `<path d="${MANCHE_G}" fill="${opt.couleur2}"/><path d="${MANCHE_D}" fill="${opt.couleur2}"/>` : '';
    const poignets = `<polygon points="30,132 74,178 84,168 40,122" fill="${opt.couleur3}"/><polygon points="370,132 326,178 316,168 360,122" fill="${opt.couleur3}"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440" role="img">
<defs>
  <clipPath id="${r}c"><path d="${corps}"/></clipPath>
  <linearGradient id="${r}dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${opt.couleur1}"/><stop offset="1" stop-color="${opt.couleur2}"/></linearGradient>
  <linearGradient id="${r}vol" x1="0" x2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#000" stop-opacity="0"/>
    <stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".78" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".28"/>
  </linearGradient>
  <linearGradient id="${r}bas" x1="0" y1="0" x2="0" y2="1"><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <filter id="${r}flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<g clip-path="url(#${r}c)">
  <rect width="400" height="440" fill="${opt.couleur1}"/>
  ${motifSVG(opt.motif, opt.couleur2, r)}
  ${manches}
  ${poignets}
  ${textes}
  <!-- volumes et plis du tissu -->
  <rect width="400" height="440" fill="url(#${r}vol)"/>
  <rect width="400" height="440" fill="url(#${r}bas)"/>
  <g filter="url(#${r}flou)">
    <path d="M128 250 C150 300 140 350 150 400" stroke="#000" stroke-opacity=".16" stroke-width="10" fill="none"/>
    <path d="M272 230 C255 290 268 340 255 400" stroke="#000" stroke-opacity=".14" stroke-width="10" fill="none"/>
    <path d="M180 140 C200 180 230 190 250 260" stroke="#fff" stroke-opacity=".14" stroke-width="14" fill="none"/>
    <path d="M108 150 C120 170 125 190 122 215" stroke="#000" stroke-opacity=".22" stroke-width="10" fill="none"/>
    <path d="M292 150 C280 170 275 190 278 215" stroke="#000" stroke-opacity=".22" stroke-width="10" fill="none"/>
  </g>
  <!-- coutures -->
  <path d="M100 58 C102 88 104 118 108 150" stroke="#000" stroke-opacity=".18" stroke-width="1.6" fill="none"/>
  <path d="M300 58 C298 88 296 118 292 150" stroke="#000" stroke-opacity=".18" stroke-width="1.6" fill="none"/>
  <path d="M116 394 Q200 408 284 394" stroke="#000" stroke-opacity=".22" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
</g>
${colSVG(opt.col, opt.couleur3, interieur, opt.vue)}
<path d="${corps}" fill="none" stroke="#0B0D10" stroke-opacity=".22" stroke-width="2" stroke-linejoin="round"/>
</svg>`;
  }

  const api = { genererMaillot };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else racine.LaCamiseta = Object.assign(racine.LaCamiseta || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
