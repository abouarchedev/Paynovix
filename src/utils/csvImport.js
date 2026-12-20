import { currencies, payments } from '../data/catalogs.js'
import { normalizeSearch, operations } from '../data/merchants.js'
import { minor, toMad } from './amounts.js'
import { validTransaction } from './validators.js'

function parseRows(source) {
  const text = source.replace(/^\uFEFF/, '')
  const delimiter = text.split(/\r?\n/, 1)[0].includes(';') ? ';' : ','
  const rows = []
  let row = [],
    cell = '',
    quoted = false,
    closed = false
  const pushCell = () => {
    row.push(cell)
    cell = ''
    closed = false
  }
  const pushRow = () => {
    pushCell()
    if (row.some((value) => value.trim())) rows.push(row)
    row = []
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') {
        quoted = false
        closed = true
      } else cell += c
    } else if (c === delimiter) pushCell()
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i + 1] === '\n') i++
      pushRow()
    } else if (c === '"' && !cell && !closed) quoted = true
    else if (closed || c === '"') throw new Error('Le CSV contient un guillemet mal placé.')
    else cell += c
  }
  if (quoted) throw new Error('Le CSV contient un champ entre guillemets non terminé.')
  pushRow()
  return rows
}
const key = (t) =>
  JSON.stringify([
    t.date,
    t.time || '',
    t.type,
    t.title,
    t.category,
    t.amount,
    t.currency,
    t.rate,
    t.payment,
    t.reference || '',
    t.cardId || '',
    t.accountId || 'principal',
  ])
const safeText = (value) => value.replace(/^'(?=\s*[=+\-@]|[\t\r])/, '')
const baseHeaders = [
  'Intitulé',
  'Type',
  'Date',
  'Catégorie',
  'Paiement',
  'Montant d’origine',
  'Devise',
]

export function previewCsv(text, data) {
  const [headers, ...rows] = parseRows(text)
  if (
    !headers ||
    !baseHeaders.every((h) => headers.includes(h)) ||
    new Set(headers).size !== headers.length
  )
    throw new Error('Utilisez les en-têtes de l’export Paynovix.')
  if (rows.length > 2000) throw new Error('Le CSV est limité à 2 000 lignes.')
  const seen = new Set(data.transactions.map(key))
  const stamp = new Date().toISOString()
  const parsed = [],
    errors = []
  rows.forEach((row, i) => {
    const read = (label) => safeText(row[headers.indexOf(label)] ?? '')
    const type = { Revenu: 'income', Dépense: 'expense' }[read('Type')]
    const title = read('Intitulé').trim()
    const currency = read('Devise')
    const date = read('Date')
    const amount = minor(read('Montant d’origine'), currency)
    const category = data.categories.filter(
      (c) => c.type === type && normalizeSearch(c.name) === normalizeSearch(read('Catégorie')),
    )
    const cardLabel = read('Carte')
    const cards = cardLabel ? data.cards.filter((c) => c.name === cardLabel) : []
    const accountLabel = read('Compte')
    const accounts = accountLabel ? data.accounts.filter((a) => a.name === accountLabel) : []
    const rate = currency === 'MAD' ? 1 : Number(read('Taux').replace(',', '.'))
    const enteredMad = read('Montant MAD')
    const source = read('Source du taux')
    const operation = read('Nature')
    const operationKey = Object.keys(operations).find((id) => operations[id].label === operation)
    const rateSource = currency === 'MAD' ? 'base' : { API: 'api', Manuel: 'manual' }[source]
    const t = {
      id: crypto.randomUUID(),
      title,
      type,
      date,
      currency,
      amount,
      rate,
      rateSource,
      rateDate: read('Date du taux') || (currency === 'MAD' ? date : ''),
      mad: toMad(amount, currency, rate),
      category: category[0]?.id,
      payment: read('Paiement'),
      description: read('Description'),
      time: read('Heure'),
      reference: read('Référence'),
      merchant: read('Marchand'),
      beneficiary: read('Bénéficiaire'),
      sender: read('Expéditeur'),
      created: stamp,
      updated: stamp,
    }
    if (operationKey) t.operation = operationKey
    if (cards[0]) t.cardId = cards[0].id
    if (accounts[0]) t.accountId = accounts[0].id
    if (
      row.length !== headers.length ||
      !Object.hasOwn(currencies, currency) ||
      !payments.includes(t.payment) ||
      category.length !== 1 ||
      (cardLabel && cards.length !== 1) ||
      (accountLabel && accounts.length !== 1) ||
      (operation && !operationKey) ||
      (enteredMad && minor(enteredMad) !== t.mad) ||
      !validTransaction(t, data.categories)
    ) {
      errors.push({
        line: i + 2,
        text: 'Vérifiez les champs, le taux historique, la catégorie, la carte et le compte.',
      })
      return
    }
    const identity = key(t)
    if (seen.has(identity)) {
      errors.push({
        line: i + 2,
        text: 'Transaction identique déjà présente dans le compte ou le fichier.',
      })
      return
    }
    seen.add(identity)
    parsed.push(t)
  })
  return { rows: parsed, errors, count: rows.length }
}
