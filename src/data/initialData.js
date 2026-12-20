import { defaultAccounts } from '../utils/planning.js'
import { defaultAvatar } from './avatars.js'
import { makeCard } from './cards.js'
import { icons, colors } from './catalogs.js'

export function initialData(openingBalance = 0) {
  const make = (names, type) =>
    names.split('|').map((name, i) => ({
      id: type + i,
      name,
      type,
      color: colors[i % 6],
      icon:
        type === 'expense'
          ? icons[i]
          : ['wallet', 'briefcase', 'briefcase', 'gift', 'book', 'wallet'][i],
    }))
  return {
    openingBalance,
    accounts: defaultAccounts.map((account) => ({ ...account })),
    transfers: [],
    goals: [],
    subscriptions: [],
    notices: [],
    cards: [makeCard('legacy-card')],
    primaryCardId: 'legacy-card',
    merchants: [],
    avatar: { ...defaultAvatar },
    categories: [
      ...make(
        'Alimentation|Transport|Achats|Factures|Santé|Éducation|Loisirs|Logement|Abonnements|Restaurants|Voyages|Autres dépenses',
        'expense',
      ),
      ...make('Salaire|Freelance|Activité professionnelle|Cadeaux|Bourse|Autres revenus', 'income'),
    ],
    transactions: [],
    budgets: [],
    settings: { theme: 'light', currency: 'MAD', card: 'midnight', hidden: false, color: '' },
    demo: false,
  }
}
