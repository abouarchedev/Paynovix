import {
  ArrowLeftRight,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  Repeat2,
  LayoutDashboard,
  Settings2,
  Tags,
  Wallet,
} from 'lucide-react'

export const navigationGroups = [
  {
    label: 'Espace financier',
    items: [
      {
        path: '/',
        label: 'Tableau de bord',
        icon: LayoutDashboard,
        keywords: 'accueil vue ensemble solde',
      },
      {
        path: '/transactions',
        label: 'Transactions',
        icon: ArrowLeftRight,
        keywords: 'mouvements dépenses revenus historique',
      },
      { path: '/budgets', label: 'Budgets', icon: Wallet, keywords: 'plafond enveloppes' },
      {
        path: '/planification',
        label: 'Planification',
        icon: CalendarDays,
        keywords: 'comptes objectifs transferts calendrier abonnements',
      },
      {
        path: '/rapports',
        label: 'Rapports',
        icon: ChartNoAxesCombined,
        keywords: 'statistiques graphiques analyse',
      },
    ],
  },
  {
    label: 'Outils',
    items: [
      { path: '/carte', label: 'Mes cartes', icon: CreditCard, keywords: 'virtuelle paiement' },
      { path: '/categories', label: 'Catégories', icon: Tags, keywords: 'classement type' },
      {
        path: '/convertisseur',
        label: 'Convertisseur',
        icon: Repeat2,
        keywords: 'devises change taux EUR MAD USD',
      },
    ],
  },
  {
    label: 'Préférences',
    items: [
      {
        path: '/parametres',
        label: 'Paramètres',
        icon: Settings2,
        keywords: 'profil thème sauvegarde compte',
      },
    ],
  },
]
export const navigation = navigationGroups.flatMap((group) => group.items)
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
