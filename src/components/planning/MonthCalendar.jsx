import { translate } from '../../i18n/language.js'
import { useState } from 'react'
import { day, dateLabel } from '../../utils/dates.js'

const weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function MonthCalendar({ month, events }) {
  const [selection, setSelection] = useState('')
  const [year, monthNumber] = month.split('-').map(Number)
  const first = new Date(year, monthNumber - 1, 1)
  const offset = (first.getDay() + 6) % 7
  const count = new Date(year, monthNumber, 0).getDate()
  const selected = selection.startsWith(month + '-') ? selection : ''
  const dayEvents = events.filter((event) => event.date === selected)

  return (
    <div className="month-calendar">
      <div className="calendar-grid" aria-label={translate('Jours du mois')}>
        {weekdays.map((weekday) => (
          <span key={weekday} className="calendar-weekday">
            {translate(weekday)}
          </span>
        ))}
        {Array.from({ length: offset }, (_, index) => (
          <span key={'empty-' + index} aria-hidden="true" />
        ))}
        {Array.from({ length: count }, (_, index) => {
          const date = month + '-' + String(index + 1).padStart(2, '0')
          const items = events.filter((event) => event.date === date)
          return (
            <button
              type="button"
              key={date}
              onClick={() => setSelection(date)}
              aria-pressed={selected === date}
              aria-current={date === day() ? 'date' : undefined}
              aria-label={
                dateLabel(date) + ' · ' + translate('{count} événement(s)', { count: items.length })
              }
            >
              <span>{index + 1}</span>
              {items.length > 0 && <small>{items.length}</small>}
            </button>
          )
        })}
      </div>
      {selected && (
        <div className="calendar-selection" aria-live="polite">
          <strong>{dateLabel(selected)}</strong>
          {dayEvents.length ? (
            <ul>
              {dayEvents.map((event) => (
                <li key={event.kind + event.id}>
                  {event.title} · {event.kind}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">{translate('Aucun événement pour ce jour.')}</p>
          )}
        </div>
      )}
    </div>
  )
}
