import { Inbox } from 'lucide-react'

export function Empty({ title = 'Aucune donnée à afficher', text, action }) {
  return (
    <div className="empty-state">
      <span>
        <Inbox size={24} />
      </span>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
