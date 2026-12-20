import { financeKey, read, write } from './storageService.js'
import { initialData } from '../data/initialData.js'
import { openingBalanceMinor } from '../utils/amounts.js'
import { validateProfile, validatePassword } from '../utils/validators.js'

const usersKey = 'paynovix.users'
const sessionKey = 'paynovix.session'
const demoKey = 'paynovix.demo'
const demoName = 'Monsieur'
function users() {
  try {
    const raw = localStorage.getItem(usersKey)
    if (raw === null) return []
    const records = JSON.parse(raw)
    if (
      !Array.isArray(records) ||
      !records.every(
        (u) =>
          u &&
          typeof u.id === 'string' &&
          typeof u.name === 'string' &&
          typeof u.email === 'string' &&
          /^[a-f0-9]{32}$/i.test(u.salt) &&
          /^[a-f0-9]{64}$/i.test(u.hash),
      ) ||
      new Set(records.map((u) => u.id)).size !== records.length
    )
      throw new Error()
    return records
  } catch {
    throw new Error(
      'Le registre local des comptes est illisible ou inaccessible. Il a été conservé.',
    )
  }
}
export function readUserRegistryRaw() {
  return localStorage.getItem(usersKey)
}
const normalize = (email) => email.trim().toLowerCase()
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const profile = ({ id, name, email }) => ({ id, name, email })
async function hash(password, salt) {
  if (!crypto.subtle) throw new Error('Utilisez localhost ou HTTPS pour accéder à Paynovix.')
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: Uint8Array.from(salt.match(/../g), (b) => parseInt(b, 16)),
      iterations: 600000,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return hex(new Uint8Array(bits))
}
async function secret(password) {
  validatePassword(password)
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  return { salt, hash: await hash(password, salt) }
}
export function logout() {
  localStorage.removeItem(sessionKey)
  sessionStorage.removeItem(sessionKey)
  sessionStorage.removeItem(demoKey)
}
function session(user, remember) {
  logout()
  write(sessionKey, user.id, remember ? localStorage : sessionStorage)
  return profile(user)
}
export function currentUser() {
  const demo = read(demoKey, null, sessionStorage)
  if (demo?.demo) return { ...demo, name: demoName }
  const id = read(sessionKey, null, sessionStorage) || read(sessionKey, null)
  const user = users().find((u) => u.id === id)
  return user ? profile(user) : null
}
export function openDemo() {
  logout()
  const user = { id: 'demo', name: demoName, email: '', demo: true }
  write(demoKey, user, sessionStorage)
  return user
}
export async function login(email, password, remember) {
  const user = users().find((u) => u.email === normalize(email))
  if (
    !user ||
    !password ||
    password.length > 128 ||
    (await hash(password, user.salt)) !== user.hash
  )
    throw new Error('Adresse e-mail ou mot de passe incorrect.')
  return session(user, remember)
}
export async function register(name, email, password, openingBalance = '0') {
  const amount = openingBalanceMinor(openingBalance)
  if (!Number.isSafeInteger(amount))
    throw new Error('Saisissez un solde initial valide en MAD, avec deux décimales au maximum.')
  email = normalize(email)
  validateProfile(name, email)
  const credentials = await secret(password)
  const list = users()
  if (list.some((u) => u.email === email))
    throw new Error('Cette adresse e-mail est déjà utilisée.')
  const user = { id: crypto.randomUUID(), name: name.trim(), email, ...credentials }
  const key = financeKey(user.id)
  if (amount !== 0) write(key, initialData(amount))
  try {
    write(usersKey, [...list, user])
  } catch (error) {
    if (amount !== 0) localStorage.removeItem(key)
    throw error
  }
  return session(user, false)
}
export function updateProfile(id, name, email) {
  email = normalize(email)
  validateProfile(name, email)
  const list = users()
  if (list.some((u) => u.id !== id && u.email === email))
    throw new Error('Cette adresse e-mail est déjà utilisée.')
  const user = list.find((u) => u.id === id)
  if (!user) throw new Error('Profil introuvable.')
  const changed = { ...user, name: name.trim(), email }
  write(
    usersKey,
    list.map((u) => (u.id === id ? changed : u)),
  )
  return profile(changed)
}
export async function changePassword(id, current, next) {
  const user = users().find((u) => u.id === id)
  if (!user || (await hash(current, user.salt)) !== user.hash)
    throw new Error('Le mot de passe actuel est incorrect.')
  const credentials = await secret(next)
  write(
    usersKey,
    users().map((u) => (u.id === id ? { ...u, ...credentials } : u)),
  )
}
