import { translate } from '../../i18n/language.js'
import { Pencil, Trash2 } from 'lucide-react'

export function RowActions({ name, edit, remove }) {
  return (
    <div className="inline">
      <button className="icon-button" aria-label={translate('Modifier ') + name} onClick={edit}>
        <Pencil size={17} />
      </button>
      <button className="icon-button" aria-label={translate('Supprimer ') + name} onClick={remove}>
        <Trash2 size={17} />
      </button>
    </div>
  )
}
