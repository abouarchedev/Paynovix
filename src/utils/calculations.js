import { normalizeSearch, transactionMatches } from '../data/merchants.js'
import { day, dateLabel, periodRange } from './dates.js'

export function filtered(
  items,
  {
    period = 'all',
    start,
    end,
    type = '',
    category = '',
    query = '',
    cardId = '',
    accountId = '',
  } = {},
  categories = [],
  cards = [],
) {
  const [first, last] = periodRange(period, start, end)
  const term = normalizeSearch(query)
  return items.filter((transaction) => {
    if (first && transaction.date < first) return false
    if (last && transaction.date > last) return false
    if (type && transaction.type !== type) return false
    if (category && transaction.category !== category) return false
    if (cardId && transaction.cardId !== cardId) return false
    if (accountId && (transaction.accountId || 'principal') !== accountId) return false
    if (!term) return true

    const card = cards.find((item) => item.id === transaction.cardId)
    const categoryName = categories.find((item) => item.id === transaction.category)?.name || ''
    return (
      transactionMatches(transaction, term, card) || normalizeSearch(categoryName).includes(term)
    )
  })
}
export function totals(items) {
  let income = 0,
    expense = 0
  for (const transaction of items) {
    if (transaction.type === 'income') income += transaction.mad
    else expense += transaction.mad
  }
  const balance = income - expense
  return {
    income,
    expense,
    balance,
    saving: income ? (100 * balance) / income : 0,
    count: items.length,
  }
}

export function accountBalance(data) {
  return (data.openingBalance ?? 0) + totals(data.transactions).balance
}

export function balanceFits(openingBalance, transactions) {
  return (
    Number.isSafeInteger(openingBalance) &&
    Number.isSafeInteger(transactions.reduce((sum, t) => sum + t.mad, Math.abs(openingBalance)))
  )
}

export function balanceActivity(data, [start, end]) {
  const startingBalance =
    (data.openingBalance ?? 0) +
    totals(start ? data.transactions.filter((t) => t.date < start) : []).balance
  const items = data.transactions.filter(
    (t) => (!start || t.date >= start) && (!end || t.date <= end),
  )
  return { startingBalance, items }
}

export function budgetUsage(d, selectedMonth = day().slice(0, 7)) {
  const month = d.transactions.filter(
    (t) => t.type === 'expense' && t.date.startsWith(selectedMonth + '-'),
  )
  const overrides = new Set(
    d.budgets.filter((b) => b.month === selectedMonth).map((b) => b.category),
  )
  return d.budgets
    .filter((b) => b.month === selectedMonth || (!b.month && !overrides.has(b.category)))
    .map((b) => {
      const spent = totals(month.filter((t) => !b.category || t.category === b.category)).expense
      return {
        ...b,
        spent,
        percent: (100 * spent) / b.amount,
        name: d.categories.find((c) => c.id === b.category)?.name || 'Budget global',
      }
    })
}

export function timeSeries(items, bucket = 'month', fill = false, startingBalance = 0) {
  const groups = new Map()
  const byDay = bucket === 'day'
  const getKey = (t) => (byDay ? t.date : t.date.slice(0, 7) + '-01')
  if (fill) {
    const now = new Date()
    for (let i = 5; i >= 0; i--)
      groups.set(day(new Date(now.getFullYear(), now.getMonth() - i, 1)), [])
  }
  for (const t of items) {
    const key = getKey(t)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(t)
  }
  let balance = startingBalance
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, rows]) => {
      const t = totals(rows)
      balance += t.balance
      return {
        key,
        label: dateLabel(key, byDay ? { day: 'numeric', month: 'short' } : { month: 'short' }),
        ...t,
        cumulative: balance,
      }
    })
}

export function spendingGroups(items, categories) {
  return categories
    .filter((c) => c.type === 'expense')
    .map((c) => ({ ...c, value: totals(items.filter((t) => t.category === c.id)).expense }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)
}
