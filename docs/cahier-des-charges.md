# Cahier des charges : site web LA CAMISETA

## 1. Contexte

**LA CAMISETA** est une marque de maillots de football personnalisés, lancée en 2022 et aujourd'hui en phase de relance. Elle propose deux offres complémentaires :

1. **Les modèles disponibles** : des designs déjà conçus, personnalisables selon les options proposées.
2. **La création sur mesure** : un accompagnement complet, de l'idée au maillot final.

Le site doit faire comprendre cette double offre en quelques secondes, valoriser les réalisations et transformer le visiteur en demande de devis ou en commande.

**Promesse de marque** : « Un maillot qui vous ressemble. »

**Commanditaire** : LA CAMISETA.
**Développeur** : Mohamed (projet présenté pour le Titre Professionnel Développeur Web et Web Mobile).
**Document de référence** : Dossier de direction artistique et de conception du site internet (décembre 2026).

## 2. Objectifs

**Principal** : générer des demandes de personnalisation qualifiées et des commandes de maillots.

**Secondaires** :
- Présenter les modèles disponibles.
- Expliquer le service sur mesure.
- Montrer la qualité créative par des réalisations.
- Rassurer sur le déroulement d'une commande.
- Faciliter la prise de contact.
- Faire revenir les visiteurs (nouveautés, collections, réalisations).

**Priorité mobile** : le site est conçu mobile-first. Un visiteur doit pouvoir découvrir les modèles, comprendre l'offre et envoyer une demande depuis son téléphone.

## 3. Cibles

| Utilisateur | Description |
|---|---|
| Visiteur | Clubs, équipes de football et de futsal, associations, écoles, groupes d'amis, entreprises. Consulte sans compte. |
| Client | Compte créé : panier, commandes, suivi des demandes. |
| Administrateur | Équipe LA CAMISETA : gère le contenu, les devis et les commandes. |

## 4. Périmètre

**Inclus (phase 1 et éléments de la phase 2)** :
- Pages Accueil, Nos maillots, Création sur mesure, Réalisations, Comment ça marche, À propos, FAQ, Contact.
- Catalogue avec filtres par univers (classiques, modernes, audacieux, rétro, futsal) et fiches produit.
- Comptes clients et rôles (client, administrateur).
- Formulaire de devis et de création sur mesure avec pièce jointe et accusé de réception.
- Panier et commande des modèles existants.
- Galerie de réalisations.
- Back-office d'administration.

**Exclus** :
- Configurateur 3D de maillot.
- Paiement bancaire réel.
- Avis clients (le brief impose des avis réels et vérifiables).
- Espace de validation graphique avancé (phase 3).

**Données commerciales** : tarifs, minimums de commande, délais, matières, livraison, retours et paiement ne doivent pas être inventés. Le projet utilise des **données de démonstration**, signalées comme telles, à remplacer après validation par LA CAMISETA.

## 5. User stories

### Visiteur
- Je veux comprendre en quelques secondes la différence entre modèle existant et création sur mesure.
- Je veux parcourir le catalogue et filtrer par univers.
- Je veux voir la fiche d'un maillot : vues avant/arrière, détails, options, tailles.
- Je veux consulter les réalisations pour juger de la qualité créative.
- Je veux comprendre les étapes d'une création sur mesure.
- Je veux envoyer une demande de devis avec une pièce jointe depuis mon téléphone.
- Je veux consulter la FAQ.

### Client
- Je veux créer un compte, me connecter et me déconnecter de façon sécurisée.
- Je veux ajouter un maillot au panier et choisir ses options (taille, nom, numéro).
- Je veux valider une commande.
- Je veux suivre l'état de mes commandes et de mes demandes de devis.

### Administrateur
- Je veux ajouter, modifier et supprimer des maillots.
- Je veux publier et modifier des réalisations.
- Je veux consulter les demandes de devis et changer leur statut.
- Je veux consulter les commandes et changer leur statut.

## 6. Fonctionnalités et priorités

| Priorité | Fonctionnalité |
|---|---|
| Indispensable | Catalogue, filtres, fiches maillot |
| Indispensable | Formulaire de devis avec pièce jointe |
| Indispensable | Inscription, connexion, rôles |
| Indispensable | Back-office (maillots, devis, commandes) |
| Important | Galerie de réalisations |
| Important | Panier et commande |
| Important | Suivi des demandes et commandes |
| Bonus | Recherche, pages SEO par cible (club, futsal, association) |

## 7. Direction artistique (résumé)

Univers sportif, technique, affirmé et créatif. Le maillot est toujours le héros visuel.

| Couleur | Code | Usage |
|---|---|---|
| Noir Performance | `#0B0D10` | Navigation, footer, sections fortes |
| Blanc Éclatant | `#FFFFFF` | Respiration, textes sur fond sombre |
| Gris Technique | `#F2F4F6` | Fonds secondaires, cartes |
| Orange Électrique | `#FF5A1F` | Boutons principaux, liens actifs, accents |
| Bleu Cobalt | `#2457FF` | Accent secondaire ponctuel |

Répartition indicative : 55 % neutres clairs, 30 % neutres sombres, 10 % orange, 5 % bleu.

- **Typographies** : titres en police condensée sportive (Barlow Condensed, Oswald ou Archivo Black), texte en sans-serif lisible (Inter, Manrope ou DM Sans). Deux familles maximum.
- **Formes** : angles coupés et lignes obliques inspirés du symbole du logo, en petites touches.
- **Boutons** : rayon de 4 à 8 px, libellés explicites (« Voir les maillots », « Lancer mon projet », « Demander un devis »).
- **Logo** : conservé intact, version claire sur fond sombre et version sombre sur fond clair.
- **Animations** : courtes et utiles, pas de vidéo lourde en lecture automatique.

## 8. Contraintes techniques

- **Front-end** : HTML5, CSS3 (mobile first, responsive), JavaScript.
- **Back-end** : Node.js avec Express, architecture en couches (routes, contrôleurs, services, modèles).
- **Base relationnelle MySQL** : utilisateurs, maillots, catégories, options, commandes, lignes de commande, demandes de devis.
- **Base NoSQL MongoDB** : réalisations (contenu flexible : photos, contexte, choix créatifs).
- **Versionnement** : Git et GitHub, commits au format conventionnel.
- **Performance** : images optimisées, chargement rapide.
- **SEO** : URLs propres, titres et descriptions par page, structure Hn cohérente.
- **Accessibilité** : contrastes WCAG, textes alternatifs, navigation au clavier, états hover, focus et désactivé, information jamais transmise par la couleur seule.

## 9. Exigences de sécurité

- Mots de passe hachés (bcrypt).
- Requêtes SQL préparées (protection contre l'injection SQL).
- Échappement des données affichées (protection contre XSS).
- Protection CSRF sur les formulaires.
- Authentification par session ou JWT, vérification du rôle sur les routes d'administration.
- Pièces jointes : contrôle du type et de la taille des fichiers, renommage à l'enregistrement.
- Validation des données côté client et côté serveur.
- Secrets dans un fichier `.env` non versionné.
- Mentions légales, conditions de vente et gestion des données personnelles (RGPD).

## 10. Indicateurs de suivi

Clics vers « Créer mon maillot » et « Demander un devis », formulaires commencés et envoyés, demandes qualifiées, consultation des réalisations, abandon à chaque étape du parcours.

## 11. Correspondance avec les compétences du titre

| Compétence | Réalisation dans le projet |
|---|---|
| Maquetter des interfaces | Wireframes et maquettes mobile et desktop |
| Interfaces statiques | Pages HTML/CSS responsive intégrées |
| Partie dynamique | Filtres, panier, formulaires, appels API en JavaScript |
| Base relationnelle | Schéma MySQL (MCD, MLD, script SQL) |
| Accès aux données SQL et NoSQL | Requêtes MySQL, collection MongoDB des réalisations |
| Composants métier | Authentification, commande, devis, administration |

## 12. Planning prévisionnel

| Phase | Contenu |
|---|---|
| 1 | Cadrage et cahier des charges |
| 2 | Maquettes |
| 3 | Interfaces statiques |
| 4 | Base de données |
| 5 | Back-end |
| 6 | Front dynamique |
| 7 | Sécurité, tests, déploiement |
| 8 | Dossier de projet |
| 9 | Support de présentation |
| 10 | Répétition orale et livraison |
