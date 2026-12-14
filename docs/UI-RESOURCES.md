# Ressources UI de Paynovix

La refonte conserve React, Bootstrap 5, Lucide React, Recharts et React Toastify. Le projet utilise ses propres composants JSX et ses propres styles. Le build charge les fichiers Reboot, Grid et Utilities de Bootstrap au lieu de sa feuille complète. Aucune dépendance npm n’a été ajoutée ou supprimée. Aucun fichier de licence du projet n’a été modifié.

## Code externe utilisé

| Ressource | Licence | Intégration |
| --- | --- | --- |
| [Bootstrap 5.3](https://getbootstrap.com/docs/5.3/examples/) · [grille](https://getbootstrap.com/docs/5.3/layout/grid/) · [licence](https://getbootstrap.com/docs/5.3/about/license/) | MIT pour le code distribué | `src/main.jsx` importe Reboot, Grid et Utilities depuis la dépendance existante. La grille organise le convertisseur et les utilitaires gèrent les actions des en-têtes et le texte réservé aux lecteurs d’écran. La palette et les composants visuels sont définis dans `src/styles/`. |
| [Lucide React](https://lucide.dev/) · [Recharts](https://recharts.org/) · [React Toastify](https://fkhadra.github.io/react-toastify/introduction/) | Dépendances existantes, respectivement ISC avec exceptions indiquées par Lucide, MIT et MIT | Les mêmes bibliothèques assurent les icônes, les graphiques et les notifications. Les adaptations de thème, d’animation et de libellés sont dans `src/components/` et `src/styles/`. |

Les marques et fichiers graphiques des galeries consultées ne sont pas inclus. Les mentions du fournisseur de taux restent visibles dans les listes et le convertisseur.

## Modèles adaptés en JSX et CSS Paynovix

| Ressource consultée | Motif retenu et adaptation | Fichiers |
| --- | --- | --- |
| [Tabler UI](https://docs.tabler.io/ui) · [navigation verticale](https://preview.tabler.io/layout-vertical.html) · [cartes](https://docs.tabler.io/ui/components/card) · [tableaux](https://preview.tabler.io/tables.html) · [connexion](https://preview.tabler.io/sign-in.html) · [licence MIT](https://github.com/tabler/tabler/blob/dev/LICENSE) | Référence principale pour la navigation latérale, l’indicateur actif, la hiérarchie des cartes et la distinction entre filtres et résultats. Les cartes Paynovix utilisent leurs propres couleurs et valeurs financières. Le formulaire d’authentification garde ses actions locales. | `Layout.jsx`, `Dashboard.jsx`, `Stat.jsx`, `Transactions.jsx`, `Period.jsx`, `Auth.jsx`, styles correspondants |
| [CoreUI React](https://coreui.io/react/) · [tableaux](https://coreui.io/react/docs/components/table/) · [pagination](https://coreui.io/react/docs/components/pagination/) · [modales](https://coreui.io/react/docs/components/modal/) · [licence MIT](https://github.com/coreui/coreui-react#copyright-and-license) | Actions de ligne accessibles, pagination précédente/suivante avec plage visible et dialogues à en-tête distinct. Les cellules sont réorganisées en cartes sur petit écran en conservant la structure sémantique du tableau. | `Transactions.jsx`, `RowActions.jsx`, `Modal.jsx`, `controls.css`, `responsive.css` |
| [React Bootstrap](https://react-bootstrap.github.io/) · [modales](https://react-bootstrap.github.io/docs/components/modal/) · [licence MIT](https://github.com/react-bootstrap/react-bootstrap) | Comportement de dialogue avec gestion du focus. Paynovix conserve le dialogue natif, ferme avec Échap et rend le focus au déclencheur quand il est encore présent. | `Modal.jsx`, `controls.css` |
| [React Bits](https://reactbits.dev/) · [Count Up](https://reactbits.dev/text-animations/count-up) · [dépôt et licence MIT + Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | Interpolation visuelle d’un montant lorsqu’il change. L’implémentation locale utilise `requestAnimationFrame`, formate toujours en fr-MA et expose immédiatement la valeur exacte aux lecteurs d’écran. La variante React Bits examinée s’appuie sur Motion. | `Stat.jsx`, `useReducedMotion.js` |
| [Uiverse](https://uiverse.io/) · [sélecteurs CSS](https://uiverse.io/ui/css-toggle-switches) · [Ink and Daylight Switch, MIT affichée sur la fiche](https://uiverse.io/uiverse-astronaut/young-firefox-56) · [interrupteurs Bootstrap](https://getbootstrap.com/docs/5.3/forms/checks-radios/) | Interrupteur compact à deux états avec une véritable case à cocher, un libellé visible, un état de focus et une couleur issue du thème. L’animation de chargement du change est également réalisée en CSS Paynovix. | `SettingsPage.jsx`, `RateList.jsx`, `controls.css`, `dashboard.css` |

Ces adaptations reprennent des comportements et des principes d’interface. Elles sont développées dans Paynovix, sans intégration des sources de Tabler, CoreUI, React Bootstrap, React Bits ou Uiverse.

## Inspirations visuelles et accès

- Les références initiales de Paynovix ont guidé la disposition du tableau de bord et les proportions de la carte.
- Les collections publiques [Fintech](https://mobbin.com/explore/mobile/app-categories/fintech-app-design) et [Finance](https://mobbin.com/explore/mobile/app-categories/finance) de Mobbin ont servi à examiner la hiérarchie solde, opérations et actions sur mobile, notamment dans les aperçus Wise, Revolut et Monzo. La consultation s’est limitée au contenu public.
- [Dribbble Fintech Dashboard](https://dribbble.com/search/fintech-dashboard) a servi à comparer la hiérarchie des montants et la présentation des cartes. [Bootswatch](https://bootswatch.com/) a servi à comparer les contrastes entre thèmes Bootstrap. Aucun thème complet n’a été importé.
- [Behance](https://www.behance.net/search/projects/fintech%20dashboard), [Figma Community](https://www.figma.com/community) et [Refero](https://refero.design/) n’ont pas fourni de contenu exploitable dans l’outil de consultation. Les exemples publics de Tabler, Mobbin et Dribbble ont couvert ces besoins visuels.

## Périmètre fonctionnel

Les services, les clés de stockage, les routes, les règles financières et les dépendances restent identiques. L’API de conversion conserve sa base MAD, sa lecture des taux réels, son cache et son comportement réseau. Les améliorations visuelles utilisent les états et données déjà disponibles.

## Vérifications et poids du build

Les tailles proviennent de la sortie de Vite pour les builds de production. Elles mesurent les fichiers générés, sans mesure de latence réseau.

| Ressource | Avant | Après | Avant gzip | Après gzip |
| --- | ---: | ---: | ---: | ---: |
| CSS | 269,19 kB | 182,02 kB | 39,12 kB | 27,42 kB |
| JavaScript principal | 366,32 kB | 371,24 kB | 114,95 kB | 116,54 kB |
| JavaScript des graphiques | 492,44 kB | 492,44 kB | 140,57 kB | 140,57 kB |

Le CSS compressé baisse de 29,9 %. Le poids combiné du CSS et du JavaScript compressés passe de 294,64 à 284,53 kB, soit une baisse de 3,4 %. Les interactions ajoutent environ 1,59 kB au JavaScript compressé.

Le lint et le build ont réussi sans avertissement. Les huit tests automatisés ont réussi. Dans le build de production, les huit écrans connectés et les deux écrans d’authentification ont été vérifiés aux largeurs 320, 375, 390, 430, 768, 1024, 1280, 1440 et 1920 px, sans débordement horizontal à l’échelle de la page. Les dialogues de transaction ont aussi été mesurés à 320, 390 et 1024 px.

Le navigateur a confirmé l’inscription, la session persistante, la protection des routes, le CRUD des transactions et catégories, la mise à jour d’un budget, la personnalisation synchronisée de la carte, l’inversion du change, l’affichage des graphiques, la recherche au clavier et la persistance du thème. Le test mobile a reproduit puis confirmé la correction d’un chevauchement par une notification. La préférence de mouvement réduit était active dans le navigateur de validation, qui a affiché directement la valeur finale des compteurs. L’interpolation visuelle en mode standard n’a pas été mesurée sur ce navigateur.

Captures du build final : [tableau de bord clair](refonte-tableau-de-bord.jpg) et [tableau de bord mobile sombre](refonte-mobile-sombre.jpg). La [capture d’origine](tableau-de-bord.jpg) reste disponible pour comparaison.

## Fichiers

Fichiers créés : `src/hooks/useReducedMotion.js`, cette documentation et les deux captures finales. Le README a été mis à jour pour référencer la refonte. Les fichiers source modifiés sont les suivants.

- `src/components/cards/VirtualCard.jsx`
- `src/components/charts/Donut.jsx`
- `src/components/charts/FlowChart.jsx`
- `src/components/common/Modal.jsx`
- `src/components/common/PageTitle.jsx`
- `src/components/common/Period.jsx`
- `src/components/dashboard/BudgetProgress.jsx`
- `src/components/dashboard/RateList.jsx`
- `src/components/dashboard/Stat.jsx`
- `src/components/layout/Layout.jsx`
- `src/components/transactions/TransactionEditor.jsx`
- `src/data/catalogs.js`
- `src/main.jsx`
- `src/pages/Auth.jsx`
- `src/pages/Categories.jsx`
- `src/pages/Converter.jsx`
- `src/pages/Dashboard.jsx`
- `src/pages/Reports.jsx`
- `src/pages/SettingsPage.jsx`
- `src/pages/Transactions.jsx`
- `src/styles/auth.css`
- `src/styles/base.css`
- `src/styles/controls.css`
- `src/styles/dashboard.css`
- `src/styles/layout.css`
- `src/styles/responsive.css`

## Navigation compacte et recherche locale

L’amélioration avancée s’appuie sur les ressources déjà recensées, avec quelques références plus précises. Ces modèles ont été adaptés dans le JSX et le CSS Paynovix. Les seules bibliothèques UI chargées restent celles du projet.

| Référence consultée | Licence de la ressource de code | Adaptation dans Paynovix |
| --- | --- | --- |
| [Tabler](https://tabler.io/) · [navigation verticale](https://preview.tabler.io/layout-vertical.html) · [licence](https://github.com/tabler/tabler/blob/dev/LICENSE) | MIT | En-tête compact, navigation groupée, indication de la page active et filtres identifiés. Fichiers `Sidebar.jsx`, `navigation.js`, `TransactionFilters.jsx` et `layout.css`. |
| [Sidebar CoreUI](https://coreui.io/react/docs/components/sidebar/) · [licence](https://github.com/coreui/coreui-react#copyright-and-license) | MIT pour l’édition gratuite | Zones d’en-tête, de navigation et de compte séparées. Un seul conteneur défile dans la colonne. Fichiers `Sidebar.jsx`, `UserDropdown.jsx` et `layout.css`. |
| [Overlays React Bootstrap](https://react-bootstrap.github.io/docs/components/overlays/) · [licence](https://github.com/react-bootstrap/react-bootstrap) et [Offcanvas Bootstrap 5.3](https://getbootstrap.com/docs/5.3/components/offcanvas/) · [licence](https://getbootstrap.com/docs/5.3/about/license/) | MIT | Infobulles au survol et au focus, menus ancrés, panneau mobile avec arrière-plan inerte, Échap et restitution du focus. Fichiers `Dropdown.jsx`, `Layout.jsx`, `Sidebar.jsx` et `responsive.css`. |
| [React Bits Count Up](https://reactbits.dev/text-animations/count-up) · [licence](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | MIT + Commons Clause | Le compteur JavaScript Paynovix conserve une interpolation locale et affiche directement le montant réel quand la réduction des mouvements est activée. Fichier `Stat.jsx`. |
| [Uiverse](https://uiverse.io/) · [exemple d’interrupteur CSS](https://uiverse.io/uiverse-astronaut/young-firefox-56) | MIT pour cet exemple | Repère visuel actif du bouton de thème et micro-interactions CSS des boutons. Les contrôles conservent un vrai bouton et un nom accessible. Fichiers `IconButton.jsx` et `layout.css`. |
| [Mobbin Fintech](https://mobbin.com/explore/mobile/app-categories/fintech-app-design) · [Dribbble Fintech](https://dribbble.com/search/fintech-dashboard) | Consultation visuelle | Hiérarchie des montants, densité des cartes et placement des actions de compte. Aucun écran, logo ou fichier de galerie n’est reproduit. [Figma Community](https://www.figma.com/community) n’était pas accessible via l’outil de consultation. |

La palette de commandes dans `SearchCommand.jsx` filtre les pages et les transactions du compte courant en local. Ctrl ou Cmd + K ouvre le dialogue. Les flèches déplacent la sélection, Entrée ouvre le résultat, et Échap ferme le dialogue. Le menu des notifications affiche uniquement les événements existants. Les 59 imports d’icônes ont été contrôlés dans Lucide React 0.511.0.

Le fichier `scrollbars.css` donne aux navigateurs compatibles avec les pseudo-éléments WebKit une largeur de 6 px, une piste transparente et un curseur arrondi. Le repli standard utilise `scrollbar-width: thin` et `scrollbar-color`, avec une largeur déterminée par le moteur. La gouttière stable empêche le contenu de bouger et le navigateur masque la barre en l’absence de débordement. [Documentation MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-width)

### Comparaison et validation

À 510 px de hauteur, la barre native de la version précédente avait une piste blanche et des boutons fléchés. Sur le nouveau build, la piste mesurée est transparente, la largeur est de 6 px et les flèches sont masquées. La zone centrale dispose de 372 px sur 437 px de contenu, le pied de compte reste au bord inférieur, et la touche Fin atteint les derniers liens. À 900 px de hauteur, la navigation tient intégralement. [Capture de la barre latérale à faible hauteur](interface-avancee-sidebar.jpg) · [Tableau de bord actuel](interface-avancee-tableau.jpg) · [Capture précédente](refonte-tableau-de-bord.jpg)

Les commandes `npm run lint`, `npm run test` et `npm run build` ont réussi. Les huit tests automatisés sont passés. Les dix écrans ont été ouverts aux largeurs 320, 375, 390, 768, 1024, 1280, 1440 et 1920 px dans le navigateur intégré Chromium. Les vérifications ont couvert le clavier, le mode réduit persistant, le panneau mobile, la recherche de pages et de transactions, les confirmations, la persistance d’une transaction, les graphiques, le change réel, le solde masqué entre deux écrans et le thème sombre après rechargement. Les exécutables autonomes Edge et Firefox n’étaient pas disponibles pour une validation séparée.

### Fichiers de cette évolution

- Nouveaux composants de présentation dans `src/components/layout/` : `Sidebar.jsx`, `SearchCommand.jsx`, `UserDropdown.jsx` et `NotificationDropdown.jsx`. `navigation.js` centralise les libellés, routes et icônes.
- Composants communs ajoutés : `IconButton.jsx` et `Dropdown.jsx`. Le dialogue existant dans `Modal.jsx` gagne une animation courte à l’ouverture et à la fermeture par Échap, bouton de fermeture ou arrière-plan.
- Fichiers ajustés : `Layout.jsx`, `Auth.jsx`, `Dashboard.jsx`, `Budgets.jsx`, `Stat.jsx`, `VirtualCard.jsx`, `TransactionFilters.jsx` et les feuilles de style associées.
- Nouvelles feuilles : `scrollbars.css` et `command.css`.

Les routes, les services financiers, l’API de devises, le cache, les clés de stockage, les manifestes npm et les auteurs du projet sont conservés.


## Finition premium du tableau de bord

### Ressources et adaptations

| Référence consultée | Licence ou usage | Composant Paynovix intégré |
| --- | --- | --- |
| [Tabler Preview](https://preview.tabler.io/) et [CoreUI Sidebar](https://coreui.io/react/docs/components/sidebar/) | MIT pour les éditions gratuites | Barre de navigation compacte à trois zones, titre de page, boutons groupés et panneaux plus denses. Le rail réduit garde le libellé du lien au focus et repositionne l’infobulle pendant son défilement. |
| [Bootstrap 5.3](https://getbootstrap.com/docs/5.3/forms/checks-radios/) et [React Bootstrap](https://react-bootstrap.github.io/docs/forms/checks-radios/) | MIT | Structure native du champ à cocher, formulaire utilisable au clavier et mise en page responsive. |
| [Case à cocher de Galahhad, Uiverse](https://uiverse.io/Galahhad/sweet-ape-100) | MIT affichée sur la fiche | Le composant local `Checkbox` reprend le principe d’une coche animée, avec le contrôle HTML natif `remember`, une coche Lucide, les variables Paynovix et un repli pour les couleurs forcées. |
| [React Bits Count Up](https://reactbits.dev/text-animations/count-up) et [licence](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | MIT + Commons Clause | Le compteur local conserve l’interpolation en JavaScript et respecte la réduction des mouvements. `Sparkline` représente les séries mensuelles ou quotidiennes de Paynovix. Une série de moins de deux points n’affiche pas de courbe. |
| [Lucide Repeat2](https://lucide.dev/icons/repeat-2), [licence Lucide](https://lucide.dev/license) et [Tabler Icons](https://tabler.io/icons) | ISC pour le paquet Lucide, avec les exceptions de son fichier de licence. Tabler Icons consulté comme référence | `Repeat2` identifie le convertisseur, `LayoutDashboard` le tableau de bord et `UserRound` le compte. Les 62 imports ont été vérifiés dans la version Lucide installée. |
| [Mobbin Fintech](https://mobbin.com/explore/mobile/app-categories/fintech-app-design), [Dribbble Fintech](https://dribbble.com/search/fintech-dashboard) et [Références finance de Refero](https://refero.design/apps/145?page-type=3) | Inspiration visuelle | Densité du tableau de bord, montant mis en avant, repères discrets et carte virtuelle compacte. [Figma Community](https://www.figma.com/community) n’a pas fourni de contenu consultable. |

Les modèles ont été réimplémentés avec le JSX et le CSS du projet. Aucun composant de galerie n’a été copié et aucune bibliothèque UI supplémentaire n’a été installée. Les mini graphiques utilisent les agrégats existants des opérations. Le panneau `DashboardFlow` bascule entre les deux graphiques Recharts existants. `FinanceTooltip` formate la date et les montants de la série sélectionnée.

### Fichiers

- Ajouts dans `src/components/` : `charts/FinanceTooltip.jsx`, `charts/Sparkline.jsx`, `common/Checkbox.jsx` et `dashboard/DashboardFlow.jsx`.
- Composants et pages ajustés : `Dashboard.jsx`, `Auth.jsx`, `Stat.jsx`, `FlowChart.jsx`, `VirtualCard.jsx`, `CategoryIcon.jsx`, `Layout.jsx`, `Sidebar.jsx`, `UserDropdown.jsx`, `NotificationDropdown.jsx` et `navigation.js`.
- Styles ajustés : `base.css`, `layout.css`, `scrollbars.css`, `dashboard.css`, `controls.css` et `auth.css`.

### Mesures et vérifications

À 1280 × 720, la barre supérieure passe de 63 à 57 px. Les transactions récentes commencent à 597 px contre 681 px auparavant. Le ratio visible de la carte est de 1,58:1. La barre de défilement du menu mesure 4 px dans Chromium à 430 px de hauteur et disparaît à 720 px lorsque tous les liens tiennent. Le pied de compte reste en place.

Les dix pages ont été ouvertes dans Chromium à 320 × 568, 375 × 667, 390 × 844, 768 × 1024, 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900 et 1920 × 1080 sans débordement horizontal de la page. Le zoom natif n’était pas accessible dans le navigateur intégré. Les huit pages connectées ont été contrôlées avec les tailles CSS équivalentes à 125 et 150 % sur des fenêtres de 1280 × 720 et 1440 × 900.

La validation a couvert le rail réduit, le défilement, la recherche de transactions au clavier, les infobulles des graphiques, le recalcul de la tendance après l’ajout d’une dépense, la case de connexion activée par Espace, le masquage du solde, l’inversion de la conversion et la persistance du thème sombre. Le navigateur utilisait le mouvement réduit. Le lint, les huit tests automatisés et le build ont réussi.

[Tableau de bord clair](premium-tableau-clair.jpg) · [Rail réduit et graphique de solde en mode sombre](premium-tableau-sombre.jpg) · [Tableau de bord précédent](interface-avancee-tableau.jpg)

## Cartes, transactions et profil

| Ressource | Licence et utilisation | Adaptation dans Paynovix |
| --- | --- | --- |
| [Tabler Card](https://docs.tabler.io/ui/components/card) et [Tabler Preview](https://preview.tabler.io/) | MIT pour Tabler UI | Modèle de groupement en panneaux avec en-tête, état et actions appliqué à `MyCard` et `RecentTransactions`. |
| [CoreUI React Select](https://coreui.io/react/docs/forms/select/) | MIT pour l’édition gratuite | Sélecteurs natifs et labels uniformes dans `CardEditor`, `TransactionEditor` et `AvatarEditor`. |
| [React Bootstrap Modal](https://react-bootstrap.github.io/docs/components/modal/) | MIT | En-têtes, actions et organisation du focus repris avec le dialogue HTML de Paynovix dans `CardEditor` et `TransactionDetails`. |
| [Bootstrap 5.3](https://getbootstrap.com/docs/5.3/examples/) et [Bootswatch](https://bootswatch.com/) | MIT | Classes Bootstrap déjà installées pour les actions et tables. Bootswatch a servi à comparer les surfaces, puis les thèmes locaux ont été conservés. |
| [Uiverse Checkbox](https://uiverse.io/Galahhad/sweet-ape-100) et [React Bits Count Up](https://reactbits.dev/text-animations/count-up) | MIT pour la case citée. MIT + Commons Clause pour React Bits | Les adaptations locales de la phase précédente restent actives. Le survol de la carte et les transitions utilisent le CSS du projet. |
| [Lucide](https://lucide.dev/icons/) et [licence](https://lucide.dev/license) | ISC avec les exceptions listées dans la licence | Icônes installées de profils, de direction des mouvements, d’archivage, d’édition et d’import. |
| [Mobbin Fintech](https://mobbin.com/explore/mobile/app-categories/fintech-app-design) et [Dribbble Bank Card](https://dribbble.com/search/bank-card) | Inspiration visuelle | Hiérarchie des montants, carte à ratio 1,586:1 et regroupement des mouvements par date. |
| [Tabler Icons](https://tabler.io/icons), [Simple Icons](https://simpleicons.org/) et [Iconify](https://iconify.design/) | Évaluation des bibliothèques de pictogrammes | Les réseaux sont indiqués en texte. Les marchands et les personnes utilisent des monogrammes ou une icône de catégorie. |
| [Behance](https://www.behance.net/), [Figma Community](https://www.figma.com/community) et [Refero](https://refero.design/) | Références visuelles | Les pages demandées n’ont pas fourni d’aperçu exploitable pendant cette phase. |

Les panneaux et contrôles sont réimplémentés en JSX et CSS. La phase réutilise le logo SVG Paynovix et Lucide. Elle ne copie aucun code de galerie, n’importe aucun logo de tiers et n’ajoute aucune dépendance.

La migration est effectuée à la lecture de l’ancienne sauvegarde. Les anciens paramètres de carte produisent une carte principale sans modifier les transactions. Lors d’un archivage, les associations restent disponibles dans l’historique. Les exports conservent le format JSON version 1 et le CSV ajoute les nouvelles colonnes après les colonnes existantes. La démonstration utilise un taux manuel illustratif explicitement signalé pour un exemple en EUR.

### Audit et planification

La disposition de l’alerte de récupération et du calendrier reprend les repères de [Tabler Alert](https://docs.tabler.io/ui/components/alert), des [alertes React Bootstrap](https://react-bootstrap.github.io/docs/components/alerts/) et des [tables CoreUI](https://coreui.io/react/docs/components/table/). Les éditions gratuites référencées sont sous licence MIT. Les composants sont réimplémentés avec les éléments HTML natifs et les styles Paynovix.

[Lucide](https://lucide.dev/license) fournit les pictogrammes de calendrier, de compte et d’objectif sous la licence du paquet déjà installé. Uiverse, React Bits, Mobbin et Dribbble ont servi de références visuelles. Figma Community est resté inaccessible pendant la vérification. Aucun composant externe, logo ou script de galerie n’a été copié et aucune dépendance n’a été ajoutée.

[Planification en clair](audit-planification.jpg) · [Budgets sur mobile en sombre](audit-budget-mobile.jpg) · [Résultats de l’audit](AUDIT.md)

La photo est recadrée au centre en 256 × 256 côté navigateur. Le formulaire propose un aperçu, un retrait et des alternatives sans photo. Son apparence et les cartes sont définies dans `src/styles/identity.css`. Les nouvelles fonctions restent limitées au compte local.


