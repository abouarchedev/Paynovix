import { translate } from '../../i18n/language.js'
import { CalendarDays } from 'lucide-react'
import { MonthField } from '../common/MonthField.jsx'
import { Empty } from '../common/Empty.jsx'
import { MonthCalendar } from './MonthCalendar.jsx'
import { dateLabel } from '../../utils/dates.js'

export function FinancialCalendarPanel({ month, setMonth, calendar, format }) {
  return (
    <section className="panel compact-panel">
      <div className="panel-title">
        <h2>
          <CalendarDays size={18} /> {translate('Calendrier financier')}
        </h2>
      </div>
      <MonthField label={translate('Mois affiché')} value={month} onChange={setMonth} />
      <MonthCalendar month={month} events={calendar} />
      {calendar.length ? (
        <ul className="planning-calendar">
          {calendar.map((row) => (
            <li className="rate-row" key={row.kind + row.id}>
              <span>
                {dateLabel(row.date)} · {row.title}
                <br />
                <small>{row.kind}</small>
              </span>
              <strong>{format(row.value)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title={translate('Aucun événement pour ce mois')} />
      )}
    </section>
  )
}
