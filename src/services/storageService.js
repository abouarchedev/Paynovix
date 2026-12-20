export const financeKey = (userId) => 'paynovix.data.' + userId

export function read(key, fallback, storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}
export function write(key, value, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error(
      'Le navigateur ne peut pas enregistrer les données. Vérifiez les autorisations et l’espace disponible.',
    )
  }
}
