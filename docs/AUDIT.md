# Audit technique, fonctionnel et UI/UX

## Constats et corrections

| Priorité | Problème constaté | Correction |
| --- | --- | --- |
| Critique | Un JSON financier illisible ou invalide déclenchait l’ouverture d’un compte vide. Une nouvelle écriture pouvait écraser les données d’origine. | Écran de récupération, téléchargement du texte brut et restauration d’une sauvegarde validée. Le brut est archivé avant le remplacement. Une erreur de quota bloque le remplacement. |
| Critique | La lecture permissive du registre des comptes pouvait assimiler un registre corrompu à une liste vide. | La lecture échoue explicitement. Une inscription ne remplace plus le registre abîmé. Le registre brut peut être téléchargé depuis l’authentification. |
| Haute | Le flux global n’avait aucun moyen de distinguer un mouvement interne d’une recette ou d’une dépense. | Comptes locaux avec un compte principal pour les anciennes données. Les transferts internes utilisent un registre séparé et affectent les deux soldes locaux. Les flux, budgets et rapports utilisent toujours les transactions réelles saisies. |
| Haute | Affectation des catégories et préférences contrôlée de manière inégale selon les écrans. | Les nouvelles valeurs et leurs références sont validées également avant les écritures locales. La sauvegarde relit la valeur stockée lorsqu’un autre onglet l’a modifiée. |
| Moyenne | Le délai HTTP 429 traitait uniquement une durée numérique. | Lecture de la durée ou de la date HTTP. Les taux restent ceux du fournisseur, du cache ou de la saisie manuelle selon leur provenance. |
| Moyenne | Les événements du centre de notifications disparaissaient au rechargement. | Historique local borné à 20 événements et dernier événement lu persisté. |
| Moyenne | Les pages connectées étaient intégrées au module d’entrée. | Chargement à la demande du cadre et des pages principales. Recharts reste dans son bloc dédié. |
| Interface | Le mois sélectionné pouvait apparaître en anglais dans le contrôle natif. | Sélecteurs de mois en français réutilisés dans Budgets, Rapports et Planification. |

## Fonctionnalités livrées

- Objectifs d’épargne à progression manuelle, abonnements mensuels, vue chronologique par mois, comptes financiers locaux et transferts internes.
- Comptabilisation volontaire des échéances. La clé mois/abonnement reste enregistrée si la transaction correspondante est supprimée.
- Budgets récurrents ou exception propre à un mois, bilan mensuel et écarts entre deux mois.
- Import CSV Paynovix avec aperçu, validation, repérage des doublons et enregistrement groupé. Sélection de transactions pour l’export.
- Masquage des montants de consultation et des graphiques, historique des notifications et choix des panneaux du tableau de bord.

## Fichiers concernés

- Récupération et données : `src/services/financeStorage.js`, `src/services/authService.js`, `src/components/layout/FinanceRecovery.jsx`, `src/context/{AuthContext,FinanceContext}.jsx`, `src/hooks/{useAuth,useFinance}.js`, `src/data/initialData.js`, `src/utils/validators.js`.
- Planification et rapports : `src/utils/{planning,calculations}.js`, `src/pages/{Planning,Budgets,Reports,Categories}.jsx`, `src/components/common/MonthField.jsx`.
- CSV et affichage : `src/utils/{csvImport,export}.js`, `src/pages/{Transactions,Dashboard,SettingsPage,Converter,Auth}.jsx`, `src/components/transactions`, `src/components/charts`, `src/components/dashboard/BudgetProgress.jsx`, `src/styles/identity.css`.
- Intégration : `src/App.jsx`, `src/components/layout/{Layout,NotificationDropdown}.jsx`, `src/components/layout/navigation.js`, `src/services/currencyService.js`, `test/core.test.js`, `.github/workflows/ci.yml`, `vercel.json`, README et documentation UI.

## Vérifications

- Comparaison du build de départ à la version auditée. L’entrée JS passe de 410,22 à 332,53 kB minifiés et de 129,36 à 108,28 kB gzip, soit environ 16 % de moins une fois compressée. Le bloc graphiques reste à 140,57 kB gzip. Les octets téléchargés sur le tableau de bord connecté dépendent des modules de route chargés.
- Chromium : mesures à 320 × 568, 390 × 844, 768 × 1024, 1024 × 768 et 1440 × 900 en clair et en sombre. Dix routes protégées, dont la page introuvable, et deux formulaires publics, soit 120 contrôles sans débordement horizontal détecté. Sur le build de production final, 20 contrôles supplémentaires par ouverture directe des routes ont confirmé le rendu à 390 × 844 en sombre et 1440 × 900 en clair, sans erreur de console détectée.
- Parcours manuels automatisés dans le navigateur : création d’un compte local de suivi, transfert fictif, objectif, échéance et blocage d’une seconde comptabilisation, budget mensuel, import CSV et affichage du résultat, sélection multiple, masquage et rechargement, historique des notifications.
- Recherche ciblée de secrets, d’injection HTML directe et d’exécution dynamique dans le code source. `npm audit` indique zéro vulnérabilité connue pour ce verrouillage. Aucune mise à niveau ni dépendance ajoutée.
- Lint et build réussis. Les 24 tests Node passent.
- Les tests simulent le mode hors connexion, une réponse invalide, une expiration du cache, le délai HTTP 429 et la récupération sous quota. Les taux manuels et historiques figurent dans les tests de validation et d’import.

## Limites

L’authentification et les données restent locales au navigateur. Le masquage est destiné à la consultation à l’écran. L’inscription, la saisie volontaire et les fichiers d’export peuvent contenir des montants visibles. Le CSV cible le format Paynovix. Les catégories, cartes et comptes nommés doivent déjà exister au moment de l’import.

Le calendrier présente les opérations et échéances sous forme de liste chronologique. Un abonnement n’exécute aucun paiement. Les objectifs n’affectent pas le solde global. L’interface est contrôlée dans Chromium. Safari, Firefox, un appareil physique et un déploiement Vercel réel restent à valider. L’exécution du workflow sur GitHub dépend de la publication volontaire des fichiers.
