import { prepareTransaction } from '../src/utils/transactionDraft.js'
import { addTransactionNotices } from '../src/utils/financeNotices.js'
import { applyDocumentLanguage, getLanguage, setLanguage, translate } from '../src/i18n/language.js'
import { categoryName } from '../src/i18n/categoryName.js'
import { openFinance, restoreFinance } from '../src/services/financeStorage.js'
import {
  accountBalances,
  canDeleteAccount,
  plannedDate,
  recordSubscription,
  removeAccount,
} from '../src/utils/planning.js'
import { previewCsv } from '../src/utils/csvImport.js'
import { buildCsv } from '../src/utils/export.js'
import { initialData } from '../src/data/initialData.js'
import { demoData } from '../src/data/demoData.js'
import { defaultAvatar, validAvatar } from '../src/data/avatars.js'
import { makeCard, networks, primaryCard, updateCardStatus } from '../src/data/cards.js'
import { addMerchant } from '../src/data/merchants.js'
import { prepareAvatar } from '../src/services/avatarService.js'
import { financeKey, read, write } from '../src/services/storageService.js'
import {
  currentUser,
  logout,
  login,
  openDemo,
  register,
  updateProfile,
  changePassword,
} from '../src/services/authService.js'
import {
  retryDelay,
  cachedRates,
  getRates,
  endpoint,
  parseRates,
  rateBetween,
} from '../src/services/currencyService.js'
import { minor, openingBalanceInput, openingBalanceMinor, toMad } from '../src/utils/amounts.js'
import { periodRange } from '../src/utils/dates.js'
import {
  accountBalance,
  balanceActivity,
  balanceFits,
  budgetUsage,
  filtered,
  timeSeries,
  totals,
} from '../src/utils/calculations.js'
import { validateBackup, validCard, validTransaction } from '../src/utils/validators.js'

import assert from 'node:assert/strict'
import test from 'node:test'
import { cacheKeyForTest, readFixture } from './fixtures.js'

const memory = () => {
  const values = new Map()
  return {
    setItem: (key, value) => values.set(key, value),
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
  }
}
globalThis.localStorage = memory()
globalThis.sessionStorage = memory()

test('Centimes, précision JPY et entrées invalides', () => {
  assert.equal(minor('12,30'), 1230)
  assert.equal(minor('0.01'), 1)
  assert.equal(minor('250', 'JPY'), 250)
  for (const value of ['-30', '0', '1,234', '1e3', '999999999999999999'])
    assert.ok(Number.isNaN(minor(value)))
  assert.ok(Number.isNaN(minor('2,5', 'JPY')))
})
test('Calcul des soldes, des économies et des dates', () => {
  const data = demoData('test', new Date(2026, 11, 13))
  const month = data.transactions.filter((t) => t.date.startsWith('2026-12'))
  assert.deepEqual(totals(month), {
    income: 750000,
    expense: 353000,
    balance: 397000,
    saving: 52.93333333333333,
    count: 9,
  })
  assert.equal(totals([{ type: 'expense', mad: 500 }]).saving, 0)
  assert.equal(totals([{ type: 'expense', mad: 500 }]).balance, -500)
  assert.deepEqual(periodRange('week', '', '', new Date(2026, 11, 13)), [
    '2026-12-07',
    '2026-12-13',
  ])
  assert.equal(filtered(month, { query: 'transport' }, data.categories).length, 1)
})
test('Le solde initial MAD accepte zéro, les décimales et le négatif', () => {
  assert.equal(openingBalanceMinor('0'), 0)
  assert.equal(openingBalanceMinor('-0,00'), 0)
  assert.equal(openingBalanceMinor('+24,15'), 2415)
  assert.equal(openingBalanceMinor('-25.50'), -2550)
  assert.equal(openingBalanceInput(-2550), '-25,50')
  for (const value of ['', '+', '1,001', '123MAD', '1e3', '90071992547409,92'])
    assert.ok(Number.isNaN(openingBalanceMinor(value)))
  assert.equal(
    openingBalanceMinor(openingBalanceInput(Number.MAX_SAFE_INTEGER)),
    Number.MAX_SAFE_INTEGER,
  )
})

test('Le solde initial ajuste le solde total sans modifier les flux, le budget ou l’épargne', () => {
  const data = demoData('compte')
  const before = totals(data.transactions)
  const updated = { ...data, openingBalance: -12550 }
  assert.equal(accountBalance(data), before.balance)
  assert.equal(accountBalance(updated), before.balance - 12550)
  assert.equal(accountBalance(initialData(5000)), 5000)
  assert.deepEqual(totals(updated.transactions), before)
  assert.deepEqual(budgetUsage(updated), budgetUsage(data))
  assert.equal(balanceFits(Number.MAX_SAFE_INTEGER, [{ mad: 1 }]), false)
})

test('L’évolution du solde inclut le solde initial et les mouvements antérieurs à la période', () => {
  const transactions = [
    { date: '2026-01-02', mad: 15000, type: 'income' },
    { date: '2026-02-01', mad: 4000, type: 'expense' },
    { date: '2026-02-28', mad: 2000, type: 'income' },
    { date: '2026-03-01', mad: 1000, type: 'expense' },
  ]
  const data = { openingBalance: -2000, transactions }
  const { items, startingBalance } = balanceActivity(data, ['2026-02-01', '2026-02-28'])
  assert.equal(startingBalance, 13000)
  const rows = timeSeries(items, 'day', false, startingBalance)
  assert.deepEqual(
    rows.map((row) => row.cumulative),
    [9000, 11000],
  )
  assert.deepEqual(
    rows.map((row) => row.balance),
    [-4000, 2000],
  )
  assert.deepEqual(balanceActivity(data, ['2026-04-01', '2026-04-30']), {
    items: [],
    startingBalance: accountBalance(data),
  })
})

test('Les sauvegardes version 1 acceptent les comptes existants et préservent le solde initial', () => {
  const data = initialData(-12345)
  const { openingBalance, ...legacy } = data
  assert.equal(validateBackup({ version: 1, data: legacy }, 'ancien').openingBalance, 0)
  assert.equal(validateBackup({ version: 1, data }, 'compte').openingBalance, openingBalance)
  for (const value of [null, '100', 10.5])
    assert.throws(
      () => validateBackup({ version: 1, data: { ...data, openingBalance: value } }, 'compte'),
      /invalide/,
    )
})

test('Conversions croisées et arrondi en MAD', () => {
  const rates = { MAD: 1, EUR: 0.1, JPY: 16 }
  assert.equal(rateBetween(rates, 'EUR', 'JPY'), 160)
  assert.equal(rateBetween(rates, 'EUR', 'MAD'), 10)
  assert.equal(rateBetween(rates, 'GBP', 'MAD'), null)
  assert.equal(toMad(155, 'JPY', 0.0625), 969)
})
test('Validation de transactions et sauvegardes', () => {
  const d = demoData('ancien')
  const [entry] = d.transactions
  assert.ok(validTransaction(entry, d.categories))
  assert.ok(!validTransaction({ ...entry, mad: 0 }, d.categories))
  assert.ok(!validTransaction({ ...entry, date: '2026-02-30' }, d.categories))
  assert.ok(!validTransaction({ ...entry, category: 'inconnue' }, d.categories))
  assert.equal(validateBackup({ version: 1, data: d }, 'nouveau').transactions[0].userId, 'nouveau')
  assert.throws(
    () => validateBackup({ version: 1, data: { ...d, transactions: [entry, entry] } }, 'nouveau'),
    /double/,
  )
  assert.throws(
    () => validateBackup({ version: 1, data: { ...d, settings: {} } }, 'nouveau'),
    /Paramètres/,
  )
})
test('Le stockage gère absence, JSON invalide et quota', () => {
  const storage = memory()
  assert.deepEqual(read('absent', [], storage), [])
  storage.setItem('incorrect', '{')
  assert.equal(read('incorrect', null, storage), null)
  write('compte', { amount: 123 }, storage)
  assert.deepEqual(read('compte', {}, storage), { amount: 123 })
  assert.throws(
    () =>
      write(
        'test',
        {},
        {
          setItem() {
            throw new Error('QuotaExceededError')
          },
        },
      ),
    /enregistrer/,
  )
})
test('Authentification locale, sessions, profil et séparation des clés', async () => {
  const a = await register('Compte Alpha', 'alpha@example.test', 'Alpha1234', '825,75')
  const b = await register('Compte Bêta', 'beta@example.test', 'Beta1234')
  assert.notEqual(a.id, b.id)
  const initial = read('paynovix.data.' + a.id, null)
  assert.equal(initial.openingBalance, 82575)
  assert.deepEqual(initial.transactions, [])
  assert.deepEqual(read('paynovix.data.' + b.id, null), null)
  assert.equal(currentUser().id, b.id)
  assert.equal(localStorage.getItem('paynovix.session'), null)
  assert.ok(!localStorage.getItem('paynovix.users').includes('Alpha1234'))
  await assert.rejects(register('Compte Bis', 'ALPHA@example.test', 'Alpha3333'), /déjà/)
  await assert.rejects(login('alpha@example.test', 'Faux1234', false), /incorrect/)
  const session = await login('alpha@example.test', 'Alpha1234', true)
  assert.equal(session.id, a.id)
  assert.equal(read('paynovix.data.' + session.id, null).openingBalance, 82575)
  assert.equal(JSON.parse(localStorage.getItem('paynovix.session')), a.id)
  updateProfile(a.id, 'Profil Alpha', 'alpha@example.test')
  assert.equal(currentUser().name, 'Profil Alpha')
  await changePassword(a.id, 'Alpha1234', 'Autre1234')
  await assert.rejects(login('alpha@example.test', 'Alpha1234', false), /incorrect/)
  await login('alpha@example.test', 'Autre1234', false)
  logout()
  assert.equal(currentUser(), null)
})
test('Taux : contrôle du schéma, cache et regroupement des requêtes', async (context) => {
  const fixture = readFixture()
  assert.throws(() => parseRates({ ...fixture, rates: { MAD: 1 } }), /invalides/)
  const cache = parseRates(fixture)
  let calls = 0
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    calls++
    assert.equal(url, endpoint)
    assert.equal(options.credentials, 'omit')
    return new Response(JSON.stringify(fixture))
  })
  const [first, second] = await Promise.all([getRates(), getRates()])
  assert.deepEqual(first, cache)
  assert.deepEqual(second, cache)
  assert.equal(calls, 1)
  assert.deepEqual(cachedRates(), cache)
  await assert.rejects(getRates(), /limitée/)
  localStorage.setItem(cacheKeyForTest, '{')
  assert.equal(cachedRates(), null)
})
test('La démonstration utilise le même nom pour une session neuve ou existante', () => {
  assert.equal(openDemo().name, 'Monsieur')
  write('paynovix.demo', { id: 'demo', name: 'Amine', email: '', demo: true }, sessionStorage)
  assert.deepEqual(currentUser(), { id: 'demo', name: 'Monsieur', email: '', demo: true })
  logout()
})

test('Récupération : conserve le brut, rejette une sauvegarde invalide et protège contre le quota', () => {
  const storage = memory()
  const user = { id: 'recuperation' }
  const key = financeKey(user.id)
  assert.equal(openFinance(user, storage).data.openingBalance, 0)
  storage.setItem(key, '{"incomplet":')
  const failure = openFinance(user, storage)
  assert.equal(failure.data, null)
  assert.equal(failure.raw, '{"incomplet":')
  assert.throws(() => restoreFinance(user, { version: 2 }, failure.raw, storage), /Structure/)
  assert.equal(storage.getItem(key), failure.raw)
  const backup = { version: 1, data: initialData(125) }
  assert.throws(() => restoreFinance(user, backup, 'autre version', storage), /autre onglet/)
  const full = {
    ...storage,
    setItem() {
      throw new Error('quota')
    },
  }
  assert.throws(() => restoreFinance(user, backup, failure.raw, full), /espace disponible/)
  assert.equal(storage.getItem(key), failure.raw)
  const writes = []
  const recording = {
    ...storage,
    setItem(name, value) {
      writes.push([name, value])
      storage.setItem(name, value)
    },
  }
  assert.equal(restoreFinance(user, backup, failure.raw, recording).openingBalance, 125)
  assert.ok(writes[0][0].startsWith(key + '.recovery.'))
  assert.equal(JSON.parse(writes[0][1]), failure.raw)
  assert.equal(openFinance(user, storage).data.openingBalance, 125)
})

test('Un registre de comptes corrompu reste intact après une inscription refusée', async () => {
  const raw = '{"ancien":'
  localStorage.setItem('paynovix.users', raw)
  try {
    assert.throws(currentUser, /registre local/)
    await assert.rejects(
      register('Compte audit', 'audit@example.test', 'AuditTest123'),
      /registre local/,
    )
    assert.equal(localStorage.getItem('paynovix.users'), raw)
  } finally {
    localStorage.removeItem('paynovix.users')
  }
})

test('Migration des comptes et transfert interne sans modification des flux', () => {
  const old = demoData('planning', new Date(2026, 11, 15))
  const legacy = { ...old }
  delete legacy.accounts
  delete legacy.transfers
  const data = validateBackup({ version: 1, data: legacy }, 'planning')
  assert.equal(accountBalances(data).get('principal'), accountBalance(data))
  const transfer = {
    id: 'vir-1',
    from: 'principal',
    to: 'epargne',
    amount: 5000,
    date: '2026-12-15',
  }
  const moved = validateBackup(
    {
      version: 1,
      data: {
        ...data,
        accounts: [...data.accounts, { id: 'epargne', name: 'Épargne' }],
        transfers: [transfer],
      },
    },
    'planning',
  )
  const balances = accountBalances(moved)
  assert.equal(balances.get('epargne'), 5000)
  assert.equal(balances.get('principal'), accountBalance(data) - 5000)
  assert.equal(
    [...balances.values()].reduce((a, b) => a + b),
    accountBalance(data),
  )
  assert.deepEqual(totals(moved.transactions), totals(data.transactions))
  assert.deepEqual(budgetUsage(moved, '2026-12'), budgetUsage(data, '2026-12'))
  assert.throws(
    () =>
      validateBackup(
        { version: 1, data: { ...moved, transfers: [{ ...transfer, to: 'principal' }] } },
        'planning',
      ),
    /Transferts/,
  )
})

test('Abonnement : fin de mois, échéance future et protection contre la double saisie', () => {
  const subscription = {
    id: 'sub-1',
    name: 'Internet',
    category: 'expense3',
    amount: 3900,
    accountId: 'principal',
    dueDay: 31,
    start: '2026-01-01',
    posted: [],
  }
  const data = { ...initialData(), subscriptions: [subscription] }
  assert.equal(plannedDate('2026-02', 31), '2026-02-28')
  assert.equal(plannedDate('2028-02', 31), '2028-02-29')
  assert.throws(() => recordSubscription(data, 'sub-1', '2026-02', '2026-02-15'), /pas encore/)
  const posted = recordSubscription(data, 'sub-1', '2026-02', '2026-02-28')
  assert.equal(totals(posted.transactions).expense, 3900)
  assert.equal(
    validateBackup({ version: 1, data: posted }, 'planning').subscriptions[0].posted[0],
    '2026-02',
  )
  assert.throws(
    () => recordSubscription({ ...posted, transactions: [] }, 'sub-1', '2026-02', '2026-03-01'),
    /déjà/,
  )
})

test('Une exception budgétaire remplace le budget permanent uniquement pour son mois', () => {
  const data = demoData('budgets', new Date(2026, 11, 15))
  const recurring = data.budgets.find((b) => !b.category)
  data.budgets.push({ ...recurring, id: 'budget-decembre', month: '2026-12', amount: 150000 })
  const checked = validateBackup({ version: 1, data }, 'budgets')
  assert.equal(budgetUsage(checked, '2026-12').find((b) => !b.category).amount, 150000)
  assert.equal(budgetUsage(checked, '2026-11').find((b) => !b.category).amount, recurring.amount)
})

test('CSV : aller-retour des taux historiques, des guillemets et des formules neutralisées', () => {
  const source = demoData('csv', new Date(2026, 11, 15))
  const sample = source.transactions.find((t) => t.currency === 'EUR')
  const item = { ...sample, title: '=2+2', description: 'Café ; "test"\nSuite' }
  const text = buildCsv([item], source.categories, source.cards, source.accounts)
  assert.ok(text.startsWith('\uFEFF"Intitulé"'))
  assert.ok(text.includes('"\'=2+2"'))
  const target = { ...source, transactions: [] }
  const preview = previewCsv(text, target)
  assert.deepEqual(preview.errors, [])
  assert.equal(preview.rows[0].title, item.title)
  assert.equal(preview.rows[0].description, item.description)
  assert.equal(preview.rows[0].mad, item.mad)
  assert.equal(preview.rows[0].rate, item.rate)
  assert.equal(preview.rows[0].rateSource, 'manual')
  assert.equal(previewCsv(text, { ...target, transactions: preview.rows }).errors.length, 1)
  assert.throws(() => previewCsv('Intitulé;Type\n"abc', target), /non terminé/)
})

test('Devises : expiration, erreur réseau, réponse non conforme et temporisation HTTP 429', async (context) => {
  const fixture = readFixture()
  const now = Date.now()
  assert.equal(retryDelay('30', now), 30000)
  const future = new Date(Math.floor(now / 1000) * 1000 + 45000)
  assert.equal(retryDelay(future.toUTCString(), now), future.getTime() - now)
  assert.equal(retryDelay(null, now), 1200000)
  const cache = parseRates(fixture)
  write(cacheKeyForTest, { ...cache, updated: now - 20000, expires: now - 10000 })
  const offline = await import('../src/services/currencyService.js?offline')
  assert.ok(offline.cachedRates().expires < now)
  const fetch = context.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('offline')
  })
  await assert.rejects(offline.getRates(), /Impossible de joindre/)
  assert.deepEqual(offline.cachedRates().rates, cache.rates)
  const invalid = await import('../src/services/currencyService.js?invalid')
  fetch.mock.mockImplementation(
    async () => new Response(JSON.stringify({ result: 'success', rates: { MAD: 1 } })),
  )
  await assert.rejects(invalid.getRates(), /invalides/)
  const limited = await import('../src/services/currencyService.js?limited')
  fetch.mock.mockImplementation(
    async () => new Response('', { status: 429, headers: { 'Retry-After': '30' } }),
  )
  await assert.rejects(limited.getRates(), /limité les requêtes/)
  await assert.rejects(limited.getRates(), /temporairement limitée/)
  localStorage.removeItem(cacheKeyForTest)
})

test('Un compte neuf démarre sans mouvement, ni budget, ni démo', () => {
  const data = initialData()
  assert.deepEqual(data.transactions, [])
  assert.deepEqual(data.budgets, [])
  assert.equal(data.demo, false)
})

test('Migration version 1 : conserve les transactions historiques et l’apparence', () => {
  const original = initialData(27500)
  const { cards, primaryCardId, merchants, avatar, ...legacy } = original
  assert.ok(cards && primaryCardId && merchants && avatar)
  legacy.settings = { ...legacy.settings, card: 'royal', hidden: true, color: '#123456' }
  const sample = demoData('ancienne', new Date(2026, 11, 15)).transactions.find(
    (t) => t.currency === 'EUR',
  )
  const { cardId, time, merchant, operation, ...historical } = sample
  assert.ok(cardId && time && merchant && operation)
  legacy.transactions = [historical]
  const migrated = validateBackup({ version: 1, data: legacy }, 'restauration')
  assert.deepEqual(migrated.transactions, [{ ...historical, userId: 'restauration' }])
  assert.equal(migrated.openingBalance, 27500)
  assert.equal(migrated.cards[0].theme, 'royal')
  assert.equal(migrated.cards[0].hidden, true)
  assert.equal(migrated.cards[0].color, '#123456')
  assert.deepEqual(migrated.avatar, defaultAvatar)
})

test('Cartes : réseaux, carte principale, archivage et associations persistantes', () => {
  const data = demoData('cartes')
  for (const network of networks)
    assert.ok(
      validCard(makeCard('tmp', { network, theme: 'pearl', finish: 'Mate', digits: '1234' })),
    )
  assert.equal(validCard(makeCard('invalide', { network: 'Non pris en charge' })), false)
  assert.equal(validCard(makeCard('invalide', { digits: '12345678' })), false)
  const id = data.cards[1].id
  const another = updateCardStatus(data, id, 'primary')
  assert.equal(primaryCard(another).id, id)
  const archived = updateCardStatus(another, id, 'archive')
  assert.notEqual(primaryCard(archived).id, id)
  assert.ok(archived.transactions.some((t) => t.cardId === id))
  assert.throws(() => updateCardStatus(archived, id, 'delete'), /associée/)
  assert.throws(() => updateCardStatus(archived, id, 'primary'), /Restaurez/)
  const restored = updateCardStatus(archived, id, 'restore')
  assert.equal(restored.cards.find((card) => card.id === id).archived, false)
  const extra = makeCard('sans-operation')
  assert.ok(
    !updateCardStatus({ ...data, cards: [...data.cards, extra] }, extra.id, 'delete').cards.some(
      (card) => card.id === extra.id,
    ),
  )
  const reloaded = validateBackup(
    { version: 1, data: JSON.parse(JSON.stringify(archived)) },
    'cartes',
  )
  assert.deepEqual(reloaded.cards, archived.cards)
  assert.throws(
    () =>
      validateBackup(
        {
          version: 1,
          data: { ...archived, cards: archived.cards.filter((card) => card.id !== id) },
        },
        'cartes',
      ),
    /associations/,
  )
})

test('Transactions enrichies : catégories, directions, recherche et calculs restent cohérents', () => {
  const data = demoData('operations')
  const sent = data.transactions.find((t) => t.operation === 'sent')
  const received = data.transactions.find((t) => t.operation === 'received')
  assert.ok(sent.beneficiary && received.sender)
  assert.equal(sent.type, 'expense')
  assert.equal(received.type, 'income')
  assert.equal(validTransaction({ ...sent, operation: 'received' }, data.categories), false)
  assert.equal(validTransaction({ ...received, time: '27:12' }, data.categories), false)
  assert.equal(validTransaction({ ...sent, cardId: data.primaryCardId }, data.categories), false)
  assert.ok(filtered(data.transactions, { query: '  RIAD DEMO  ' }).length)
  assert.ok(
    filtered(
      data.transactions,
      { cardId: data.primaryCardId, query: 'Marjane' },
      data.categories,
      data.cards,
    ).every((t) => t.cardId === data.primaryCardId && t.merchant === 'Marjane'),
  )
  const list = addMerchant([], '  Café Maison  ')
  assert.deepEqual(addMerchant(list, 'CAFE MAISON'), ['Café Maison'])
  assert.deepEqual(addMerchant(list, 'MARJANE'), list)
  const plain = data.transactions.map(
    ({
      cardId: _cardId,
      operation: _operation,
      merchant: _merchant,
      beneficiary: _beneficiary,
      sender: _sender,
      ...t
    }) => t,
  )
  assert.deepEqual(totals(data.transactions), totals(plain))
  assert.deepEqual(budgetUsage(data), budgetUsage({ ...data, transactions: plain }))
  const audited = validateBackup({ version: 1, data }, 'operations')
  assert.equal(accountBalance(audited), accountBalance(data))
  assert.ok(audited.transactions.some((t) => t.currency === 'EUR' && t.rateSource === 'manual'))
})

test('Avatars : formats, limites et isolation par compte', async () => {
  const photo = 'data:image/webp;base64,UklGRg=='
  const avatar = { kind: 'bot', color: 'teal', photo }
  assert.ok(validAvatar(avatar))
  assert.equal(validAvatar({ ...avatar, photo: 'data:image/svg+xml;base64,PHN2Zz4=' }), false)
  assert.equal(
    validAvatar({ ...avatar, photo: 'data:image/png;base64,' + 'A'.repeat(141000) }),
    false,
  )
  assert.equal(validAvatar({ ...avatar, color: 'magenta' }), false)
  await assert.rejects(prepareAvatar(new Blob(['<svg/>'], { type: 'image/svg+xml' })), /5 Mo/)
  await assert.rejects(prepareAvatar(new Blob(['<svg/>'], { type: 'image/png' })), /format/)
  await assert.rejects(
    prepareAvatar(new Blob([new Uint8Array(5_000_001)], { type: 'image/jpeg' })),
    /5 Mo/,
  )
  const a = financeKey('avatar-a')
  const b = financeKey('avatar-b')
  write(a, { ...initialData(), avatar })
  write(b, initialData())
  assert.deepEqual(validateBackup({ version: 1, data: read(a) }, 'avatar-a').avatar, avatar)
  assert.deepEqual(read(b).avatar, defaultAvatar)
})
test('Les comptes sont filtrés et la suppression respecte les associations', () => {
  const data = initialData()
  const secondAccount = { id: 'epargne', name: 'Épargne' }
  const withAccount = { ...data, accounts: [...data.accounts, secondAccount] }
  assert.equal(canDeleteAccount(withAccount, 'principal'), false)
  assert.equal(canDeleteAccount(withAccount, 'epargne'), true)
  assert.equal(removeAccount(withAccount, 'epargne').accounts.length, 1)
  const transactions = [{ id: '1' }, { id: '2', accountId: 'epargne' }]
  assert.deepEqual(
    filtered(transactions, { accountId: 'principal' }).map((t) => t.id),
    ['1'],
  )
  assert.deepEqual(
    filtered(transactions, { accountId: 'epargne' }).map((t) => t.id),
    ['2'],
  )
  const used = { ...withAccount, transactions }
  assert.throws(() => removeAccount(used, 'epargne'), /associé/)
})

test('Un abonnement arrêté ne génère pas de nouvelle échéance et garde ses mois enregistrés', () => {
  const data = initialData()
  const subscription = {
    id: 'sub',
    name: 'Internet',
    amount: 5000,
    dueDay: 15,
    start: '2026-01-01',
    category: 'expense3',
    accountId: 'principal',
    posted: ['2026-01'],
    stoppedOn: '2026-02-01',
  }
  const state = { ...data, subscriptions: [subscription] }
  assert.throws(() => recordSubscription(state, 'sub', '2026-02', '2026-03-01'), /arrêté/)
  const resumed = { ...state, subscriptions: [{ ...subscription, stoppedOn: null }] }
  assert.throws(() => recordSubscription(resumed, 'sub', '2026-01', '2026-03-01'), /déjà/)
  assert.equal(recordSubscription(resumed, 'sub', '2026-02', '2026-03-01').transactions.length, 1)
})

test('Langues : sélection, persistance, direction et conservation des libellés personnels', (t) => {
  const stored = new Map()
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { documentElement: {} },
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: (key, value) => stored.set(key, value) },
  })
  t.after(() => {
    setLanguage('fr')
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument)
    else delete globalThis.document
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else delete globalThis.localStorage
  })

  applyDocumentLanguage()
  assert.equal(translate('Solde total'), 'Solde total')
  setLanguage('ar')
  assert.equal(document.documentElement.dir, 'rtl')
  assert.equal(document.documentElement.lang, 'ar-MA')
  assert.equal(translate('Solde total'), 'الرصيد الإجمالي')
  assert.equal(stored.get('paynovix.language'), '"ar"')
  assert.equal(translate('Bonjour, {name} !', { name: 'Lina' }), 'مرحبًا، Lina!')
  assert.equal(categoryName({ id: 'expense0', name: 'Alimentation' }), 'المواد الغذائية')
  assert.equal(categoryName({ id: 'expense0', name: 'Courses de Lina' }), 'Courses de Lina')
  assert.equal(openingBalanceMinor('−120'), NaN)
  assert.equal(openingBalanceMinor('-١٢٠٫٥٠'), -12050)
  assert.equal(minor('۱۲٫٣٠'), 1230)

  setLanguage('en')
  assert.equal(document.documentElement.dir, 'ltr')
  assert.equal(translate('Solde total'), 'Total balance')
  setLanguage('unknown')
  assert.equal(getLanguage(), 'en')
})

test('Préparation d’une transaction : conserve le taux historique ou utilise le taux manuel', () => {
  const data = demoData('test', new Date(2026, 11, 13))
  const item = data.transactions.find((transaction) => transaction.currency === 'EUR')
  const options = {
    item,
    draft: { ...item, amount: '9,99', manual: '' },
    preserved: true,
    liveRate: 12,
    allCategories: data.categories,
    categories: data.categories.filter((category) => category.type === item.type),
    transactions: data.transactions,
    party: 'merchant',
    userId: item.userId,
  }
  const historical = prepareTransaction(options)
  assert.equal(historical.id, item.id)
  assert.equal(historical.mad, item.mad)
  assert.equal(historical.rateDate, item.rateDate)
  assert.equal(historical.rateSource, item.rateSource)

  const manual = prepareTransaction({ ...options, draft: { ...options.draft, manual: '١٢' } })
  assert.equal(manual.rateSource, 'manual')
  assert.equal(manual.rate, 12)
  assert.equal(manual.mad, 11988)
  assert.equal(Object.hasOwn(manual, 'manual'), false)
})

test('Les alertes budget sont enregistrées dans l’ordre et ne se répètent pas au même seuil', () => {
  const previous = {
    ...initialData(),
    budgets: [{ id: 'budget', category: '', amount: 10000 }],
  }
  const now = new Date()
  const date = String(now.getFullYear()) + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-01'
  const changed = { ...previous, transactions: [{ date, type: 'expense', mad: 8500 }] }

  const first = addTransactionNotices(previous, changed, 'Transaction ajoutée.')
  assert.equal(first.warnings.length, 1)
  assert.equal(first.data.notices[0].text, 'Budget global · Au moins 80 % du budget utilisé')
  assert.equal(first.data.notices[1].text, 'Transaction ajoutée.')

  const second = addTransactionNotices(
    first.data,
    { ...first.data, transactions: [...changed.transactions] },
    'Transaction modifiée.',
  )
  assert.deepEqual(second.warnings, [])
  assert.equal(second.data.notices[0].text, 'Transaction modifiée.')
})
