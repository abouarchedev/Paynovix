import { useSyncExternalStore } from 'react'
import { Languages } from 'lucide-react'
import {
  getLanguage,
  languages,
  setLanguage,
  subscribeLanguage,
  translate,
} from '../../i18n/language.js'

export function LanguageSelect({ compact = false }) {
  const language = useSyncExternalStore(subscribeLanguage, getLanguage)
  return (
    <label className={'language-select' + (compact ? ' language-select-compact' : '')}>
      <Languages size={16} strokeWidth={1.75} aria-hidden="true" />
      <span className={compact ? 'visually-hidden' : undefined}>{translate('Langue')}</span>
      <select value={language} onChange={(event) => setLanguage(event.target.value)}>
        {Object.entries(languages).map(([code, { name }]) => (
          <option key={code} value={code} lang={code}>
            {compact ? code.toUpperCase() : name}
          </option>
        ))}
      </select>
    </label>
  )
}
