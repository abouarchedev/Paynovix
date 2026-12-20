export const operations = {
  purchase: { label: 'Achat en magasin', type: 'expense', party: 'merchant' },
  online: { label: 'Achat en ligne', type: 'expense', party: 'merchant' },
  bill: { label: 'Paiement de facture', type: 'expense', party: 'merchant' },
  subscription: { label: 'Abonnement', type: 'expense', party: 'merchant' },
  sent: { label: 'Virement envoyé', type: 'expense', party: 'beneficiary' },
  received: { label: 'Virement reçu', type: 'income', party: 'sender' },
  withdrawal: { label: 'Retrait d’espèces', type: 'expense', party: 'merchant' },
  deposit: { label: 'Dépôt d’espèces', type: 'income', party: 'sender' },
  business: { label: 'Paiement professionnel', party: 'merchant' },
  gift: { label: 'Cadeau', party: 'beneficiary' },
  refund: { label: 'Remboursement', type: 'income', party: 'sender' },
  salary: { label: 'Salaire', type: 'income', party: 'sender' },
  other: { label: 'Autre opération' },
}
export const partyLabels = {
  merchant: 'Marchand ou service',
  beneficiary: 'Bénéficiaire',
  sender: 'Expéditeur',
}
export const merchants = [
  'Amazon',
  'Apple',
  'Google',
  'Microsoft',
  'Netflix',
  'Spotify',
  'YouTube Premium',
  'Disney+',
  'PlayStation',
  'Xbox',
  'Steam',
  'Uber',
  'Bolt',
  'Airbnb',
  'Booking.com',
  'AliExpress',
  'Temu',
  'SHEIN',
  'PayPal',
  'Adobe',
  'Canva',
  'McDonald’s',
  'Starbucks',
  'KFC',
  'eBay',
  'Zara',
  'H&M',
  'Nike',
  'Adidas',
  'Burger King',
  'Marjane',
  'Carrefour Maroc',
  'Aswak Assalam',
  'BIM Maroc',
  'LabelVie',
  'Decathlon Maroc',
  'Jumia Maroc',
  'Glovo',
  'inDrive',
  'ONCF',
  'CTM',
  'Supratours',
  'Maroc Telecom',
  'Orange Maroc',
  'inwi',
  'Afriquia',
  'TotalEnergies Maroc',
  'Carrefour',
  'BIM',
  'Royal Air Maroc',
  'TotalEnergies',
  'Shell',
  'Jumia',
]
export const partyName = (t) => t.merchant || t.beneficiary || t.sender || ''
export const normalizeSearch = (value) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export function transactionMatches(t, query, card) {
  return normalizeSearch(
    [
      t.title,
      t.description,
      partyName(t),
      t.reference,
      operations[t.operation]?.label,
      card?.name,
      card?.digits,
    ]
      .filter(Boolean)
      .join(' '),
  ).includes(normalizeSearch(query))
}
export function addMerchant(list, name) {
  const clean = name.trim()
  if (
    !clean ||
    [...merchants, ...list].some((item) => normalizeSearch(item) === normalizeSearch(clean))
  )
    return list
  return [...list, clean]
}
