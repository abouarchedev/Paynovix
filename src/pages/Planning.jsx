import { useState } from 'react'
import { CalendarDays, Landmark, Repeat2, Target } from 'lucide-react'
import { useFinance } from '../hooks/useFinance.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { MonthField } from '../components/common/MonthField.jsx'
import { Field } from '../components/common/Field.jsx'
import { Empty } from '../components/common/Empty.jsx'
import { PlanningEditor } from '../components/planning/PlanningEditor.jsx'
import { MonthCalendar } from '../components/planning/MonthCalendar.jsx'
import { Confirm } from '../components/common/Modal.jsx'
import { day, dateLabel } from '../utils/dates.js'
import { integer, minor, openingBalanceMinor } from '../utils/amounts.js'
import {
  accountBalances,
  canDeleteAccount,
  plannedDate,
  recordSubscription,
  removeAccount,
} from '../utils/planning.js'

export default function Planning() {
  const { data, format, save, removeWithUndo } = useFinance()
  const [month, setMonth] = useState(() => day().slice(0, 7))
  const [error, setError] = useState('')
  const [removal, setRemoval] = useState(null)
  const [editor, setEditor] = useState(null)
  const balances = accountBalances(data)
  const accountName = (id) => data.accounts.find((a) => a.id === id)?.name
  const accounts = data.accounts.map((a) => (
    <option key={a.id} value={a.id}>
      {a.name}
    </option>
  ))
  const options = data.categories.filter((c) => c.type === 'expense')
  const calendar = [
    ...data.transactions
      .filter((t) => t.date.startsWith(month))
      .map((t) => ({ ...t, value: t.type === 'income' ? t.mad : -t.mad, kind: 'Transaction' })),
    ...data.transfers
      .filter((t) => t.date.startsWith(month))
      .map((t) => ({
        ...t,
        title: accountName(t.from) + ' → ' + accountName(t.to),
        value: t.amount,
        kind: 'Transfert interne',
      })),
    ...data.subscriptions.flatMap((s) => {
      const date = plannedDate(month, s.dueDay)
      return date >= s.start && (!s.stoppedOn || date < s.stoppedOn) && !s.posted.includes(month)
        ? [{ id: s.id, date, title: s.name, value: s.amount, kind: 'Échéance prévue' }]
        : []
    }),
  ].sort((a, b) => a.date.localeCompare(b.date))

  function add(event, collection, build) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    try {
      const values = build(fields)
      if (
        save(
          (current) => ({
            ...current,
            [collection]: [...current[collection], { id: crypto.randomUUID(), ...values }],
          }),
          'Élément enregistré.',
        )
      ) {
        form.reset()
        setError('')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  function remove() {
    const { collection, id } = removal
    if (collection === 'subscriptions') {
      if (
        save(
          (current) => ({
            ...current,
            subscriptions: current.subscriptions.map((item) =>
              item.id === id ? { ...item, stoppedOn: day() } : item,
            ),
          }),
          'Abonnement arrêté.',
        )
      )
        setRemoval(null)
      return
    }
    const success =
      collection === 'accounts'
        ? removeWithUndo(collection, id, 'Compte supprimé.', (current) =>
            removeAccount(current, id),
          )
        : removeWithUndo(collection, id, 'Élément supprimé.')
    if (success) setRemoval(null)
  }
  return (
    <>
      <PageTitle
        title="Planification"
        text="Suivez vos comptes locaux, vos objectifs et vos prochaines échéances."
      />
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="settings-grid settings-sections">
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>
              <Landmark size={18} /> Comptes financiers
            </h2>
          </div>
          {data.accounts.map((account) => (
            <div className="rate-row planning-transfer" key={account.id}>
              <span>{account.name}</span>
              <strong>{format(balances.get(account.id))}</strong>
              <div className="settings-actions">
                <button
                  className="button secondary"
                  onClick={() => setEditor({ collection: 'accounts', item: account })}
                >
                  Modifier
                </button>
                {canDeleteAccount(data, account.id) && (
                  <button
                    className="button secondary"
                    onClick={() =>
                      setRemoval({ collection: 'accounts', id: account.id, label: account.name })
                    }
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </div>
          ))}
          <form
            className="form-grid planning-form"
            onSubmit={(event) =>
              add(event, 'accounts', (fields) => ({ name: fields.get('name').trim() }))
            }
          >
            <Field label="Nom du compte" wide>
              <input name="name" required maxLength={60} />
            </Field>
            <div className="wide">
              <button className="button primary">Ajouter le compte</button>
            </div>
          </form>
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>Transferts internes</h2>
          </div>
          <p className="muted">
            Un transfert modifie les deux comptes et laisse les revenus, les dépenses et le solde
            global inchangés.
          </p>
          {data.accounts.length < 2 ? (
            <p>Ajoutez un deuxième compte pour enregistrer un transfert.</p>
          ) : (
            <form
              className="form-grid"
              onSubmit={(event) =>
                add(event, 'transfers', (fields) => {
                  const from = fields.get('from'),
                    to = fields.get('to'),
                    amount = minor(fields.get('amount'))
                  if (from === to || !integer(amount))
                    throw new Error('Choisissez deux comptes distincts et un montant positif.')
                  return { from, to, amount, date: fields.get('date') }
                })
              }
            >
              <Field label="Depuis">
                <select name="from">{accounts}</select>
              </Field>
              <Field label="Vers">
                <select name="to" defaultValue={data.accounts[1]?.id}>
                  {accounts}
                </select>
              </Field>
              <Field label="Montant en MAD">
                <input name="amount" required inputMode="decimal" />
              </Field>
              <Field label="Date du transfert">
                <input name="date" type="date" required defaultValue={day()} />
              </Field>
              <div className="wide">
                <button className="button primary">Enregistrer le transfert</button>
              </div>
            </form>
          )}
          {data.transfers
            .slice(-5)
            .reverse()
            .map((t) => (
              <div className="rate-row planning-transfer" key={t.id}>
                <span>
                  {accountName(t.from)} → {accountName(t.to)}
                </span>
                <strong>{format(t.amount)}</strong>
                <button
                  className="button secondary"
                  onClick={() =>
                    setRemoval({ collection: 'transfers', id: t.id, label: 'ce transfert' })
                  }
                >
                  Supprimer
                </button>
              </div>
            ))}
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>
              <Target size={18} /> Objectifs d’épargne
            </h2>
          </div>
          <p className="muted">
            Les montants suivis ici sont indicatifs et ne déplacent pas le solde de vos comptes.
          </p>
          {data.goals.map((goal) => (
            <form
              className="form-grid planning-form"
              key={goal.id}
              onSubmit={(event) => {
                event.preventDefault()
                const saved = openingBalanceMinor(new FormData(event.currentTarget).get('saved'))
                if (!Number.isSafeInteger(saved) || saved < 0 || saved > goal.target) {
                  setError('Le montant épargné doit être compris entre zéro et la cible.')
                  return
                }
                if (
                  save(
                    (current) => ({
                      ...current,
                      goals: current.goals.map((item) =>
                        item.id === goal.id ? { ...item, saved } : item,
                      ),
                    }),
                    'Objectif mis à jour.',
                  )
                )
                  setError('')
              }}
            >
              <div className="wide">
                <strong>{goal.name}</strong>
                <p>
                  {format(goal.saved)} / {format(goal.target)}
                </p>
                {!data.settings.hideAmounts && (
                  <progress
                    aria-label={'Progression de ' + goal.name}
                    value={goal.saved}
                    max={goal.target}
                  />
                )}
              </div>
              {!data.settings.hideAmounts && (
                <>
                  <Field label="Épargné à ce jour (MAD)">
                    <input
                      name="saved"
                      inputMode="decimal"
                      required
                      defaultValue={goal.saved / 100}
                    />
                  </Field>
                  <div className="settings-actions">
                    <button className="button secondary">Mettre à jour</button>
                  </div>
                </>
              )}
              <div className="wide">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() =>
                    setRemoval({ collection: 'goals', id: goal.id, label: 'cet objectif' })
                  }
                >
                  Supprimer
                </button>
              </div>
            </form>
          ))}
          <form
            className="form-grid planning-form"
            onSubmit={(event) =>
              add(event, 'goals', (fields) => ({
                name: fields.get('name').trim(),
                target: minor(fields.get('target')),
                saved: 0,
              }))
            }
          >
            <Field label="Nom de l’objectif">
              <input name="name" required maxLength={60} />
            </Field>
            <Field label="Cible en MAD">
              <input name="target" inputMode="decimal" required />
            </Field>
            <div className="wide">
              <button className="button primary">Ajouter l’objectif</button>
            </div>
          </form>
        </section>
        <section className="panel compact-panel">
          <div className="panel-title">
            <h2>
              <Repeat2 size={18} /> Abonnements
            </h2>
          </div>
          <p className="muted">
            Les échéances sont comptabilisées sur demande, une fois par abonnement et par mois.
          </p>
          {data.subscriptions.map((s) => {
            const due = plannedDate(month, s.dueDay)
            const stopped = Boolean(s.stoppedOn && due >= s.stoppedOn)
            const posted = s.posted.includes(month)
            return (
              <div className="planning-form" key={s.id}>
                <strong>{s.name}</strong>
                <p>
                  {format(s.amount)} · {dateLabel(due)}
                </p>
                <div className="settings-actions">
                  <button
                    className="button secondary"
                    disabled={posted || stopped || due > day() || due < s.start}
                    onClick={() =>
                      save(
                        (current) => recordSubscription(current, s.id, month),
                        'Échéance enregistrée.',
                      )
                    }
                  >
                    {posted
                      ? 'Échéance enregistrée'
                      : stopped
                        ? 'Abonnement arrêté'
                        : 'Enregistrer l’échéance'}
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => setEditor({ collection: 'subscriptions', item: s })}
                  >
                    Modifier
                  </button>
                  {!s.stoppedOn && (
                    <button
                      className="button secondary"
                      onClick={() =>
                        setRemoval({
                          collection: 'subscriptions',
                          id: s.id,
                          label: 'cet abonnement',
                        })
                      }
                    >
                      Arrêter
                    </button>
                  )}
                  {s.stoppedOn && (
                    <button
                      className="button secondary"
                      onClick={() =>
                        save(
                          (current) => ({
                            ...current,
                            subscriptions: current.subscriptions.map((item) =>
                              item.id === s.id ? { ...item, stoppedOn: null } : item,
                            ),
                          }),
                          'Abonnement repris.',
                        )
                      }
                    >
                      Reprendre
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          <form
            className="form-grid planning-form"
            onSubmit={(event) =>
              add(event, 'subscriptions', (fields) => ({
                name: fields.get('name').trim(),
                amount: minor(fields.get('amount')),
                dueDay: Number(fields.get('dueDay')),
                start: fields.get('start'),
                category: fields.get('category'),
                accountId: fields.get('account'),
                posted: [],
              }))
            }
          >
            <Field label="Nom de l’abonnement">
              <input name="name" required maxLength={100} />
            </Field>
            <Field label="Montant en MAD">
              <input name="amount" required inputMode="decimal" />
            </Field>
            <Field label="Jour du mois">
              <input name="dueDay" required type="number" min="1" max="31" defaultValue="1" />
            </Field>
            <Field label="Date de début">
              <input name="start" required type="date" defaultValue={day()} />
            </Field>
            <Field label="Catégorie">
              <select name="category" required>
                {options.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Compte">
              <select name="account">{accounts}</select>
            </Field>
            <div className="wide">
              <button className="button primary" disabled={!options.length}>
                Ajouter l’abonnement
              </button>
            </div>
          </form>
        </section>
      </div>
      <section className="panel compact-panel">
        <div className="panel-title">
          <h2>
            <CalendarDays size={18} /> Calendrier financier
          </h2>
        </div>
        <MonthField label="Mois affiché" value={month} onChange={setMonth} />
        <MonthCalendar month={month} events={calendar} />
        {calendar.length ? (
          <ul className="planning-calendar">
            {calendar.map((row) => (
              <li className="rate-row" key={row.kind + row.id}>
                <span>
                  {dateLabel(row.date)} · {row.title}
                  <br />
                  <small>{row.kind}</small>
                </span>
                <strong>{format(row.value)}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Aucun événement pour ce mois" />
        )}
      </section>
      {editor && (
        <PlanningEditor
          collection={editor.collection}
          item={editor.item}
          onClose={() => setEditor(null)}
        />
      )}
      {removal && (
        <Confirm
          title={
            removal.collection === 'subscriptions'
              ? 'Arrêter cet abonnement ?'
              : 'Confirmer la suppression'
          }
          label={removal.collection === 'subscriptions' ? 'Arrêter' : 'Supprimer'}
          text={
            removal.collection === 'subscriptions'
              ? 'Les prochaines échéances seront désactivées. Vous pouvez reprendre l’abonnement plus tard.'
              : 'Vous allez retirer ' + removal.label + '.'
          }
          onClose={() => setRemoval(null)}
          onConfirm={remove}
        />
      )}
    </>
  )
}
