import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Plus } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { colors, icons, typeLabel } from '../data/catalogs.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { Empty } from '../components/common/Empty.jsx'
import { RowActions } from '../components/common/RowActions.jsx'
import { Modal, Confirm } from '../components/common/Modal.jsx'
import { Field, EditorActions } from '../components/common/Field.jsx'
import { CategoryIcon } from '../components/common/CategoryIcon.jsx'

const iconNames = [
  'Courses',
  'Transport',
  'Shopping',
  'Facture',
  'Santé',
  'Éducation',
  'Loisirs',
  'Maison',
  'Abonnement',
  'Café',
  'Voyage',
  'Portefeuille',
  'Travail',
  'Cadeau',
]

export default function Categories() {
  const { data, save, removeWithUndo, format } = useFinance()
  const [tab, setTab] = useState('expense')
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')
  const close = () => setEditor(null)
  const open = (c) => {
    setError('')
    setEditor(c)
  }
  const used = (id) =>
    data.transactions.some((t) => t.category === id) ||
    data.budgets.some((b) => b.category === id) ||
    data.subscriptions.some((s) => s.category === id)
  function submit(e) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    const name = fields.get('name').trim()
    const type = fields.get('type')
    if (
      !name ||
      data.categories.some(
        (c) =>
          c.id !== editor.id &&
          c.type === type &&
          c.name.toLocaleLowerCase('fr-MA') === name.toLocaleLowerCase('fr-MA'),
      )
    ) {
      setError('Saisissez un nom de catégorie unique pour ce type.')
      return
    }
    const entry = {
      id: editor.id || crypto.randomUUID(),
      name,
      type,
      color: fields.get('color'),
      icon: fields.get('icon'),
    }
    if (
      save(
        (d) => ({
          ...d,
          categories: editor.id
            ? d.categories.map((c) => (c.id === editor.id ? entry : c))
            : [...d.categories, entry],
        }),
        editor.id ? 'Catégorie modifiée.' : 'Catégorie ajoutée.',
      )
    ) {
      setTab(type)
      close()
    }
  }
  function remove(c) {
    if (used(c.id)) {
      toast.error(
        'Réaffectez les transactions, budgets et abonnements associés avant de supprimer cette catégorie.',
      )
      return
    }
    setDeleting(c)
  }
  return (
    <>
      <PageTitle
        title="Catégories"
        text="Organisez vos mouvements selon vos habitudes."
        actions={
          <button
            className="button primary"
            onClick={() => open({ type: tab, icon: 'wallet', color: colors[0] })}
          >
            <Plus size={18} /> Ajouter une catégorie
          </button>
        }
      />
      <div className="tabs" aria-label="Types de catégories">
        {['expense', 'income'].map((type) => (
          <button
            className={tab === type ? 'active' : ''}
            aria-pressed={tab === type}
            key={type}
            onClick={() => setTab(type)}
          >
            {typeLabel(type)}s
          </button>
        ))}
      </div>
      <div className="tile-grid categories-grid">
        {data.categories
          .filter((c) => c.type === tab)
          .map((c) => {
            const entries = data.transactions.filter((t) => t.category === c.id)
            return (
              <section
                className="panel category-tile"
                key={c.id}
                style={{ '--category-accent': c.color }}
              >
                <div className="inline">
                  <CategoryIcon category={c} />
                  <div>
                    <h2>{c.name}</h2>
                    <small>
                      {entries.length} transaction{entries.length !== 1 ? 's' : ''}
                    </small>
                  </div>
                </div>
                <div className="category-total">
                  <Link
                    className="text-link"
                    to={'/transactions?categorie=' + encodeURIComponent(c.id)}
                  >
                    {format(entries.reduce((sum, t) => sum + t.mad, 0))}
                  </Link>
                  <RowActions name={c.name} edit={() => open(c)} remove={() => remove(c)} />
                </div>
              </section>
            )
          })}
      </div>
      {!data.categories.some((c) => c.type === tab) && (
        <section className="panel">
          <Empty title="Aucune catégorie de ce type" />
        </section>
      )}
      {editor && (
        <Modal
          title={editor.id ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
          onClose={close}
        >
          <form className="form-grid" onSubmit={submit}>
            <Field label="Nom de la catégorie" wide>
              <input required maxLength={50} name="name" defaultValue={editor.name} />
            </Field>
            <Field label="Type">
              <select
                name="type"
                defaultValue={editor.type}
                disabled={editor.id && used(editor.id)}
              >
                <option value="expense">Dépense</option>
                <option value="income">Revenu</option>
              </select>
              {editor.id && used(editor.id) && (
                <input type="hidden" name="type" value={editor.type} />
              )}
            </Field>
            <Field label="Icône">
              <select name="icon" defaultValue={editor.icon}>
                {icons.map((icon, i) => (
                  <option key={icon} value={icon}>
                    {iconNames[i]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Couleur">
              <input name="color" type="color" defaultValue={editor.color} />
            </Field>
            {error && (
              <p role="alert" className="wide form-error">
                {error}
              </p>
            )}
            <EditorActions onClose={close} />
          </form>
        </Modal>
      )}
      {deleting && (
        <Confirm
          title="Supprimer la catégorie ?"
          text={'La catégorie « ' + deleting.name + ' » sera supprimée.'}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            if (
              removeWithUndo('categories', deleting.id, 'Catégorie supprimée.', (d) => {
                if (
                  d.transactions.some((t) => t.category === deleting.id) ||
                  d.budgets.some((b) => b.category === deleting.id) ||
                  d.subscriptions.some((s) => s.category === deleting.id)
                )
                  throw new Error('Cette catégorie est utilisée.')
                return { ...d, categories: d.categories.filter((c) => c.id !== deleting.id) }
              })
            )
              setDeleting(null)
          }}
        />
      )}
    </>
  )
}
