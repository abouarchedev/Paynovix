import { getLocale } from '../i18n/language.js'

export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const validDay = (s) =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && day(new Date(s + 'T12:00:00')) === s
export const dateLabel = (s, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat(getLocale(), opts).format(new Date(s.length === 10 ? s + 'T12:00:00' : s))
export function periodRange(period, start = '', end = '', now = new Date()) {
  const d = new Date(now)
  if (period === 'custom') return [start, end]
  if (period === 'week') {
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
    return [day(d), day(now)]
  }
  if (period === 'month')
    return [
      day(new Date(d.getFullYear(), d.getMonth(), 1)),
      day(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
    ]
  if (period === 'year') return [d.getFullYear() + '-01-01', d.getFullYear() + '-12-31']
  return ['', '']
}
