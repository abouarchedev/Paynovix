import { categoryName } from '../i18n/categoryName.js'
import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { day } from '../utils/dates.js'
import { budgetUsage } from '../utils/calculations.js'
import { minor, integer } from '../utils/amounts.js'
import { MonthField } from '../components/common/MonthField.jsx'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { Empty } from '../components/common/Empty.jsx'
import { RowActions } from '../components/common/RowActions.jsx'
import { BudgetProgress } from '../components/dashboard/BudgetProgress.jsx'
import { Modal, Confirm } from '../components/common/Modal.jsx'
import { Field, EditorActions } from '../components/common/Field.jsx'

export default function Budgets() {
  const { data, save, removeWithUndo, format } = useFinance()
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')
  const [month, setMonth] = useState(() => day().slice(0, 7))
  const rows = budgetUsage(data, month)
  const edit = (b) => {
    setError('')
    setEditor(b)
  }
  const close = () => setEditor(null)
  function submit(e) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    const category = fields.get('category')
    const budgetMonth = fields.get('scope') === 'month' ? month : ''
    const amount = minor(fields.get('amount'))
    if (!integer(amount)) {
      setError(translate('Saisissez un montant positif avec deux décimales au maximum.'))
      return
    }
    if (
      data.budgets.some(
        (b) => b.category === category && (b.month || '') === budgetMonth && b.id !== editor.id,
      )
    ) {
      setError(translate('Un budget existe déjà pour ce périmètre.'))
      return
    }
    const entry = { id: editor.id || crypto.randomUUID(), category, amount, month: budgetMonth }
    if (
      save(
        (d) => ({
          ...d,
          budgets: editor.id
            ? d.budgets.map((b) => (b.id === editor.id ? entry : b))
            : [...d.budgets, entry],
        }),
        editor.id ? 'Budget modifié.' : 'Budget ajouté.',
      )
    )
      close()
  }
  return (
    <>
      <PageTitle
        title={translate('Budgets')}
        text={translate(
          'Pilotez vos enveloppes mensuelles et les exceptions propres à chaque mois.',
        )}
        actions={
          <button className="button primary" onClick={() => edit({ category: '' })}>
            <Plus size={18} /> {translate('Ajouter un budget')}
          </button>
        }
      />
      <div className="panel compact-panel month-selector">
        <MonthField label={translate('Mois du budget')} value={month} onChange={setMonth} />
      </div>
      {rows.length ? (
        <div className="tile-grid">
          {rows.map((b) => (
            <section className="panel compact-panel budget-tile" key={b.id}>
              <div className="panel-title">
                <div>
                  <h2>{b.name}</h2>
                  <p>{b.month ? translate('Budget de ce mois') : translate('Budget récurrent')}</p>
                </div>
                <RowActions name={b.name} edit={() => edit(b)} remove={() => setDeleting(b)} />
              </div>
              <BudgetProgress budget={b} />
              <div className="budget-remaining">
                <span>{translate('Montant restant')}</span>
                <strong
                  className={!data.settings.hideAmounts && b.amount < b.spent ? 'expense' : ''}
                >
                  {format(b.amount - b.spent)}
                </strong>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="panel">
          <Empty
            title={translate('Aucun budget défini')}
            text={translate('Créez un budget global ou un budget par catégorie.')}
            action={
              <button className="button primary" onClick={() => edit({ category: '' })}>
                <Plus size={17} /> {translate('Ajouter un budget')}
              </button>
            }
          />
        </section>
      )}
      {editor && (
        <Modal
          title={editor.id ? translate('Modifier le budget') : translate('Ajouter un budget')}
          onClose={close}
        >
          <form className="form-grid" onSubmit={submit}>
            <Field label={translate('Périmètre')} wide>
              <select name="category" defaultValue={editor.category}>
                <option value="">{translate('Budget global')}</option>
                {data.categories
                  .filter((c) => c.type === 'expense')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {categoryName(c)}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label={translate('Application du budget')} wide>
              <select
                name="scope"
                defaultValue={editor.id && !editor.month ? 'recurring' : 'month'}
              >
                <option value="month">{translate('Mois sélectionné')}</option>
                <option value="recurring">{translate('Tous les mois')}</option>
              </select>
            </Field>
            <Field label={translate('Montant mensuel en MAD')} wide>
              <input
                required
                name="amount"
                inputMode="decimal"
                defaultValue={editor.amount ? editor.amount / 100 : ''}
                placeholder="0,00"
              />
            </Field>
            {error && (
              <p role="alert" className="wide form-error">
                {translate(error)}
              </p>
            )}
            <EditorActions onClose={close} />
          </form>
        </Modal>
      )}
      {deleting && (
        <Confirm
          title={translate('Supprimer le budget ?')}
          text={translate('Le budget « {name} » sera supprimé.', { name: deleting.name })}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            if (removeWithUndo('budgets', deleting.id, 'Budget supprimé.')) setDeleting(null)
          }}
        />
      )}
    </>
  )
}
