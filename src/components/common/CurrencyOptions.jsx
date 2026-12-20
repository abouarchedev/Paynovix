import { currencies } from '../../data/catalogs.js'

export function CurrencyOptions() {
  return Object.entries(currencies).map(([code, name]) => (
    <option key={code} value={code}>
      {code} · {name}
    </option>
  ))
}
