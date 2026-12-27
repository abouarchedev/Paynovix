import { getLocale } from '../i18n/language.js'

export function normalizeDecimal(value) {
  return String(value)
    .trim()
    .replace(/[٠-٩۰-۹]/gu, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[،٫,]/u, '.')
}

export const scale = (c) => (c === 'JPY' ? 1 : 100)
export const positive = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0
export const integer = (n) => Number.isSafeInteger(n) && n > 0
export function minor(value, c = 'MAD') {
  const input = normalizeDecimal(value)
  if (!(c === 'JPY' ? /^\d+$/ : /^\d+(\.\d{1,2})?$/).test(input)) return NaN
  const [a, b = ''] = input.split('.')
  const units = Number(a) * scale(c) + Number(b.padEnd(2, '0'))
  return integer(units) ? units : NaN
}
export function openingBalanceMinor(value) {
  const input = normalizeDecimal(value)
  if (!/^[+-]?\d+(\.\d{1,2})?$/.test(input)) return NaN
  const [whole, fraction = ''] = input.replace(/^[+-]/, '').split('.')
  const units = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(units)) return NaN
  return units && input.startsWith('-') ? -units : units
}
export function openingBalanceInput(amount) {
  const absolute = Math.abs(amount)
  return (
    (amount < 0 ? '-' : '') +
    Math.trunc(absolute / 100) +
    ',' +
    String(absolute % 100).padStart(2, '0')
  )
}
export const toMad = (n, c, rate) => Math.round((n / scale(c)) * rate * 100)
export const number = (n, digits = 2) =>
  new Intl.NumberFormat(getLocale(), { maximumFractionDigits: digits }).format(n)
export const money = (n, c = 'MAD') =>
  new Intl.NumberFormat(getLocale(), {
    style: 'currency',
    currency: c,
    currencyDisplay: 'code',
  }).format(n)
