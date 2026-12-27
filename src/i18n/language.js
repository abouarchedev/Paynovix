import { read, write } from '../services/storageService.js'
import { messages } from './messages.js'

export const languages = {
  fr: { name: 'Français', locale: 'fr-MA', direction: 'ltr' },
  ar: { name: 'العربية', locale: 'ar-MA', direction: 'rtl' },
  en: { name: 'English', locale: 'en-GB', direction: 'ltr' },
}

const storageKey = 'paynovix.language'
const preferred = read(storageKey, 'fr')
let current = Object.hasOwn(languages, preferred) ? preferred : 'fr'
const listeners = new Set()

export const getLanguage = () => current
export const getLocale = () => languages[current].locale

export function subscribeLanguage(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setLanguage(language) {
  if (!Object.hasOwn(languages, language) || language === current) return
  current = language
  applyDocumentLanguage()
  try {
    write(storageKey, language)
  } catch {
    // A blocked browser store should not prevent switching in the current tab.
  }
  listeners.forEach((listener) => listener())
}

export function applyDocumentLanguage() {
  const root = document.documentElement
  root.lang = languages[current].locale
  root.dir = languages[current].direction
  document.title = translate('Paynovix — Vos finances, sous contrôle.')
}

export function translate(text, values = {}) {
  if (typeof text !== 'string') return text
  const index = current === 'en' ? 0 : 1
  const message = current !== 'fr' && Object.hasOwn(messages, text) ? messages[text][index] : text
  return message.replace(/\{(\w+)\}/gu, (match, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  )
}

export function translateNotice(text) {
  const separator = text.lastIndexOf(' · ')
  if (separator < 0) return translate(text)
  return text.slice(0, separator + 3) + translate(text.slice(separator + 3))
}
