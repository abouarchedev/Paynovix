# Paynovix

**Vos finances, sous contrôle.** Paynovix est une application pédagogique de suivi des dépenses personnelles. Elle permet de comprendre ses flux financiers, de construire un budget et de visualiser ses habitudes de dépense.

## Démarrage

Prérequis : Node.js 22.12 ou version ultérieure et npm.

```bash
npm install
npm run dev
```

Ouvrir l’adresse locale affichée par Vite, généralement http://localhost:5173. Créer un compte local ou utiliser **Explorer la démonstration** pour consulter des exemples fictifs.

```bash
npm run lint
npm test
npm run build
npm run preview
```

Le déploiement statique doit rediriger les URL de l’application vers `index.html`. Web Crypto requiert HTTPS ou une adresse locale approuvée par le navigateur.

## Fonctionnalités

- Connexion, inscription, profil et session temporaire ou persistante.
- Tableau de bord, filtres de période, graphiques et thèmes clair et sombre.
- Cartes fictives multiples avec onze thèmes, réseau, titulaire, aperçu, carte principale et archivage. Un seul solde global est partagé par les cartes.
- Transactions avec détails, nature de l’opération, marchand, bénéficiaire, expéditeur et carte facultative. Recherche, filtre par carte, tri, pagination et export CSV.
- Catalogue local de marchands et suggestions personnalisées réutilisables.
- Photo de profil PNG, JPEG ou WebP redimensionnée localement, avatars prédéfinis et couleurs personnalisables.
- Solde initial en MAD à l’inscription et modifiable depuis le tableau de bord ou les paramètres.
- Catégories personnalisables avec protection des catégories utilisées, budgets récurrents mensuels et alertes.
- Saisie multidevise, convertisseur indépendant, rapports, sauvegarde et import JSON.
- Données fictives facultatives et réinitialisation confirmée dans les paramètres.

## Aperçu

Depuis la page de connexion, cliquez sur **Explorer la démonstration**. Le tableau de bord vous accueille avec **« Bonjour, Monsieur ! »** et affiche des transactions, des budgets et des cartes fictives.

[Ressources et vérifications de la refonte](docs/UI-RESOURCES.md)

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

## Évolutions possibles

Ajouter des plafonds propres à chaque mois, l’import de relevés CSV et une couverture de bout en bout dans plusieurs navigateurs.

## Auteurs

- Membre 1 — à compléter
- Membre 2 — à compléter
- Membre 3 — à compléter
