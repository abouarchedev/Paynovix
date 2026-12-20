import { day, validDay } from './dates.js'
import { integer } from './amounts.js'

export const mainAccountId = 'principal'
export const defaultAccounts = [{ id: mainAccountId, name: 'Compte principal' }]
export const validMonth = (value) => typeof value === 'string' && validDay(value + '-01')
export function accountBalances(data) {
  const balances = new Map(
    data.accounts.map((account) => [
      account.id,
      account.id === mainAccountId ? data.openingBalance : 0,
    ]),
  )
  for (const t of data.transactions) {
    const id = t.accountId || mainAccountId
    balances.set(id, balances.get(id) + (t.type === 'income' ? t.mad : -t.mad))
  }
  for (const transfer of data.transfers) {
    balances.set(transfer.from, balances.get(transfer.from) - transfer.amount)
    balances.set(transfer.to, balances.get(transfer.to) + transfer.amount)
  }
  return balances
}

export function canDeleteAccount(data, id) {
  if (id === mainAccountId) return false
  return (
    !data.transactions.some((t) => t.accountId === id) &&
    !data.transfers.some((t) => t.from === id || t.to === id) &&
    !data.subscriptions.some((s) => s.accountId === id)
  )
}

export function removeAccount(data, id) {
  if (!canDeleteAccount(data, id))
    throw new Error('Ce compte est principal ou associé à un mouvement ou à un abonnement.')
  return { ...data, accounts: data.accounts.filter((account) => account.id !== id) }
}

export function plannedDate(month, dueDay) {
  const [year, index] = month.split('-').map(Number)
  return month + '-' + String(Math.min(dueDay, new Date(year, index, 0).getDate())).padStart(2, '0')
}

export function recordSubscription(data, id, month, today = day()) {
  const subscription = data.subscriptions.find((item) => item.id === id)
  if (!subscription || !validMonth(month))
    throw new Error('Sélectionnez un abonnement et un mois valides.')
  const date = plannedDate(month, subscription.dueDay)
  if (subscription.stoppedOn && date >= subscription.stoppedOn)
    throw new Error('Cet abonnement est arrêté pour cette échéance.')
  if (date > today || date < subscription.start)
    throw new Error('Cette échéance ne peut pas encore être enregistrée.')
  if (subscription.posted.includes(month)) throw new Error('Cette échéance est déjà enregistrée.')
  const stamp = new Date().toISOString()
  const transaction = {
    id: crypto.randomUUID(),
    title: subscription.name,
    type: 'expense',
    operation: 'subscription',
    amount: subscription.amount,
    mad: subscription.amount,
    currency: 'MAD',
    rate: 1,
    rateDate: date,
    rateSource: 'base',
    category: subscription.category,
    date,
    payment: 'Autre',
    description: 'Échéance récurrente',
    accountId: subscription.accountId,
    created: stamp,
    updated: stamp,
  }
  return {
    ...data,
    transactions: [transaction, ...data.transactions],
    subscriptions: data.subscriptions.map((item) =>
      item.id === id ? { ...item, posted: [...item.posted, month] } : item,
    ),
  }
}

export function validatePlanning(data, label, unique) {
  const accounts = data.accounts ?? defaultAccounts
  const transfers = data.transfers ?? []
  const goals = data.goals ?? []
  const subscriptions = data.subscriptions ?? []
  const hasAccount = (id) => accounts.some((account) => account.id === id)
  if (
    !unique(accounts, 'id') ||
    !accounts.every((a) => label(a.id, 100) && label(a.name, 60)) ||
    !hasAccount(mainAccountId) ||
    !data.transactions.every((t) => !Object.hasOwn(t, 'accountId') || hasAccount(t.accountId))
  )
    throw new Error('Comptes financiers invalides.')
  if (
    !unique(transfers, 'id') ||
    !transfers.every(
      (t) =>
        label(t.id, 100) &&
        hasAccount(t.from) &&
        hasAccount(t.to) &&
        t.from !== t.to &&
        integer(t.amount) &&
        validDay(t.date),
    )
  )
    throw new Error('Transferts internes invalides.')
  if (
    !unique(goals, 'id') ||
    !goals.every(
      (g) =>
        label(g.id, 100) &&
        label(g.name, 60) &&
        integer(g.target) &&
        Number.isSafeInteger(g.saved) &&
        g.saved >= 0 &&
        g.saved <= g.target,
    )
  )
    throw new Error('Objectifs d’épargne invalides.')
  if (
    !unique(subscriptions, 'id') ||
    !subscriptions.every(
      (s) =>
        label(s.id, 100) &&
        label(s.name, 100) &&
        integer(s.amount) &&
        hasAccount(s.accountId) &&
        data.categories.some((c) => c.id === s.category && c.type === 'expense') &&
        validDay(s.start) &&
        (s.stoppedOn === undefined || s.stoppedOn === null || validDay(s.stoppedOn)) &&
        Number.isInteger(s.dueDay) &&
        s.dueDay >= 1 &&
        s.dueDay <= 31 &&
        Array.isArray(s.posted) &&
        new Set(s.posted).size === s.posted.length &&
        s.posted.every(validMonth),
    )
  )
    throw new Error('Abonnements invalides.')
  if (
    !Number.isSafeInteger(
      transfers.reduce(
        (sum, t) => sum + t.amount,
        Math.abs(data.openingBalance ?? 0) + data.transactions.reduce((sum, t) => sum + t.mad, 0),
      ),
    )
  )
    throw new Error('Les montants des comptes dépassent la limite de calcul.')
  return { accounts, transfers, goals, subscriptions }
}
