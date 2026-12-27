import { translate } from '../../i18n/language.js'
export function Field({ label, children, wide = false }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      {children}
    </label>
  )
}
export function EditorActions({ onClose, disabled = false, label = translate('Enregistrer') }) {
  return (
    <div className="modal-actions wide">
      <button type="button" className="button secondary" onClick={onClose}>
        {translate('Annuler')}
      </button>
      <button className="button primary" disabled={disabled}>
        {label}
      </button>
    </div>
  )
}
