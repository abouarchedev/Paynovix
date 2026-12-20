import { payments } from './catalogs.js'
import { makeCard } from './cards.js'
import { toMad } from '../utils/amounts.js'
import { initialData } from './initialData.js'
import { day } from '../utils/dates.js'

export function demoData(userId, now = new Date()) {
  const d = initialData()
  const examples = [
    ['Salaire mensuel', 'income', 0, 6000, 1],
    ['Projet freelance', 'income', 1, 1500, 4],
    ['Courses alimentaires', 'expense', 0, 350, 9],
    ['Carte de transport', 'expense', 1, 200, 4],
    ['Abonnement Internet', 'expense', 3, 250, 3],
    ['Achats personnels', 'expense', 2, 450, 8],
    ['Loyer', 'expense', 7, 1800, 2],
    ['Restaurant', 'expense', 9, 180, 10],
    ['Abonnement sportif', 'expense', 6, 300, 5],
  ]
  d.cards = [
    makeCard('demo-daily', {
      name: 'Quotidien',
      digits: '2048',
      network: 'Visa',
      type: 'Débit',
      support: 'Physique',
      theme: 'navy',
    }),
    makeCard('demo-web', {
      name: 'Achats en ligne',
      digits: '9075',
      network: 'Mastercard',
      theme: 'emerald',
    }),
    makeCard('demo-travel', {
      name: 'Voyages',
      digits: '9411',
      network: 'Paynovix',
      type: 'Prépayée',
      theme: 'gold',
    }),
  ]
  d.primaryCardId = d.cards[0].id
  d.avatar = { kind: 'code', color: 'teal', photo: '' }
  const metadata = [
    { operation: 'salary', sender: 'Atelier Démo' },
    { operation: 'received', sender: 'Studio Atlas' },
    { operation: 'purchase', merchant: 'Marjane', cardId: 'demo-daily' },
    { operation: 'purchase', merchant: 'ONCF', cardId: 'demo-travel' },
    { operation: 'bill', merchant: 'Orange Maroc', cardId: 'demo-daily' },
    { operation: 'online', merchant: 'Jumia', cardId: 'demo-web' },
    { operation: 'sent', beneficiary: 'Riad Démo' },
    { operation: 'purchase', merchant: 'Café Jasmin', cardId: 'demo-daily' },
    { operation: 'subscription', merchant: 'Salle Démo', cardId: 'demo-web' },
  ]
  const stamp = now.toISOString()
  for (let ago = 5; ago >= 0; ago--) {
    examples.forEach(([title, type, index, value, offset], i) => {
      const date = day(
        new Date(
          now.getFullYear(),
          now.getMonth() - ago,
          ago ? offset : Math.min(offset, now.getDate()),
        ),
      )
      const amount = Math.round(
        value * (ago && type === 'expense' ? (85 + ((ago * 17 + i * 13) % 47)) / 100 : 1) * 100,
      )
      const details = metadata[i]
      const payment = details.cardId ? payments[1] : payments[2]
      d.transactions.push({
        ...details,
        time: i % 2 ? '09:30' : '14:15',
        id: crypto.randomUUID(),
        userId,
        title,
        type,
        amount,
        mad: amount,
        currency: 'MAD',
        rate: 1,
        rateDate: date,
        rateSource: 'base',
        category: type + index,
        date,
        payment,
        description: '',
        created: stamp,
        updated: stamp,
      })
    })
  }
  const exampleDate = day(new Date(now.getFullYear(), now.getMonth() - 1, 12))
  const rate = 10.8
  d.transactions.push({
    id: crypto.randomUUID(),
    userId,
    title: 'Abonnement numérique',
    type: 'expense',
    amount: 999,
    mad: toMad(999, 'EUR', rate),
    currency: 'EUR',
    rate,
    rateDate: exampleDate,
    rateSource: 'manual',
    category: 'expense8',
    date: exampleDate,
    time: '11:20',
    payment: payments[1],
    operation: 'subscription',
    merchant: 'Spotify',
    cardId: 'demo-web',
    description: 'Exemple fictif avec un taux manuel illustratif.',
    created: stamp,
    updated: stamp,
  })
  const extraExamples = [
    {
      title: 'Abonnement films et séries',
      merchant: 'Netflix',
      operation: 'subscription',
      category: 'expense8',
      amount: 6500,
      cardId: 'demo-web',
    },
    {
      title: 'Facture mobile',
      merchant: 'inwi',
      operation: 'bill',
      category: 'expense3',
      amount: 9900,
      cardId: 'demo-daily',
    },
    {
      title: 'Accessoire informatique',
      merchant: 'Amazon',
      operation: 'online',
      category: 'expense2',
      amount: 21900,
      cardId: 'demo-web',
    },
    {
      title: 'Commande du soir',
      merchant: 'Glovo',
      operation: 'online',
      category: 'expense9',
      amount: 8500,
      cardId: 'demo-daily',
    },
    {
      title: 'Trajet en ville',
      merchant: 'inDrive',
      operation: 'purchase',
      category: 'expense1',
      amount: 4200,
      cardId: 'demo-daily',
    },
    {
      title: 'Retrait en agence',
      merchant: 'Distributeur Démo',
      operation: 'withdrawal',
      category: 'expense11',
      amount: 20000,
      payment: payments[3],
    },
  ]
  extraExamples.forEach((example, i) => {
    const date = day(new Date(now.getFullYear(), now.getMonth() - 2, i + 8))
    d.transactions.push({
      id: crypto.randomUUID(),
      userId,
      type: 'expense',
      currency: 'MAD',
      mad: example.amount,
      rate: 1,
      rateDate: date,
      rateSource: 'base',
      date,
      payment: payments[1],
      description: '',
      created: stamp,
      updated: stamp,
      ...example,
    })
  })
  d.budgets = [
    { id: crypto.randomUUID(), category: '', amount: 480000 },
    { id: crypto.randomUUID(), category: 'expense0', amount: 65000 },
    { id: crypto.randomUUID(), category: 'expense7', amount: 200000 },
  ]
  d.demo = true
  return d
}
