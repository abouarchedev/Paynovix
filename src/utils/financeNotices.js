import { budgetUsage } from './calculations.js'

function budgetLevel(percent) {
  if (percent > 100) return 2
  if (percent >= 80) return 1
  return 0
}

export function addTransactionNotices(previous, updated, message) {
  if (!message || previous.transactions === updated.transactions) {
    return { data: updated, warnings: [] }
  }

  const previousLevels = new Map(
    budgetUsage(previous).map((budget) => [budget.id, budgetLevel(budget.percent)]),
  )
  const warnings = budgetUsage(updated)
    .filter((budget) => budgetLevel(budget.percent) > (previousLevels.get(budget.id) ?? 0))
    .map((budget) => {
      const status = budget.percent > 100 ? 'Budget dépassé' : 'Au moins 80 % du budget utilisé'
      return budget.name + ' · ' + status
    })

  const stamp = new Date().toISOString()
  const notices = [...warnings, message].map((text) => ({ id: crypto.randomUUID(), stamp, text }))
  return {
    data: { ...updated, notices: [...notices, ...(updated.notices ?? [])].slice(0, 20) },
    warnings,
  }
}
