import { demoData } from '../data/demoData.js'
import { initialData } from '../data/initialData.js'
import { validateBackup } from '../utils/validators.js'
import { financeKey, write } from './storageService.js'

export function openFinance(user, storage = globalThis.localStorage) {
  let raw = null
  try {
    raw = storage.getItem(financeKey(user.id))
    const data =
      raw === null
        ? user.demo
          ? demoData(user.id)
          : initialData()
        : validateBackup({ version: 1, data: JSON.parse(raw) }, user.id)
    return { data, raw, error: '' }
  } catch {
    return {
      data: null,
      raw,
      error:
        raw === null
          ? 'Le navigateur bloque l’accès aux données de ce compte.'
          : 'Les données enregistrées ne peuvent pas être lues. Elles ont été conservées.',
    }
  }
}

export function restoreFinance(user, file, expectedRaw, storage = globalThis.localStorage) {
  const key = financeKey(user.id)
  const next = validateBackup(file, user.id)
  const raw = storage.getItem(key)
  if (raw !== expectedRaw)
    throw new Error(
      'Les données ont changé dans un autre onglet. Rechargez la page avant de continuer.',
    )
  const archive = key + '.recovery.' + crypto.randomUUID()
  if (raw !== null) write(archive, raw, storage)
  try {
    write(key, next, storage)
  } catch (error) {
    if (raw !== null)
      try {
        storage.removeItem(archive)
      } catch {
        /* l’archive reste disponible */
      }
    throw error
  }
  return next
}
