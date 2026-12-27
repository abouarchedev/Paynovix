import { translate } from '../../i18n/language.js'
import { currencyFlags } from '../../data/catalogs.js'
import { money } from '../../utils/amounts.js'
import { dateLabel } from '../../utils/dates.js'
import { useExchangeRates } from '../../hooks/useExchangeRates.js'
import { rateBetween } from '../../services/currencyService.js'

function RateCredit() {
  return (
    <a href="https://www.exchangerate-api.com/" target="_blank" rel="noreferrer">
      {translate('Taux fournis par ExchangeRate-API')}
    </a>
  )
}
export function RateList({ all = false }) {
  const { snapshot, rates, loading, error, stale } = useExchangeRates()
  const codes = all
    ? ['EUR', 'USD', 'GBP', 'CAD', 'CHF', 'JPY', 'SAR', 'AED']
    : ['EUR', 'USD', 'GBP']

  return (
    <div className="rates-content">
      {loading && !snapshot && (
        <p role="status" className="muted">
          {translate('Chargement des taux…')}
        </p>
      )}
      {codes.map((code) => (
        <div className="rate-row" key={code}>
          <span>
            <span className="flag" aria-hidden="true">
              {currencyFlags[code]}
            </span>
            <strong>{code}</strong> <span className="muted">/ MAD</span>
          </span>
          {loading && !snapshot ? (
            <span className="rates-skeleton" aria-hidden="true" />
          ) : (
            <strong>{rates[code] ? money(rateBetween(rates, code, 'MAD')) : '—'}</strong>
          )}
        </div>
      ))}
      <div className="rate-meta">
        <RateCredit />
        {snapshot && (
          <span>
            {dateLabel(new Date(snapshot.updated).toISOString())}
            {stale ? translate(' · en cache, potentiellement obsolètes') : ''}
          </span>
        )}
        {error && <span role="status">{translate(error)}</span>}
      </div>
    </div>
  )
}
