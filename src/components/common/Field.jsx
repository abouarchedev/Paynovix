export function Field({ label, children, wide = false }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      {children}
    </label>
  )
}
export function EditorActions({ onClose, disabled = false, label = 'Enregistrer' }) {
  return (
    <div className="modal-actions wide">
      <button type="button" className="button secondary" onClick={onClose}>
        Annuler
      </button>
      <button className="button primary" disabled={disabled}>
        {label}
      </button>
    </div>
  )
}
