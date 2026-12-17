/* LA CAMISETA : scripts communs à toutes les pages */

/* ---------- Menu mobile ---------- */
(function menuMobile() {
  const bouton = document.querySelector('.burger');
  const menu = document.getElementById('menu-mobile');
  if (!bouton || !menu) return;

  const fermer = () => {
    menu.classList.remove('est-ouvert');
    bouton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    bouton.focus();
  };

  bouton.addEventListener('click', () => {
    menu.classList.add('est-ouvert');
    bouton.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    menu.querySelector('a, button').focus();
  });

  menu.querySelector('[data-fermer-menu]').addEventListener('click', fermer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('est-ouvert')) fermer();
  });
})();

/* ---------- Catalogue : filtres par univers + tri ---------- */
(function catalogue() {
  const grille = document.querySelector('[data-catalogue]');
  if (!grille) return;

  const puces = document.querySelectorAll('[data-filtre]');
  const tri = document.getElementById('tri');
  const compteur = document.querySelector('[data-resultats]');
  const vide = document.querySelector('[data-aucun-resultat]');
  const produits = Array.from(grille.children);

  function appliquer(univers) {
    let visibles = 0;
    produits.forEach((p) => {
      const ok = univers === 'tous' || p.dataset.univers === univers;
      p.hidden = !ok;
      if (ok) visibles++;
    });
    puces.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtre === univers)));
    compteur.textContent = `${visibles} maillot${visibles > 1 ? 's' : ''}`;
    vide.hidden = visibles > 0;

    // URL partageable sans rechargement
    const url = new URL(window.location);
    if (univers === 'tous') url.searchParams.delete('univers');
    else url.searchParams.set('univers', univers);
    history.replaceState(null, '', url);
  }

  function trier(critere) {
    const ordre = [...produits].sort((a, b) => {
      if (critere === 'prix-asc') return a.dataset.prix - b.dataset.prix;
      if (critere === 'prix-desc') return b.dataset.prix - a.dataset.prix;
      if (critere === 'nom') return a.dataset.nom.localeCompare(b.dataset.nom, 'fr');
      return a.dataset.ordre - b.dataset.ordre; // nouveautés
    });
    ordre.forEach((p) => grille.appendChild(p));
  }

  produits.forEach((p, i) => { p.dataset.ordre = i; });
  puces.forEach((b) => b.addEventListener('click', () => appliquer(b.dataset.filtre)));
  tri.addEventListener('change', () => trier(tri.value));

  const depart = new URLSearchParams(window.location.search).get('univers');
  const valides = Array.from(puces, (b) => b.dataset.filtre);
  appliquer(valides.includes(depart) ? depart : 'tous');
})();
