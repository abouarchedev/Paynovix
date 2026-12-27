import { useEffect, useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { getLocale, translate } from '../../i18n/language.js'

export function LocalClock() {
  const [now, setNow] = useState(() => new Date())
  const locale = getLocale()
  const formats = useMemo(
    () => ({
      date: new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      time: new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }),
    }),
    [locale],
  )

  useEffect(() => {
    let timer
    function tick() {
      clearTimeout(timer)
      const current = new Date()
      setNow(current)
      timer = setTimeout(tick, 1000 - current.getMilliseconds())
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  return (
    <time className="local-clock" dateTime={now.toISOString()} title={translate('Heure locale')}>
      <CalendarDays size={17} strokeWidth={1.75} className="local-clock-icon" aria-hidden="true" />
      <bdi className="local-clock-date">{formats.date.format(now)}</bdi>
      <strong className="local-clock-time" dir="ltr">
        {formats.time.format(now)}
      </strong>
    </time>
  )
}
