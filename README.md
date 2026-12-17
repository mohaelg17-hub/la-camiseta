# LA CAMISETA

Site web de la marque de maillots de football personnalisés **LA CAMISETA** : « Un maillot qui vous ressemble. »

Deux offres : des modèles existants à personnaliser, ou une création entièrement sur mesure.

Projet réalisé pour le Titre Professionnel Développeur Web et Web Mobile.

## Technologies

- **Front** : HTML5, CSS3 (mobile first), JavaScript
- **Back** : Node.js, Express
- **Bases de données** : MySQL (utilisateurs, maillots, commandes, devis) et MongoDB (réalisations)

## Structure

```
la-camiseta/
├── docs/        cahier des charges, maquettes, dossier de projet
├── frontend/    HTML, CSS, JS
│   └── js/maillot-svg.js   moteur de rendu des maillots (catalogue + atelier)
├── backend/     Node.js, Express
├── database/    scripts SQL, données de démonstration (JSON)
└── scripts/     outils (génération des visuels de maillots)
```

## Lancer le site (version statique)

Depuis la racine du projet : `npx serve frontend -l 3000`, puis ouvrir http://localhost:3000/index.html (la fiche produit charge ses données et nécessite donc un serveur).

Régénérer les visuels des maillots après modification de `database/donnees-demo/maillots.json` :

```
node scripts/generer-visuels.js
```

## Avancement

- [x] Cadrage
- [x] Maquettes (design intégré directement en HTML/CSS)
- [ ] Interfaces statiques (en cours : reste panier, connexion, espace client, back-office, pages légales)
- [ ] Base de données
- [ ] Back-end
- [ ] Front dynamique
- [ ] Sécurité et tests
- [ ] Dossier de projet et présentation

## Note

Les tarifs, délais et conditions commerciales affichés dans cette version sont des **données de démonstration**.

Les visuels de maillots sont générés en SVG (motifs classiques du football, sans logo ni marque de club existant) et seront remplacés par les photos officielles LA CAMISETA. Le logo affiché est provisoire.
