# Paynovix

**Vos finances, sous contrôle.** Paynovix est une application pédagogique de suivi des dépenses personnelles. Elle permet de comprendre ses flux financiers, de construire un budget et de visualiser ses habitudes de dépense.

## Démarrage

Prérequis : Node.js 22.12 ou version ultérieure et npm.

```bash
npm ci
npm run dev
```

Ouvrir l’adresse locale affichée par Vite, généralement http://localhost:3000. Créer un compte local ou utiliser **Explorer la démonstration** pour consulter des exemples fictifs.

```bash
npm run lint
npm run test
npm run build
npm audit
npm run preview
```

## Déploiement statique

Pour publier sur GitHub Pages, sélectionner **GitHub Actions** dans les paramètres Pages du dépôt. Le workflow `deploy.yml` vérifie et publie automatiquement le site après chaque modification de `main`. La navigation utilise des liens avec `#` sur GitHub Pages pour permettre le rechargement direct des pages.

Adresse de publication : [Paynovix sur GitHub Pages](https://abouarchedev.github.io/Paynovix/).

Le fichier `vercel.json` prépare le préréglage Vite, le build et la réécriture des routes vers `index.html`. Dans Vercel, utiliser la racine du dépôt et Node.js 22. Le répertoire de sortie est `dist`. Aucun secret ni variable d’environnement n’est nécessaire. Web Crypto requiert HTTPS ou un hôte local approuvé par le navigateur. [Documentation Vite sur Vercel](https://vercel.com/docs/frameworks/frontend/vite)

Le workflow GitHub Actions exécute `npm ci`, le lint, les tests et le build sur les demandes de fusion et les modifications de `main`.

## Fonctionnalités

- Connexion, inscription, profil et session temporaire ou persistante.
- Tableau de bord, filtres de période, graphiques et thèmes clair et sombre.
- Cartes fictives multiples avec six thèmes proposés, réseau, titulaire, aperçu, carte principale et archivage. Un seul solde global est partagé par les cartes.
- Transactions avec détails, nature de l’opération, marchand, bénéficiaire, expéditeur et carte facultative. Recherche, filtre par carte, tri, pagination et export CSV.
- Catalogue local de marchands et suggestions personnalisées réutilisables.
- Photo de profil PNG, JPEG ou WebP redimensionnée localement, avatars prédéfinis et couleurs personnalisables.
- Solde initial en MAD à l’inscription et modifiable depuis le tableau de bord ou les paramètres.
- Catégories personnalisables avec protection des catégories utilisées, budgets récurrents mensuels et alertes.
- Saisie multidevise, convertisseur indépendant, rapports, sauvegarde et import JSON.
- Données fictives facultatives et réinitialisation confirmée dans les paramètres.
- Objectifs d’épargne, abonnements mensuels, calendrier financier mensuel et comptes locaux avec transferts internes. Les comptes sans association peuvent être supprimés. Les abonnements peuvent être modifiés, arrêtés ou repris.
- Budgets propres à un mois ou récurrents et bilan mensuel comparatif.
- Import CSV Paynovix avec aperçu, validation et détection des doublons. Sélection de transactions pour l’export.
- Masquage des montants, historique de notifications et personnalisation du tableau de bord.

## Aperçu

Depuis la page de connexion, cliquez sur **Explorer la démonstration**. Le tableau de bord vous accueille avec **« Bonjour, Monsieur ! »** et affiche des transactions, des budgets et des cartes fictives.

![Planification Paynovix avec des données fictives](docs/audit-planification.jpg)

[Budgets sur mobile en mode sombre](docs/audit-budget-mobile.jpg) · [Rapport d’audit](docs/AUDIT.md) · [Ressources UI](docs/UI-RESOURCES.md)

## Style du code

Le code utilise une indentation de deux espaces et des noms explicites. Le fichier `.prettierrc.json` fixe le format commun pour JavaScript, JSX et CSS. La commande `npm exec --yes --package=prettier@3.6.2 -- prettier --write src test` permet de réappliquer ce format si nécessaire.

## Stack et architecture

React et React Router DOM pour les pages, Vite pour le développement et le build, Bootstrap 5 et CSS personnalisé pour l’interface, Lucide React pour les icônes, Recharts pour les graphiques et React Toastify pour les notifications. Les contextes React et les hooks regroupent les états partagés.

- `src/App.jsx` associe les routes aux pages de `src/pages/`.
- `src/components/` regroupe la navigation, le tableau de bord, les transactions, les graphiques, la carte virtuelle et les composants communs.
- `src/context/` gère la session, les données financières et les taux. `src/hooks/` donne accès aux taux et applique le thème.
- `src/services/` gère le stockage, l’authentification, la préparation des photos et l’API de devises. `src/utils/` regroupe les calculs, les dates, la validation et les exports.
- `src/data/` contient les listes de référence, le compte vide et les exemples. `src/assets/` et `src/styles/` contiennent le logo et les styles.
- `test/` contient les tests Node.

## Taux de change

[ExchangeRate-API Open Access](https://www.exchangerate-api.com/docs/free) constitue l’unique API externe. La requête Fetch utilise [la base MAD](https://open.er-api.com/v6/latest/MAD), sans compte, carte bancaire ni clé. Le service fournit MAD, EUR, USD, GBP, CAD, CHF, JPY, SAR et AED. Les taux sont indicatifs et actualisés quotidiennement. L’attribution figure dans l’application. Les [conditions du service](https://www.exchangerate-api.com/terms) permettent la mise en cache pour usage local et interdisent la redistribution des données du fournisseur.

Le cache local expire à la prochaine publication annoncée. L’actualisation manuelle est espacée, les appels simultanés sont regroupés, une requête reste ouverte au plus huit secondes et le code HTTP 429 déclenche une temporisation. En cas de panne, l’interface indique l’état du cache et peut conserver les derniers taux valides. Un taux manuel est prévu pour une conversion sans taux et pour une transaction historique. Si le taux d’affichage est indisponible, l’application utilise le MAD.

Chaque transaction conserve le montant et la devise d’origine, la contre-valeur en MAD, et le taux, la date et la provenance utilisés. Une nouvelle cotation ne modifie pas les transactions enregistrées. Les montants sont enregistrés en unités minimales entières. Les centimes s’appliquent aux devises prises en charge, sauf au JPY, qui est stocké en yens entiers.

## Cartes et solde

Une carte comporte quatre chiffres fictifs. Elle peut être archivée tout en conservant son historique. La suppression est réservée aux cartes sans transaction associée. Le titulaire reprend le nom du profil tant qu’aucun nom personnalisé n’a été saisi pour la carte.

Le solde total correspond au solde initial, augmenté des revenus et diminué des dépenses. Le solde initial demeure en MAD et reste exclu des revenus, des dépenses, des budgets et du taux d’épargne.

## Persistance et confidentialité

Les transactions, catégories, budgets et préférences sont stockés par identifiant de compte dans `localStorage`. Le navigateur stocke l’identifiant de session dans `sessionStorage` ou `localStorage`, selon l’option « Se souvenir de moi ». La sauvegarde JSON restaure les données financières et les préférences après validation. Le profil inclus dans l’export sert de référence et les identifiants de connexion restent indépendants de l’import. Le fournisseur reçoit uniquement une requête publique pour les taux en base MAD. Les photos restent sur l’appareil et peuvent figurer dans la sauvegarde JSON choisie par l’utilisateur.

Les sauvegardes restent en version 1. À la lecture, les anciennes données héritent d’une carte fictive reprenant l’apparence enregistrée, d’un avatar par défaut et d’un catalogue personnel vide. Les anciens mouvements conservent leurs montants, taux et métadonnées historiques. Les nouveaux champs de transaction sont facultatifs.

L’authentification est conçue pour un projet pédagogique. PBKDF2-SHA-256 avec un sel aléatoire protège les mots de passe contre leur lecture directe, mais le navigateur reste sous le contrôle de la personne qui y accède. Les sessions et données sont modifiables depuis les outils du navigateur. Cette architecture ne convient pas à une utilisation en production et n’assure ni chiffrement des données financières ni synchronisation entre appareils. La carte virtuelle est fictive.

## Récupération et limites

Une donnée financière illisible ouvre un écran de récupération. Le texte brut peut être téléchargé, puis une sauvegarde JSON version 1 validée peut être restaurée. La restauration archive le texte d’origine localement. Si le stockage manque de place, la restauration s’arrête et l’ancienne valeur reste en place. Les registres bruts de comptes contiennent des empreintes de mots de passe. Conservez leur export en privé.

Les anciennes données conservent leur solde et leurs transactions dans le compte principal. Les comptes supplémentaires commencent à zéro. Un transfert interne modifie deux soldes locaux et ne crée aucun flux global. En mode masqué, les exports et les formulaires explicitement ouverts conservent les valeurs nécessaires.

## Guide rapide

Le tableau de bord propose un guide. Ajoutez un mouvement depuis Transactions, fixez une enveloppe dans Budgets, puis consultez le calendrier dans Planification et les Rapports. Le bouton Imprimer / PDF permet de sauvegarder le rapport dans la boîte d’impression du navigateur. La dernière suppression effectuée via les actions courantes peut être annulée pendant la session, jusqu’à la fermeture du message ou une nouvelle suppression.

## Roadmap

- Étendre l’import à d’autres formats de CSV via la correspondance des colonnes.
- Ajouter une suite de navigation reproductible dans plusieurs navigateurs et sur appareil physique.
- Vérifier les liens profonds et les en-têtes de sécurité sur un déploiement HTTPS autorisé.

## Auteurs

- Aymen Abouarche
- Eddoubaji Mohammed Amine
- Hadrami Mohamed Reda
