/* LA CAMISETA : fiche produit (maillot.html?m=slug)
   Les données viennent de data/maillots.json ; à l'étape back-end : GET /api/maillots/:slug */
(function () {
  'use strict';

  const racine = document.getElementById('fiche');
  if (!racine) return;
  const { genererMaillot, panier } = window.LaCamiseta;

  const UNIVERS = { classique: 'Classique', moderne: 'Moderne', audacieux: 'Audacieux', retro: 'Rétro', futsal: 'Futsal' };
  const prix = (p) => p.toFixed(2).replace('.', ',') + ' €';
  const slug = new URLSearchParams(location.search).get('m');

  const tpl = (id) => document.getElementById(id).content.cloneNode(true);

  fetch('data/maillots.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((maillots) => {
      const m = maillots.find((x) => x.slug === slug);
      if (!m) return afficherIntrouvable();
      afficher(m);
      suggestions(maillots, m);
    })
    .catch(afficherIntrouvable);

  function afficherIntrouvable() {
    racine.replaceChildren(tpl('tpl-introuvable'));
    document.title = 'Maillot introuvable | LA CAMISETA';
  }

  function afficher(m) {
    racine.replaceChildren(tpl('tpl-fiche'));
    document.title = `Maillot ${m.nom} | LA CAMISETA`;
    document.querySelector('meta[name="description"]').content = `Maillot de football ${m.nom} (${UNIVERS[m.univers]}, ${m.coloris}) personnalisable avec nom, numéro et logo. ${m.description}`;
    document.querySelector('[data-ariane-nom]').textContent = m.nom;

    const $ = (s) => racine.querySelector(s);
    $('[data-univers]').textContent = `${UNIVERS[m.univers]}${m.nouveau ? ' · Nouveau' : ''}`;
    $('[data-nom]').textContent = m.nom;
    $('[data-prix]').textContent = 'dès ' + prix(m.prix);
    $('[data-desc]').textContent = m.description;
    $('[data-coloris]').textContent = m.coloris;
    $('[data-atelier]').href = `sur-mesure.html?modele=${encodeURIComponent(m.slug)}`;

    const form = $('#form-article');
    const vues = {
      avant: $('[data-vue="avant"]'),
      arriere: $('[data-vue="arriere"]'),
    };

    function rendre() {
      const nom = form.elements.flocageNom.value.trim();
      const numero = form.elements.flocageNumero.value.trim();
      vues.avant.innerHTML = genererMaillot({ ...m.design, vue: 'avant', id: 'fa' });
      vues.arriere.innerHTML = genererMaillot({ ...m.design, vue: 'arriere', nom: nom || 'La Camiseta', numero: numero || '10', id: 'fb' });
      vues.arriere.parentElement.querySelector('figcaption').textContent = nom || numero ? 'Dos : votre flocage' : 'Dos';
    }
    rendre();

    form.addEventListener('input', (e) => {
      if (e.target.name === 'flocageNumero') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2);
      if (e.target.name.startsWith('flocage')) rendre();
      if (e.target.name === 'taille') {
        $('#tailles-err').textContent = '';
        $('#bloc-tailles').removeAttribute('aria-invalid');
      }
    });

    // quantité
    const qte = form.elements.quantite;
    form.querySelectorAll('[data-qte]').forEach((b) => b.addEventListener('click', () => {
      qte.value = Math.min(99, Math.max(1, (parseInt(qte.value, 10) || 1) + Number(b.dataset.qte)));
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const taille = form.elements.taille.value;
      if (!taille) {
        $('#tailles-err').textContent = 'Choisissez une taille.';
        $('#bloc-tailles').setAttribute('aria-invalid', 'true');
        form.querySelector('input[name="taille"]').focus();
        return;
      }
      const article = {
        slug: m.slug,
        nom: m.nom,
        prix: m.prix,
        design: m.design,
        taille,
        flocageNom: form.elements.flocageNom.value.trim().toUpperCase(),
        flocageNumero: form.elements.flocageNumero.value.trim(),
        quantite: Math.min(99, Math.max(1, parseInt(qte.value, 10) || 1)),
      };
      panier.ajouter(article);
      notifier(article);
    });
  }

  function notifier(a) {
    const notif = document.getElementById('notif');
    notif.querySelector('[data-notif-visuel]').innerHTML = genererMaillot({ ...a.design, vue: 'avant', id: 'nt' });
    notif.querySelector('[data-notif-nom]').textContent = `${a.nom} × ${a.quantite}`;
    const flocage = [a.flocageNom, a.flocageNumero].filter(Boolean).join(' · ');
    notif.querySelector('[data-notif-details]').textContent = `Taille ${a.taille}${flocage ? ' · ' + flocage : ''}`;
    notif.hidden = false;
    requestAnimationFrame(() => notif.classList.add('est-visible'));
    clearTimeout(notifier.minuteur);
    notifier.minuteur = setTimeout(fermer, 6000);
    notif.querySelector('[data-fermer-notif]').onclick = fermer;
    function fermer() {
      notif.classList.remove('est-visible');
      setTimeout(() => { notif.hidden = true; }, 300);
    }
  }

  function suggestions(maillots, m) {
    const liste = document.getElementById('suggestions');
    if (!liste) return;
    const autres = maillots.filter((x) => x.slug !== m.slug)
      .sort((a, b) => (b.univers === m.univers) - (a.univers === m.univers))
      .slice(0, 4);
    autres.forEach((x) => {
      const li = tpl('tpl-carte').firstElementChild;
      li.querySelector('.vue-avant').src = `assets/img/maillots/${x.slug}-avant.svg`;
      li.querySelector('.vue-avant').alt = `Maillot ${x.nom}, vue de face`;
      li.querySelector('.vue-arriere').src = `assets/img/maillots/${x.slug}-arriere.svg`;
      const a = li.querySelector('a');
      a.href = `maillot.html?m=${encodeURIComponent(x.slug)}`;
      a.textContent = x.nom;
      li.querySelector('.produit__meta').textContent = `${UNIVERS[x.univers]} · ${x.coloris}`;
      li.querySelector('[data-prix]').textContent = 'dès ' + prix(x.prix) + ' ';
      liste.append(li);
    });
  }
})();
