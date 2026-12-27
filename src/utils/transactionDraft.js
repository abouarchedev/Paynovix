import { minor, normalizeDecimal, toMad } from './amounts.js'
import { day } from './dates.js'
import { validTransaction } from './validators.js'
import { partyLabels } from '../data/merchants.js'

function transactionExchange(draft, item, snapshot, preserved, liveRate, requireManual) {
  if (draft.currency === 'MAD') {
    return { rate: 1, rateDate: draft.date, rateSource: 'base' }
  }
  if (draft.manual.trim() !== '') {
    return {
      rate: Number(normalizeDecimal(draft.manual)),
      rateDate: draft.date,
      rateSource: 'manual',
    }
  }
  if (preserved) {
    return { rate: item.rate, rateDate: item.rateDate, rateSource: item.rateSource }
  }
  return {
    rate: requireManual ? null : liveRate,
    rateDate: snapshot ? day(new Date(snapshot.updated)) : '',
    rateSource: 'api',
  }
}

export function prepareTransaction({
  draft,
  item,
  snapshot,
  preserved,
  liveRate,
  requireManual,
  categories,
  allCategories,
  transactions,
  party,
  userId,
}) {
  const fields = { ...draft }
  delete fields.manual
  const timestamp = new Date().toISOString()
  const amount = minor(draft.amount, draft.currency)
  if (!Number.isFinite(amount)) {
    throw new Error(
      'Montant : saisissez une valeur positive avec la précision de la devise choisie.',
    )
  }
  if (!draft.title.trim()) {
    throw new Error('Intitulé : saisissez un nom pour cette transaction.')
  }
  if (!fields.category && !categories.length) {
    throw new Error('Catégorie : créez une catégorie adaptée avant d’enregistrer.')
  }
  const exchange = transactionExchange(draft, item, snapshot, preserved, liveRate, requireManual)
  const transaction = {
    ...fields,
    title: fields.title.trim(),
    category: fields.category || categories[0]?.id,
    id: item?.id || crypto.randomUUID(),
    userId,
    amount,
    ...exchange,
    mad: toMad(amount, draft.currency, exchange.rate),
    created: item?.created || timestamp,
    updated: timestamp,
  }
  for (const key of Object.keys(partyLabels)) {
    if (key === party) transaction[key] = (fields[key] || '').trim()
    else delete transaction[key]
  }
  transaction.reference = (fields.reference || '').trim()
  if (!validTransaction(transaction, allCategories)) {
    throw new Error(
      'Vérifiez le montant, la précision de la devise, la catégorie, la date et le taux de change.',
    )
  }
  if (
    !Number.isSafeInteger(
      transactions.reduce((sum, x) => sum + (x.id === transaction.id ? 0 : x.mad), transaction.mad),
    )
  ) {
    throw new Error('Le montant total des transactions dépasse la limite prise en charge.')
  }
  return transaction
}
