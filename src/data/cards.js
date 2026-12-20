export const networks = [
  'Visa',
  'Mastercard',
  'American Express',
  'UnionPay',
  'Discover',
  'JCB',
  'Diners Club',
  'Paynovix',
  'Autre',
]
export const cardTypes = ['Débit', 'Crédit', 'Prépayée', 'Virtuelle', 'Professionnelle']
export const supports = ['Virtuelle', 'Physique']
export const finishes = ['Satinée', 'Mate', 'Métallique']
export const cardThemes = {
  midnight: 'Noir minuit',
  carbon: 'Noir carbone',
  ocean: 'Bleu océan',
  navy: 'Bleu nuit',
  emerald: 'Vert émeraude',
  royal: 'Violet royal',
  silver: 'Argent métallique',
  gold: 'Or champagne',
  pearl: 'Blanc perle',
  rose: 'Rose',
  bordeaux: 'Bordeaux',
}
export const popularCardThemes = ['midnight', 'ocean', 'emerald', 'royal', 'silver', 'pearl']
export const cardAppearance = { theme: 'midnight', color: '', finish: 'Satinée', hidden: false }
export function makeCard(id, overrides = {}) {
  return {
    id,
    name: 'Carte Paynovix',
    holder: '',
    digits: '2027',
    network: 'Paynovix',
    type: 'Virtuelle',
    support: 'Virtuelle',
    archived: false,
    ...cardAppearance,
    ...overrides,
  }
}
export function legacyCard(settings) {
  return makeCard('legacy-card', {
    theme: settings.card,
    color: settings.color,
    hidden: settings.hidden,
  })
}
export const primaryCard = (data) =>
  data.cards.find((card) => card.id === data.primaryCardId && !card.archived)
export function updateCardStatus(data, id, action) {
  const card = data.cards.find((item) => item.id === id)
  if (!card) throw new Error('Cette carte est introuvable.')
  if (action === 'delete' && data.transactions.some((t) => t.cardId === id))
    throw new Error('Cette carte est associée à des transactions. Vous pouvez l’archiver.')
  if (action === 'primary' && card.archived)
    throw new Error('Restaurez cette carte avant de la choisir.')
  let cards = data.cards
  if (action === 'delete') cards = cards.filter((item) => item.id !== id)
  if (action === 'archive' || action === 'restore')
    cards = cards.map((item) =>
      item.id === id ? { ...item, archived: action === 'archive' } : item,
    )
  const primaryCardId =
    action === 'primary'
      ? id
      : (cards.find((item) => item.id === data.primaryCardId && !item.archived)?.id ??
        cards.find((item) => !item.archived)?.id ??
        null)
  return { ...data, cards, primaryCardId }
}
