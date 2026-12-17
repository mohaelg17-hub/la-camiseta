/* LA CAMISETA : atelier de création sur mesure + formulaire de projet */
(function () {
  'use strict';

  const atelier = document.getElementById('atelier');
  if (!atelier || !window.LaCamiseta) return;
  const { genererMaillot } = window.LaCamiseta;

  const CLE_STOCKAGE = 'lacamiseta-atelier';
  const NOMS_MOTIFS = {
    uni: 'Uni', rayures: 'Rayures', 'fines-rayures': 'Fines rayures', cerceaux: 'Cerceaux', echarpe: 'Écharpe',
    moities: 'Moitiés', quartiers: 'Quartiers', chevron: 'Chevron', 'bande-centrale': 'Bande centrale', degrade: 'Dégradé',
  };
  const NOMS_COLS = { rond: 'Col rond', v: 'Col V', polo: 'Col polo' };

  const apercu = document.getElementById('apercu');
  const recapVisuels = document.getElementById('recap-visuels');
  const recapListe = document.getElementById('recap-liste');
  const champDesign = document.getElementById('design');
  let vue = 'avant';

  /* ---------- Lecture de l'état de l'atelier ---------- */
  function lireEtat() {
    const f = atelier.elements;
    return {
      motif: f.motif.value,
      couleur1: f.couleur1.value,
      couleur2: f.couleur2.value,
      couleur3: f.couleur3.value,
      col: f.col.value,
      manches: f.manches.checked,
      nom: f.nom.value.trim(),
      numero: f.numero.value.trim(),
      sponsor: f.sponsor.value.trim(),
    };
  }

  const nomCouleur = (groupe) => atelier.querySelector(`input[name="${groupe}"]:checked`).dataset.nom;

  /* ---------- Rendu ---------- */
  function rendre() {
    const etat = lireEtat();

    apercu.innerHTML = genererMaillot({ ...etat, vue, id: 'ap' });
    apercu.setAttribute('aria-label',
      `Aperçu ${vue === 'avant' ? 'de face' : 'de dos'} : maillot ${NOMS_MOTIFS[etat.motif].toLowerCase()}, ` +
      `${nomCouleur('couleur1').toLowerCase()} et ${nomCouleur('couleur2').toLowerCase()}, ${NOMS_COLS[etat.col].toLowerCase()}`);

    // vignettes des motifs aux couleurs choisies
    atelier.querySelectorAll('[data-vignette]').forEach((el) => {
      el.innerHTML = genererMaillot({ ...etat, motif: el.dataset.vignette, nom: '', numero: '', sponsor: '', id: 'v-' + el.dataset.vignette });
    });

    document.getElementById('motif-choisi').textContent = NOMS_MOTIFS[etat.motif];
    ['couleur1', 'couleur2', 'couleur3'].forEach((g) => {
      atelier.querySelector(`[data-sortie="${g}"]`).textContent = nomCouleur(g);
    });

    // récapitulatif du formulaire
    if (recapVisuels) {
      recapVisuels.innerHTML =
        genererMaillot({ ...etat, vue: 'avant', id: 'ra' }) + genererMaillot({ ...etat, vue: 'arriere', id: 'rb' });
      const lignes = [
        ['Motif', NOMS_MOTIFS[etat.motif]],
        ['Couleurs', `${nomCouleur('couleur1')} / ${nomCouleur('couleur2')}`],
        ['Finitions', nomCouleur('couleur3')],
        ['Col', NOMS_COLS[etat.col]],
        ['Manches', etat.manches ? 'Couleur du motif' : 'Couleur principale'],
        ['Marquage', [etat.nom, etat.numero].filter(Boolean).join(' · ') || 'Aucun'],
        ['Sponsor', etat.sponsor || 'Aucun'],
      ];
      recapListe.innerHTML = '';
      lignes.forEach(([dt, dd]) => {
        const div = document.createElement('div');
        const t = document.createElement('dt');
        const d = document.createElement('dd');
        t.textContent = dt;
        d.textContent = dd; // textContent : pas d'injection HTML possible
        div.append(t, d);
        recapListe.append(div);
      });
    }

    champDesign.value = JSON.stringify(etat);
    try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
  }

  /* ---------- Restauration du dernier maillot composé ---------- */
  function restaurer() {
    let etat;
    try { etat = JSON.parse(localStorage.getItem(CLE_STOCKAGE)); } catch (e) { return; }
    if (!etat) return;
    const f = atelier.elements;
    ['motif', 'couleur1', 'couleur2', 'couleur3', 'col'].forEach((n) => {
      const radio = atelier.querySelector(`input[name="${n}"][value="${CSS.escape(etat[n] || '')}"]`);
      if (radio) radio.checked = true;
    });
    f.manches.checked = !!etat.manches;
    f.nom.value = etat.nom || '';
    f.numero.value = (etat.numero || '').replace(/\D/g, '').slice(0, 2);
    f.sponsor.value = etat.sponsor || '';
  }

  /* ---------- Événements de l'atelier ---------- */
  atelier.addEventListener('input', (e) => {
    if (e.target.name === 'numero') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2);
    // un nom ou un numéro saisi : on montre le dos
    if ((e.target.name === 'nom' || e.target.name === 'numero') && vue !== 'arriere') changerVue('arriere');
    if (e.target.name === 'sponsor' && vue !== 'avant') changerVue('avant');
    rendre();
  });
  atelier.addEventListener('submit', (e) => e.preventDefault());

  function changerVue(nouvelle) {
    vue = nouvelle;
    atelier.querySelectorAll('[data-vue]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vue === vue)));
    apercu.classList.remove('anim');
    void apercu.offsetWidth; // relance l'animation
    apercu.classList.add('anim');
    rendre();
  }
  atelier.querySelectorAll('[data-vue]').forEach((b) => b.addEventListener('click', () => changerVue(b.dataset.vue)));

  document.getElementById('reinitialiser').addEventListener('click', () => {
    atelier.reset();
    try { localStorage.removeItem(CLE_STOCKAGE); } catch (e) { /* rien */ }
    changerVue('avant');
  });

  /* ---------- Départ depuis un modèle du catalogue (?modele=slug) ---------- */
  function appliquerModele(design) {
    ['motif', 'couleur1', 'couleur2', 'couleur3', 'col'].forEach((n) => {
      const radio = atelier.querySelector(`input[name="${n}"][value="${CSS.escape(design[n] || '')}"]`);
      if (radio) radio.checked = true;
    });
    atelier.elements.manches.checked = !!design.manches;
  }

  restaurer();
  rendre();

  const modele = new URLSearchParams(location.search).get('modele');
  if (modele) {
    fetch('data/maillots.json')
      .then((r) => r.json())
      .then((maillots) => {
        const m = maillots.find((x) => x.slug === modele);
        if (!m) return;
        appliquerModele(m.design);
        rendre();
        const info = document.getElementById('info-modele');
        if (info) {
          info.textContent = `Point de départ : le modèle ${m.nom}. Modifiez-le librement.`;
          info.hidden = false;
        }
      })
      .catch(() => { /* pas de modèle : l'atelier reste utilisable */ });
  }

  /* ======================================================================
     Formulaire de projet : validation côté client
     (la validation serveur sera ajoutée à l'étape back-end)
     ====================================================================== */
  const form = document.getElementById('formulaire-projet');
  if (!form) return;

  const TYPES_AUTORISES = ['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf'];
  const EXTENSIONS = /\.(png|jpe?g|svg|pdf)$/i;
  const TAILLE_MAX = 5 * 1024 * 1024;
  const NB_MAX = 3;

  const alerte = document.getElementById('alerte');
  const inputFichiers = document.getElementById('fichiers');
  const listeFichiers = document.getElementById('liste-fichiers');
  const depot = document.getElementById('depot');
  let soumisUneFois = false;

  const formatTaille = (o) => (o < 1024 * 1024 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`);

  // date minimale : aujourd'hui
  const aujourdhui = new Date();
  const iso = new Date(aujourdhui.getTime() - aujourdhui.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.elements.date_souhaitee.min = iso;

  function messageErreur(champ) {
    const v = champ.validity;
    switch (champ.name) {
      case 'nom':
        if (v.valueMissing) return 'Indiquez votre nom et prénom.';
        break;
      case 'email':
        if (v.valueMissing) return 'Indiquez votre adresse e-mail.';
        if (v.typeMismatch) return "L'adresse e-mail n'est pas valide (exemple : nom@domaine.fr).";
        break;
      case 'telephone':
        if (v.patternMismatch) return 'Numéro invalide (exemple : 06 12 34 56 78).';
        break;
      case 'structure':
        if (v.valueMissing) return 'Choisissez le type de structure.';
        break;
      case 'quantite':
        if (v.valueMissing) return 'Indiquez un nombre approximatif de maillots.';
        if (v.rangeUnderflow || v.rangeOverflow || v.badInput || v.stepMismatch) return 'Indiquez un nombre entier entre 1 et 2000.';
        break;
      case 'date_souhaitee':
        if (v.rangeUnderflow) return 'La date doit être dans le futur.';
        break;
      case 'message':
        if (v.valueMissing) return 'Décrivez votre projet en quelques mots.';
        if (v.tooShort) return `Encore ${champ.minLength - champ.value.length} caractère(s) minimum.`;
        break;
      case 'rgpd':
        if (v.valueMissing) return 'Vous devez accepter pour que nous puissions vous répondre.';
        break;
    }
    return '';
  }

  function erreurFichiers() {
    const fichiers = Array.from(inputFichiers.files);
    if (fichiers.length > NB_MAX) return `${NB_MAX} fichiers maximum.`;
    for (const f of fichiers) {
      if (!TYPES_AUTORISES.includes(f.type) && !EXTENSIONS.test(f.name)) return `« ${f.name} » : format non accepté (PNG, JPG, SVG ou PDF).`;
      if (f.size > TAILLE_MAX) return `« ${f.name} » dépasse 5 Mo.`;
    }
    return '';
  }

  function afficher(champ, message) {
    const zone = document.getElementById(`${champ.id}-err`);
    if (zone) zone.textContent = message;
    champ.setAttribute('aria-invalid', String(!!message));
  }

  function verifier(champ) {
    const msg = champ === inputFichiers ? erreurFichiers() : messageErreur(champ);
    afficher(champ, msg);
    return !msg;
  }

  const champsAVerifier = () => Array.from(form.querySelectorAll('input:not([type="hidden"]), select, textarea'));

  form.addEventListener('blur', (e) => { if (soumisUneFois && e.target.matches('input, select, textarea')) verifier(e.target); }, true);
  form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') verifier(e.target); });

  // fichiers : liste + glisser-déposer
  inputFichiers.addEventListener('change', () => {
    listeFichiers.innerHTML = '';
    Array.from(inputFichiers.files).forEach((f) => {
      const li = document.createElement('li');
      const nom = document.createElement('span');
      const taille = document.createElement('span');
      nom.textContent = f.name;
      taille.textContent = formatTaille(f.size);
      li.append(nom, taille);
      listeFichiers.append(li);
    });
    verifier(inputFichiers);
  });
  ['dragenter', 'dragover'].forEach((t) => depot.addEventListener(t, () => depot.classList.add('survol')));
  ['dragleave', 'drop'].forEach((t) => depot.addEventListener(t, () => depot.classList.remove('survol')));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    soumisUneFois = true;
    rendre(); // design à jour dans le champ caché

    const invalides = champsAVerifier().filter((c) => !verifier(c));
    if (invalides.length) {
      alerte.textContent = invalides.length === 1
        ? 'Un champ est à corriger avant l\'envoi.'
        : `${invalides.length} champs sont à corriger avant l'envoi.`;
      alerte.hidden = false;
      invalides[0].focus();
      return;
    }
    alerte.hidden = true;

    // Démonstration : à l'étape back-end, envoi réel avec fetch('/api/devis', { method: 'POST', body: new FormData(form) })
    const ref = 'LC-' + iso.replace(/-/g, '').slice(2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const conf = document.getElementById('confirmation');
    conf.querySelector('[data-conf="nom"]').textContent = form.elements.nom.value.trim().split(' ')[0];
    conf.querySelector('[data-conf="ref"]').textContent = ref;
    conf.querySelector('[data-conf="email"]').textContent = form.elements.email.value.trim();
    form.hidden = true;
    conf.hidden = false;
    conf.focus();
    conf.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
