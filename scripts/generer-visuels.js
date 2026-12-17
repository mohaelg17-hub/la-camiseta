/* Génère les visuels SVG (avant / arrière) des maillots de démonstration.
   Usage : node scripts/generer-visuels.js */
const fs = require('fs');
const path = require('path');
const { genererMaillot } = require('../frontend/js/maillot-svg.js');

const racine = path.join(__dirname, '..');
const maillots = require(path.join(racine, 'database/donnees-demo/maillots.json'));
const sortie = path.join(racine, 'frontend/assets/img/maillots');

fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });

for (const m of maillots) {
  for (const vue of ['avant', 'arriere']) {
    const svg = genererMaillot({ ...m.design, vue, nom: 'La Camiseta', numero: 10 });
    fs.writeFileSync(path.join(sortie, `${m.slug}-${vue}.svg`), svg);
  }
}
console.log(`${maillots.length * 2} visuels générés dans frontend/assets/img/maillots`);

// Réalisations (collection MongoDB à l'étape base de données)
const realisations = require(path.join(racine, 'database/donnees-demo/realisations.json'));
const sortieReal = path.join(racine, 'frontend/assets/img/realisations');
fs.rmSync(sortieReal, { recursive: true, force: true });
fs.mkdirSync(sortieReal, { recursive: true });
for (const r of realisations) {
  fs.writeFileSync(path.join(sortieReal, `${r.slug}.svg`), genererMaillot({ ...r.design, vue: 'avant' }));
}
console.log(`${realisations.length} visuels de réalisations générés`);

// Copie des données pour le front (remplacé par l'API à l'étape back-end)
fs.mkdirSync(path.join(racine, 'frontend/data'), { recursive: true });
fs.copyFileSync(path.join(racine, 'database/donnees-demo/maillots.json'), path.join(racine, 'frontend/data/maillots.json'));
console.log('Données copiées dans frontend/data/maillots.json');
