import { Link } from 'react-router-dom'
import { Modal } from './Modal.jsx'

export function Guide({ onClose }) {
  return (
    <Modal title="Premiers pas avec Paynovix" onClose={onClose}>
      <ol className="guide-list">
        <li>Vérifiez le solde initial dans les paramètres ou sur le tableau de bord.</li>
        <li>
          <Link to="/transactions" onClick={onClose}>
            Ajoutez une transaction
          </Link>{' '}
          en choisissant son type, son montant et sa catégorie.
        </li>
        <li>
          <Link to="/budgets" onClick={onClose}>
            Préparez un budget
          </Link>{' '}
          pour suivre les dépenses du mois.
        </li>
        <li>
          <Link to="/planification" onClick={onClose}>
            Planifiez vos objectifs et abonnements
          </Link>{' '}
          et créez vos comptes financiers si besoin.
        </li>
        <li>
          <Link to="/rapports" onClick={onClose}>
            Consultez les rapports
          </Link>{' '}
          pour analyser vos mouvements.
        </li>
        <li>
          <Link to="/parametres" onClick={onClose}>
            Exportez une sauvegarde JSON
          </Link>{' '}
          pour conserver vos données sur votre appareil.
        </li>
      </ol>
      <button className="button primary" onClick={onClose}>
        Compris
      </button>
    </Modal>
  )
}
