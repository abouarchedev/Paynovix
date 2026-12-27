import { initialData } from '../data/initialData.js'
import { translate } from './language.js'

const defaults = new Map(initialData().categories.map(({ id, name }) => [id, name]))

export function categoryName(category) {
  if (!category) return ''
  return defaults.get(category.id) === category.name ? translate(category.name) : category.name
}

export function accountName(account) {
  if (!account) return ''
  return account.id === 'principal' && account.name === 'Compte principal'
    ? translate(account.name)
    : account.name
}
