Paynovix – Suivi des dépenses personnelles
Vos finances, sous contrôle.

Présentation
Paynovix est une application web de suivi des dépenses personnelles (Expense Tracker). Elle a pour objectif de faciliter la gestion des revenus, des dépenses, de l'épargne et des budgets à travers un tableau de bord moderne, intuitif et entièrement en français.

Réalisé en équipe dans un cadre pédagogique, le projet repose sur une architecture frontend modulaire, sans backend ni base de données externe. Les données sont conservées localement dans le navigateur.

Fonctionnalités principales
Inscription, connexion, déconnexion et gestion des sessions locales.
Tableau de bord : solde total, revenus, dépenses, épargne et statistiques financières.
Gestion des transactions : ajout, consultation, modification, suppression, recherche, tri et filtres.
Gestion des catégories et des budgets mensuels avec alertes de dépassement.
Graphiques interactifs et rapports financiers.
Convertisseur de devises avec récupération de taux de change réels.
Exportation CSV et sauvegarde/restauration des données au format JSON.
Mode de démonstration avec données fictives.
Mode clair et mode sombre, navigation rétractable et interface responsive.
Évolutions prévues
Solde initial : définition et modification du montant de départ, sans le comptabiliser comme un revenu.
Cartes personnalisables : gestion de plusieurs cartes fictives, choix du réseau (Visa, Mastercard, American Express, UnionPay, etc.), du type, du support physique ou virtuel et du thème graphique.
Transactions enrichies : identification des commerçants, entreprises, services, bénéficiaires et expéditeurs ; association à un moyen de paiement ou à une carte ; affichage des logos ou icônes et regroupement des opérations par date.
Profil personnalisé : importation locale d'une photo, choix d'un avatar et synchronisation avec les différentes interfaces.
Identité visuelle : logotype Paynovix bicolore, composants UI réutilisables, animations légères et amélioration continue de l'accessibilité et du responsive design.
Stack technique
Technologie	Utilisation
React.js	Interface utilisateur et composants
Vite	Développement et build de production
HTML5 / JSX	Structure de l'interface
CSS3	Design personnalisé et animations
JavaScript ES6+	Logique de l'application
Bootstrap 5	Mise en page responsive
localStorage / sessionStorage	Stockage local et sessions
React Router DOM	Navigation et routes protégées
React Context API	Gestion de l'état partagé
Recharts	Graphiques et statistiques
Lucide React	Icônes
React Toastify	Notifications
Fetch API	Requêtes HTTP
ExchangeRate-API	Taux de change
ESLint / Node.js Test Runner	Vérification du code et tests
Conversion des devises
La devise de référence est le dirham marocain (MAD). Le convertisseur utilise les taux fournis par ExchangeRate-API, via le point d'accès public suivant :

https://open.er-api.com/v6/latest/MAD
Le système prend notamment en charge le MAD, l'EUR, l'USD et la GBP. Les taux sont mis en cache localement pour limiter les requêtes. Les conversions sont indicatives et ne constituent pas des opérations bancaires réelles. Les transactions en devise étrangère doivent conserver leur montant d'origine et le taux utilisé lors de leur enregistrement.

Architecture du projet
Paynovix/
├── docs/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── styles/
│   ├── data/
│   ├── App.jsx
│   └── main.jsx
├── test/
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
Installation et lancement
Prérequis : Node.js compatible avec Vite, npm et Git. L'accès au dépôt privé nécessite une autorisation.

git clone https://github.com/abouarchedev/Paynovix.git
cd Paynovix
npm install
npm run dev
Ouvrir l'adresse locale indiquée par Vite dans le terminal.

Vérification et production
npm run lint
npm run test
npm run build
npm run preview
Design UI/UX
L'interface s'inspire des tableaux de bord fintech modernes. Tabler, CoreUI, React Bootstrap, React Bits et Uiverse constituent des ressources de composants et d'interactions ; Mobbin, Dribbble et Figma Community servent de références visuelles. Les ressources effectivement réutilisées et leurs licences doivent être documentées dans docs/UI-RESOURCES.md.

Sécurité et confidentialité
Paynovix est un projet pédagogique, et non un service bancaire. L'authentification et le stockage locaux ne constituent pas une protection adaptée à la production. Les cartes sont des représentations fictives : elles ne permettent ni paiements réels ni connexion à un compte bancaire. Il ne faut pas y enregistrer de véritables numéros de carte, codes CVV ou informations financières sensibles.

Les données personnelles restent dans le navigateur ; l'API de devises sert uniquement à récupérer des taux de change. La suppression des données du navigateur peut entraîner la perte des informations enregistrées.

État du projet
Projet en cours de développement et d'amélioration. Les évolutions prévues seront intégrées et validées progressivement. La disponibilité des fonctionnalités dépend de la version du code présente dans le dépôt.

Auteurs
Les noms des membres de l'équipe seront ajoutés ultérieurement.