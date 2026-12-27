import { translate } from '../i18n/language.js'
import { useState } from 'react'
import { Archive, CreditCard, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFinance } from '../hooks/useFinance.js'
import { PageTitle } from '../components/common/PageTitle.jsx'
import { Confirm } from '../components/common/Modal.jsx'
import { VirtualCard } from '../components/cards/VirtualCard.jsx'
import { CardEditor } from '../components/cards/CardEditor.jsx'
import { makeCard, primaryCard, updateCardStatus } from '../data/cards.js'

export default function MyCard() {
  const { data, balance, format, save, removeWithUndo } = useFinance()
  const [draft, setDraft] = useState(null)
  const [removing, setRemoving] = useState(null)
  const primary = primaryCard(data)
  const change = (id, action, message) =>
    action === 'delete'
      ? removeWithUndo('cards', id, message, (current) => updateCardStatus(current, id, action))
      : save((current) => updateCardStatus(current, id, action), message)
  const saveCard = (card) =>
    save((current) => {
      const exists = current.cards.some((item) => item.id === card.id)
      const cards = exists
        ? current.cards.map((item) =>
            item.id === card.id ? { ...card, archived: item.archived } : item,
          )
        : [...current.cards, card]
      return { ...current, cards, primaryCardId: current.primaryCardId ?? card.id }
    }, 'Carte enregistrée.')
  return (
    <>
      <PageTitle
        title={translate('Mes cartes')}
        text={translate('Organisez vos transactions avec des cartes fictives.')}
        actions={
          <button
            className="button primary"
            onClick={() => setDraft(makeCard(crypto.randomUUID(), { name: '' }))}
          >
            <Plus size={17} /> {translate('Ajouter une carte')}
          </button>
        }
      />
      <section className="panel card-summary">
        <CreditCard size={23} aria-hidden="true" />
        <div>
          <h2>{translate('Solde global partagé')}</h2>
          <p className="muted">
            {translate(
              'Toutes les cartes utilisent le même solde Paynovix. Elles ne permettent aucun paiement.',
            )}
          </p>
        </div>
        <strong>{primary?.hidden ? '••••••••' : format(balance)}</strong>
      </section>
      <div className="card-collection">
        {data.cards.map((card) => {
          const count = data.transactions.filter((t) => t.cardId === card.id).length
          const isPrimary = primary?.id === card.id
          return (
            <article className="panel collection-card" key={card.id}>
              <div className="panel-title">
                <div>
                  <h2>{card.name}</h2>
                  <small className="muted">
                    {card.type === card.support
                      ? translate(card.type)
                      : translate(card.type) + ' · ' + translate(card.support)}
                  </small>
                </div>
                {(card.archived || isPrimary) && (
                  <span className="badge-soft">
                    {card.archived ? translate('Archivée') : translate('Principale')}
                  </span>
                )}
              </div>
              <VirtualCard card={card} />
              <Link className="text-link" to={'/transactions?carte=' + encodeURIComponent(card.id)}>
                {translate('Transactions : {count}', { count })}
              </Link>
              <div className="collection-actions">
                <button className="button secondary" onClick={() => setDraft(card)}>
                  <Pencil size={15} /> {translate('Modifier')}
                </button>
                {card.archived ? (
                  <button
                    className="button secondary"
                    onClick={() => change(card.id, 'restore', 'Carte restaurée.')}
                  >
                    {translate('Restaurer')}
                  </button>
                ) : (
                  <>
                    <button
                      className="button secondary"
                      onClick={() => change(card.id, 'archive', 'Carte archivée.')}
                    >
                      <Archive size={15} /> {translate('Archiver')}
                    </button>
                    {!isPrimary && (
                      <button
                        className="button secondary"
                        onClick={() => change(card.id, 'primary', 'Carte principale mise à jour.')}
                      >
                        <Star size={15} /> {translate('Définir comme principale')}
                      </button>
                    )}
                  </>
                )}
                {!count && (
                  <button
                    className="icon-button"
                    aria-label={translate('Supprimer ') + card.name}
                    title={translate('Supprimer')}
                    onClick={() => setRemoving(card)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {!data.cards.length && (
        <p className="panel muted">
          {translate(
            'Vous n’avez encore aucune carte. Ajoutez une carte fictive pour associer vos paiements.',
          )}
        </p>
      )}
      {draft && <CardEditor card={draft} onClose={() => setDraft(null)} onSave={saveCard} />}
      {removing && (
        <Confirm
          title={translate('Supprimer cette carte ?')}
          text={translate('La carte « {name} » sera supprimée.', { name: removing.name })}
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            if (change(removing.id, 'delete', 'Carte supprimée.')) setRemoving(null)
          }}
        />
      )}
    </>
  )
}
