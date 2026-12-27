import { getLocale, translate } from '../../i18n/language.js'
import { Field } from './Field.jsx'

export function MonthField({ label, value, onChange }) {
  const monthFormat = new Intl.DateTimeFormat(getLocale(), { month: 'long', timeZone: 'UTC' })
  const monthNames = Array.from({ length: 12 }, (_, month) =>
    monthFormat.format(new Date(Date.UTC(2024, month, 1))),
  )
  const [year, month] = value.split('-')
  const years = Array.from({ length: 41 }, (_, index) => new Date().getFullYear() - 20 + index)
  if (!years.includes(Number(year))) years.push(Number(year))
  years.sort((a, b) => a - b)
  return (
    <div className="month-field" role="group" aria-label={label}>
      <Field label={label}>
        <select value={month} onChange={(e) => onChange(year + '-' + e.target.value)}>
          {monthNames.map((name, index) => {
            const key = String(index + 1).padStart(2, '0')
            return (
              <option key={key} value={key}>
                {name}
              </option>
            )
          })}
        </select>
      </Field>
      <Field label={translate('Année')}>
        <select
          aria-label={translate('Année · ') + label}
          value={year}
          onChange={(e) => onChange(e.target.value + '-' + month)}
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </Field>
    </div>
  )
}
