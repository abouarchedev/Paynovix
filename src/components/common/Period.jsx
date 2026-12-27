import { translate } from '../../i18n/language.js'
import { CalendarDays } from 'lucide-react'
import { periodLabels } from '../../data/catalogs.js'

export function Period({ value, onChange }) {
  return (
    <div className="period-control">
      <span className="period-select">
        <CalendarDays size={16} aria-hidden="true" />
        <select
          aria-label={translate('Période')}
          value={value.period}
          onChange={(e) => onChange({ ...value, period: e.target.value })}
        >
          {Object.entries(periodLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {translate(label)}
            </option>
          ))}
        </select>
      </span>
      {value.period === 'custom' && (
        <>
          <input
            aria-label={translate('Date de début')}
            type="date"
            max={value.end || undefined}
            value={value.start || ''}
            onChange={(e) => onChange({ ...value, start: e.target.value })}
          />
          <input
            aria-label={translate('Date de fin')}
            type="date"
            min={value.start || undefined}
            value={value.end || ''}
            onChange={(e) => onChange({ ...value, end: e.target.value })}
          />
        </>
      )}
    </div>
  )
}
