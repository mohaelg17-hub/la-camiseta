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
    const mot = grille.dataset.catalogue || 'maillot';
    compteur.textContent = `${visibles} ${mot}${visibles > 1 ? 's' : ''}`;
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
  if (tri) tri.addEventListener('change', () => trier(tri.value));

  const depart = new URLSearchParams(window.location.search).get('univers');
  const valides = Array.from(puces, (b) => b.dataset.filtre);
  appliquer(valides.includes(depart) ? depart : 'tous');
})();

/* ---------- Panier (stocké dans le navigateur en attendant le back-end) ---------- */
window.LaCamiseta = window.LaCamiseta || {};
window.LaCamiseta.panier = (function () {
  const CLE = 'lacamiseta-panier';

  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { return []; }
  }
  function ecrire(lignes) {
    try { localStorage.setItem(CLE, JSON.stringify(lignes)); } catch (e) { /* stockage indisponible */ }
    majCompteur();
  }
  const nbArticles = () => lire().reduce((n, l) => n + l.quantite, 0);

  // Une même référence (modèle + taille + flocage) est regroupée sur une seule ligne
  function ajouter(article) {
    const lignes = lire();
    const cle = (l) => [l.slug, l.taille, l.flocageNom, l.flocageNumero].join('|');
    const existante = lignes.find((l) => cle(l) === cle(article));
    if (existante) existante.quantite = Math.min(99, existante.quantite + article.quantite);
    else lignes.push(article);
    ecrire(lignes);
  }

  function majCompteur() {
    const n = nbArticles();
    document.querySelectorAll('.compteur').forEach((c) => { c.textContent = n; });
    document.querySelectorAll('a[href="panier.html"].icone-btn').forEach((a) => {
      a.setAttribute('aria-label', `Panier, ${n} article${n > 1 ? 's' : ''}`);
    });
  }

  majCompteur();
  window.addEventListener('storage', majCompteur); // synchronise les onglets ouverts
  return { lire, ecrire, ajouter, nbArticles, majCompteur };
})();

/* ---------- Onglets (Comment ça marche) ---------- */
(function onglets() {
  document.querySelectorAll('[role="tablist"]').forEach((liste) => {
    const tabs = Array.from(liste.querySelectorAll('[role="tab"]'));
    const activer = (tab, focus) => {
      tabs.forEach((t) => {
        const actif = t === tab;
        t.setAttribute('aria-selected', String(actif));
        t.tabIndex = actif ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !actif;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activer(t));
      t.addEventListener('keydown', (e) => {
        const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (dir) activer(tabs[(i + dir + tabs.length) % tabs.length], true);
      });
    });
  });
})();

/* ---------- Validation générique des formulaires [data-valider] ----------
   Messages personnalisables via data-msg-requis, data-msg-format, data-msg-court
   (la validation serveur sera ajoutée à l'étape back-end) */
(function validation() {
  document.querySelectorAll('form[data-valider]').forEach((form) => {
    const alerte = form.querySelector('.alerte');
    let soumis = false;

    function message(champ) {
      const v = champ.validity;
      const d = champ.dataset;
      if (v.valueMissing) return d.msgRequis || 'Ce champ est obligatoire.';
      if (v.typeMismatch || v.patternMismatch) return d.msgFormat || 'Le format n\'est pas valide.';
      if (v.tooShort) return d.msgCourt || `${champ.minLength} caractères minimum.`;
      if (v.rangeUnderflow || v.rangeOverflow || v.badInput) return d.msgFormat || 'Valeur non valide.';
      return '';
    }
    function verifier(champ) {
      const msg = message(champ);
      const zone = document.getElementById(`${champ.id}-err`);
      if (zone) zone.textContent = msg;
      champ.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    }
    const champs = () => Array.from(form.querySelectorAll('input:not([type="hidden"]), select, textarea')).filter((c) => c.id);

    form.addEventListener('blur', (e) => { if (soumis && e.target.id) verifier(e.target); }, true);
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') verifier(e.target); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      soumis = true;
      const invalides = champs().filter((c) => !verifier(c));
      if (invalides.length) {
        if (alerte) {
          alerte.textContent = invalides.length === 1 ? 'Un champ est à corriger.' : `${invalides.length} champs sont à corriger.`;
          alerte.hidden = false;
        }
        invalides[0].focus();
        return;
      }
      if (alerte) alerte.hidden = true;
      // Démonstration : l'envoi réel (fetch vers l'API) sera branché à l'étape back-end
      const conf = document.getElementById(form.dataset.confirmation);
      if (conf) {
        form.hidden = true;
        conf.hidden = false;
        conf.focus();
      }
    });
  });
})();
