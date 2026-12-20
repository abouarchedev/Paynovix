import { defaultAvatar, validAvatar } from '../data/avatars.js'
import { cardThemes, cardTypes, finishes, legacyCard, networks, supports } from '../data/cards.js'
import { operations } from '../data/merchants.js'
import { currencies, payments, themes, icons } from '../data/catalogs.js'
import { positive, integer, toMad } from './amounts.js'
import { balanceFits } from './calculations.js'
import { validatePlanning, validMonth } from './planning.js'
import { validDay } from './dates.js'

const label = (s, len) => typeof s === 'string' && s.trim().length > 0 && s.length <= len
const stamp = (s) => typeof s === 'string' && Number.isFinite(Date.parse(s))

const optional = (value, max) => value === undefined || value === '' || label(value, max)
export function validCard(card) {
  return Boolean(
    card &&
      label(card.id, 100) &&
      label(card.name, 50) &&
      typeof card.holder === 'string' &&
      card.holder.length <= 70 &&
      typeof card.digits === 'string' &&
      /^[0-9]{4}$/.test(card.digits) &&
      networks.includes(card.network) &&
      cardTypes.includes(card.type) &&
      supports.includes(card.support) &&
      Object.hasOwn(cardThemes, card.theme) &&
      finishes.includes(card.finish) &&
      (card.color === '' || validColor(card.color)) &&
      typeof card.hidden === 'boolean' &&
      typeof card.archived === 'boolean',
  )
}
function validMetadata(t) {
  const operation = Object.hasOwn(operations, t.operation) ? operations[t.operation] : null
  return (
    (t.operation === undefined || t.operation === '' || operation) &&
    (!operation?.type || operation.type === t.type) &&
    ['merchant', 'sender', 'beneficiary', 'reference'].every((key) => optional(t[key], 100)) &&
    optional(t.cardId, 100) &&
    (!t.cardId || t.payment === 'Carte bancaire') &&
    (t.time === undefined ||
      t.time === '' ||
      (typeof t.time === 'string' && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(t.time)))
  )
}
export function validTransaction(t, categories) {
  if (!t || !validMetadata(t) || !label(t.id, 100) || !label(t.title, 100)) return false
  // Les montants restent exprimés en unités minimales entières.
  if (
    !Object.hasOwn(currencies, t.currency) ||
    !integer(t.amount) ||
    !integer(t.mad) ||
    !positive(t.rate)
  )
    return false
  if (t.mad !== toMad(t.amount, t.currency, t.rate)) return false
  if (!validDay(t.rateDate) || !validDay(t.date) || !payments.includes(t.payment)) return false
  if (typeof t.description !== 'string' || t.description.length > 500) return false
  if (
    !['income', 'expense'].includes(t.type) ||
    !categories.some((c) => c.id === t.category && c.type === t.type)
  )
    return false
  if (!['manual', 'api', 'base'].includes(t.rateSource)) return false
  if (t.currency === 'MAD' && (t.rate !== 1 || t.rateSource !== 'base')) return false
  if (t.currency !== 'MAD' && t.rateSource === 'base') return false
  return stamp(t.created) && stamp(t.updated)
}
export const validColor = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s)
export function validateBackup(file, userId) {
  const d = file?.data
  const unique = (xs, key) =>
    Array.isArray(xs) &&
    xs.every((x) => x && typeof x === 'object') &&
    new Set(xs.map((x) => x[key])).size === xs.length
  if (
    file?.version !== 1 ||
    !d ||
    !unique(d.categories, 'id') ||
    !unique(d.transactions, 'id') ||
    !unique(d.budgets, 'id') ||
    new Set(d.budgets.map((b) => JSON.stringify([b.category, b.month ?? '']))).size !==
      d.budgets.length
  )
    throw new Error('Structure invalide ou identifiants en double.')
  if (
    !d.categories.every(
      (c) =>
        label(c.id, 100) &&
        label(c.name, 50) &&
        ['income', 'expense'].includes(c.type) &&
        validColor(c.color) &&
        icons.includes(c.icon),
    ) ||
    !d.transactions.every((t) => validTransaction(t, d.categories)) ||
    !d.budgets.every(
      (b) =>
        label(b.id, 100) &&
        (b.month === undefined || b.month === '' || validMonth(b.month)) &&
        integer(b.amount) &&
        (b.category === '' ||
          d.categories.some((c) => c.id === b.category && c.type === 'expense')),
    )
  )
    throw new Error('La sauvegarde contient des données financières invalides.')
  const openingBalance = Object.hasOwn(d, 'openingBalance') ? d.openingBalance : 0
  if (!balanceFits(openingBalance, d.transactions))
    throw new Error('Le solde initial ou le total de la sauvegarde est invalide.')
  const s = d.settings
  if (
    !s ||
    !['light', 'dark'].includes(s.theme) ||
    !Object.hasOwn(currencies, s.currency) ||
    !Object.hasOwn(themes, s.card) ||
    typeof s.hidden !== 'boolean' ||
    !(s.color === '' || validColor(s.color))
  )
    throw new Error('Paramètres de sauvegarde invalides.')

  const cards = Object.hasOwn(d, 'cards') ? d.cards : [legacyCard(s)]
  if (
    !unique(cards, 'id') ||
    !cards.every(validCard) ||
    !d.transactions.every((t) => !t.cardId || cards.some((card) => card.id === t.cardId))
  )
    throw new Error('Les cartes ou leurs associations sont invalides.')
  const active = cards.filter((card) => !card.archived)
  const primaryCardId = Object.hasOwn(d, 'primaryCardId')
    ? d.primaryCardId
    : (active[0]?.id ?? null)
  const merchants = Object.hasOwn(d, 'merchants') ? d.merchants : []
  const avatar = Object.hasOwn(d, 'avatar') ? d.avatar : { ...defaultAvatar }
  if (
    (active.length ? !active.some((card) => card.id === primaryCardId) : primaryCardId !== null) ||
    !Array.isArray(merchants) ||
    !merchants.every((name) => label(name, 100)) ||
    !validAvatar(avatar)
  )
    throw new Error('Les préférences du compte sont invalides.')
  const notices = d.notices ?? []
  if (
    !unique(notices, 'id') ||
    notices.length > 20 ||
    !notices.every((n) => label(n.id, 100) && label(n.text, 240) && stamp(n.stamp))
  )
    throw new Error('Historique des notifications invalide.')
  if (
    (s.lastNoticeId !== undefined && !label(s.lastNoticeId, 100)) ||
    (s.hideAmounts !== undefined && typeof s.hideAmounts !== 'boolean') ||
    (s.dashboardHidden !== undefined &&
      (!Array.isArray(s.dashboardHidden) ||
        !s.dashboardHidden.every((key) =>
          ['card', 'recent', 'budgets', 'rates', 'categories', 'summary'].includes(key),
        )))
  )
    throw new Error('Options du tableau de bord invalides.')
  const planning = validatePlanning(d, label, unique)
  return {
    ...planning,
    openingBalance,
    notices,
    cards,
    primaryCardId,
    merchants,
    avatar,
    categories: d.categories,
    transactions: d.transactions.map((t) => ({ ...t, userId })),
    budgets: d.budgets,
    settings: s,
    demo: d.demo === true,
  }
}

export function validateProfile(name, email) {
  if (name.trim().length < 2 || name.trim().length > 70)
    throw new Error('Saisissez un nom complet de 2 à 70 caractères.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    throw new Error('Saisissez une adresse e-mail valide.')
}

export function validatePassword(password) {
  if (
    password.length < 8 ||
    password.length > 128 ||
    !/[a-z]/i.test(password) ||
    !/\d/.test(password)
  )
    throw new Error(
      'Le mot de passe doit contenir de 8 à 128 caractères, avec au moins une lettre et un chiffre.',
    )
}
