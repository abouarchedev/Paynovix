import { AccountsPanel } from '../components/planning/AccountsPanel.jsx'
import { TransfersPanel } from '../components/planning/TransfersPanel.jsx'
import { SavingsGoalsPanel } from '../components/planning/SavingsGoalsPanel.jsx'
import { SubscriptionsPanel } from '../components/planning/SubscriptionsPanel.jsx'
import { FinancialCalendarPanel } from '../components/planning/FinancialCalendarPanel.jsx'
import { accountName } from '../i18n/categoryName.js'
import { translate } from '../i18n/language.js'
import { useState } from 'react'

import { useFinance } from '../hooks/useFinance.js'
import { PageTitle } from '../components/common/PageTitle.jsx'

import { PlanningEditor } from '../components/planning/PlanningEditor.jsx'

import { Confirm } from '../components/common/Modal.jsx'
import { day } from '../utils/dates.js'

import { accountBalances, plannedDate, removeAccount } from '../utils/planning.js'

export default function Planning() {
  const { data, format, save, removeWithUndo } = useFinance()
  const [month, setMonth] = useState(() => day().slice(0, 7))
  const [error, setError] = useState('')
  const [removal, setRemoval] = useState(null)
  const [editor, setEditor] = useState(null)
  const balances = accountBalances(data)
  const accountLabel = (id) => accountName(data.accounts.find((a) => a.id === id))
  const accounts = data.accounts.map((a) => (
    <option key={a.id} value={a.id}>
      {accountName(a)}
    </option>
  ))
  const options = data.categories.filter((c) => c.type === 'expense')
  const calendar = [
    ...data.transactions
      .filter((t) => t.date.startsWith(month))
      .map((t) => ({
        ...t,
        value: t.type === 'income' ? t.mad : -t.mad,
        kind: translate('Transaction'),
      })),
    ...data.transfers
      .filter((t) => t.date.startsWith(month))
      .map((t) => ({
        ...t,
        title: accountLabel(t.from) + ' → ' + accountLabel(t.to),
        value: t.amount,
        kind: translate('Transfert interne'),
      })),
    ...data.subscriptions.flatMap((s) => {
      const date = plannedDate(month, s.dueDay)
      return date >= s.start && (!s.stoppedOn || date < s.stoppedOn) && !s.posted.includes(month)
        ? [{ id: s.id, date, title: s.name, value: s.amount, kind: translate('Échéance prévue') }]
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
        title={translate('Planification')}
        text={translate('Suivez vos comptes locaux, vos objectifs et vos prochaines échéances.')}
      />
      {error && (
        <p role="alert" className="form-error">
          {translate(error)}
        </p>
      )}
      <div className="settings-grid settings-sections">
        <AccountsPanel
          data={data}
          format={format}
          balances={balances}
          setEditor={setEditor}
          setRemoval={setRemoval}
          add={add}
        />
        <TransfersPanel
          data={data}
          add={add}
          accounts={accounts}
          accountLabel={accountLabel}
          format={format}
          setRemoval={setRemoval}
        />
        <SavingsGoalsPanel
          data={data}
          setError={setError}
          save={save}
          format={format}
          setRemoval={setRemoval}
          add={add}
        />
        <SubscriptionsPanel
          data={data}
          month={month}
          format={format}
          save={save}
          setEditor={setEditor}
          setRemoval={setRemoval}
          add={add}
          options={options}
          accounts={accounts}
        />
      </div>
      <FinancialCalendarPanel
        month={month}
        setMonth={setMonth}
        calendar={calendar}
        format={format}
      />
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
              ? translate('Arrêter cet abonnement ?')
              : translate('Confirmer la suppression')
          }
          label={
            removal.collection === 'subscriptions' ? translate('Arrêter') : translate('Supprimer')
          }
          text={
            removal.collection === 'subscriptions'
              ? translate(
                  'Les prochaines échéances seront désactivées. Vous pouvez reprendre l’abonnement plus tard.',
                )
              : translate('Vous allez retirer ') + removal.label + '.'
          }
          onClose={() => setRemoval(null)}
          onConfirm={remove}
        />
      )}
    </>
  )
}
