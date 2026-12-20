import { operations } from '../data/merchants.js'
import { scale } from './amounts.js'

export function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function buildCsv(items, categories, cards = [], accounts = []) {
  const cell = (value) => {
    const raw = String(value ?? '')
    return '"' + (/^\s*[=+\-@]|^[\t\r]/.test(raw) ? "'" + raw : raw).replaceAll('"', '""') + '"'
  }
  const rows = items.map((t) => [
    t.title,
    t.type === 'income' ? 'Revenu' : 'Dépense',
    t.date,
    categories.find((c) => c.id === t.category)?.name,
    t.payment,
    t.amount / scale(t.currency),
    t.currency,
    t.mad / 100,
    t.rate,
    t.rateDate,
    { api: 'API', manual: 'Manuel', base: 'MAD' }[t.rateSource],
    t.description,
    operations[t.operation]?.label,
    t.merchant,
    t.beneficiary,
    t.sender,
    cards.find((card) => card.id === t.cardId)?.name,
    t.time,
    t.reference,
    accounts.find((a) => a.id === (t.accountId || 'principal'))?.name,
  ])
  return (
    '\uFEFF' +
    [
      [
        'Intitulé',
        'Type',
        'Date',
        'Catégorie',
        'Paiement',
        'Montant d’origine',
        'Devise',
        'Montant MAD',
        'Taux',
        'Date du taux',
        'Source du taux',
        'Description',
        'Nature',
        'Marchand',
        'Bénéficiaire',
        'Expéditeur',
        'Carte',
        'Heure',
        'Référence',
        'Compte',
      ],
      ...rows,
    ]
      .map((row) => row.map(cell).join(';'))
      .join('\r\n')
  )
}
export function exportCsv(items, categories, cards = [], accounts = []) {
  download(
    'paynovix-transactions.csv',
    buildCsv(items, categories, cards, accounts),
    'text/csv;charset=utf-8',
  )
}
