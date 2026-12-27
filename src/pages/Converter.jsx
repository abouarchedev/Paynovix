import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { ArrowDownUp, RefreshCw } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { useExchangeRates } from '../hooks/useExchangeRates.js'
import { rateBetween } from '../services/currencyService.js'
import { positive, money, normalizeDecimal, number } from '../utils/amounts.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { Field } from '../components/common/Field.jsx'
import { CurrencyOptions } from '../components/common/CurrencyOptions.jsx'
import { currencyFlags } from '../data/catalogs.js'
import { RateList } from '../components/dashboard/RateList.jsx'

export default function Converter() {
  const { data } = useFinance()
  const { rates, refresh, loading } = useExchangeRates()
  const [from, setFrom] = useState('EUR')
  const [to, setTo] = useState('MAD')
  const [amount, setAmount] = useState('100')
  const [manual, setManual] = useState('')
  const baseRate = rateBetween(rates, from, to)
  const manualRate = Number(normalizeDecimal(manual))
  const rate = baseRate || (positive(manualRate) ? manualRate : null)
  const normalizedAmount = normalizeDecimal(amount)
  const parsed = /^\d+(?:\.\d+)?$/.test(normalizedAmount) ? Number(normalizedAmount) : NaN
  const result = rate && Number.isFinite(parsed * rate) ? money(parsed * rate, to) : '—'
  function invert() {
    setFrom(to)
    setTo(from)
    setManual(positive(manualRate) ? String(Number((1 / manualRate).toPrecision(10))) : '')
  }
  return (
    <>
      <PageTitle
        title={translate('Convertisseur de devises')}
        text={translate('Comparez des montants à partir de taux de change indicatifs.')}
        actions={
          <button className="button secondary" disabled={loading} onClick={refresh}>
            <RefreshCw size={17} className={loading ? 'icon-spinning' : undefined} />{' '}
            {loading ? translate('Actualisation…') : translate('Actualiser les taux')}
          </button>
        }
      />
      <div className="row converter-grid">
        <div className="col-12 col-lg-7">
          <section className="panel compact-panel conversion-panel">
            <div className="panel-title">
              <h2>{translate('Nouvelle conversion')}</h2>
            </div>
            <Field label={translate('Montant')}>
              <input
                className="converting-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <div className="currency-pair">
              <Field label={translate('De')}>
                <span className="currency-select">
                  <span aria-hidden="true">{currencyFlags[from]}</span>
                  <select
                    value={from}
                    onChange={(e) => {
                      setFrom(e.target.value)
                      setManual('')
                    }}
                  >
                    <CurrencyOptions />
                  </select>
                </span>
              </Field>
              <button
                className="icon-button swap"
                aria-label={translate('Inverser les devises')}
                onClick={invert}
              >
                <ArrowDownUp size={19} />
              </button>
              <Field label={translate('Vers')}>
                <span className="currency-select">
                  <span aria-hidden="true">{currencyFlags[to]}</span>
                  <select
                    value={to}
                    onChange={(e) => {
                      setTo(e.target.value)
                      setManual('')
                    }}
                  >
                    <CurrencyOptions />
                  </select>
                </span>
              </Field>
            </div>
            {!baseRate && (
              <Field label={translate('Taux manuel · {to} pour 1 {from}', { from, to })}>
                <input
                  inputMode="decimal"
                  value={manual}
                  onChange={(e) => setManual(e.target.value)}
                  placeholder={translate('Saisir le taux')}
                />
              </Field>
            )}
            <div className="conversion-result" aria-live="polite">
              <span>{translate('Montant converti')}</span>
              <strong>{data.settings.hideAmounts ? '••••••' : result}</strong>
              <small>
                {rate
                  ? '1 ' +
                    from +
                    ' = ' +
                    number(rate, 8) +
                    ' ' +
                    to +
                    (baseRate ? '' : translate(' · taux manuel'))
                  : translate('Taux indisponible. Saisissez un taux manuel pour continuer.')}
              </small>
            </div>
          </section>
        </div>
        <div className="col-12 col-lg-5">
          <section className="panel compact-panel">
            <div className="panel-title">
              <h2>{translate('Taux par rapport au MAD')}</h2>
            </div>
            <RateList all />
          </section>
        </div>
      </div>
    </>
  )
}
