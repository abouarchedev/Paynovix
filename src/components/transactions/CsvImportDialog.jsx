import { translate } from '../../i18n/language.js'
import { useState } from 'react'
import { Modal } from '../common/Modal.jsx'
import { Field, EditorActions } from '../common/Field.jsx'
import { useFinance } from '../../hooks/useFinance.js'
import { previewCsv } from '../../utils/csvImport.js'

export function CsvImportDialog({ onClose }) {
  const { data, save, format } = useFinance()
  const [preview, setPreview] = useState(null)
  const [source, setSource] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function select(event) {
    const file = event.currentTarget.files[0]
    if (!file) return
    setBusy(true)
    setPreview(null)
    setError('')
    try {
      if (file.size > 1_000_000) throw new Error(translate('Le fichier dépasse la limite de 1 Mo.'))
      const raw = await file.text()
      setPreview(previewCsv(raw, data))
      setSource(raw)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title={translate('Importer des transactions CSV')} onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault()
          if (
            save((current) => {
              const checked = previewCsv(source, current)
              if (checked.errors.length || checked.rows.length !== preview?.rows.length)
                throw new Error(
                  translate('Les données ont changé. Rechargez le fichier pour revoir l’aperçu.'),
                )
              return { ...current, transactions: [...checked.rows, ...current.transactions] }
            }, 'Transactions importées.')
          )
            onClose()
        }}
      >
        <Field label={translate('CSV au format Paynovix')} wide>
          <input type="file" accept=".csv,text/csv" disabled={busy} onChange={select} />
        </Field>
        <p className="wide muted">
          {translate(
            'Les catégories, cartes et comptes mentionnés doivent exister. Corrigez les lignes signalées avant de relancer l’import.',
          )}
        </p>
        {error && (
          <p className="wide form-error" role="alert">
            {translate(error)}
          </p>
        )}
        {preview && (
          <div className="wide">
            <p role="status">
              {preview.rows.length} {translate('ligne(s) valide(s) sur')} {preview.count}.
            </p>
            {preview.errors.length > 0 && (
              <ul>
                {preview.errors.slice(0, 10).map((item) => (
                  <li key={item.line}>
                    {translate('Ligne')} {item.line} · {translate(item.text)}
                  </li>
                ))}
              </ul>
            )}
            {preview.rows.length > 0 && (
              <ul>
                {preview.rows.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    {item.date} · {item.title} · {format(item.mad)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <EditorActions
          onClose={onClose}
          disabled={busy || !preview?.rows.length || Boolean(preview.errors.length)}
          label={translate('Importer')}
        />
      </form>
    </Modal>
  )
}
