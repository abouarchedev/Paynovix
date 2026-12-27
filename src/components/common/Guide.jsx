import { translate } from '../../i18n/language.js'
import { Link } from 'react-router-dom'
import { Modal } from './Modal.jsx'

export function Guide({ onClose }) {
  return (
    <Modal title={translate('Premiers pas avec Paynovix')} onClose={onClose}>
      <ol className="guide-list">
        <li>
          {translate('Vérifiez le solde initial dans les paramètres ou sur le tableau de bord.')}
        </li>
        <li>
          <Link to="/transactions" onClick={onClose}>
            {translate('Ajoutez une transaction')}
          </Link>{' '}
          {translate('en choisissant son type, son montant et sa catégorie.')}
        </li>
        <li>
          <Link to="/budgets" onClick={onClose}>
            {translate('Préparez un budget')}
          </Link>{' '}
          {translate('pour suivre les dépenses du mois.')}
        </li>
        <li>
          <Link to="/planification" onClick={onClose}>
            {translate('Planifiez vos objectifs et abonnements')}
          </Link>{' '}
          {translate('et créez vos comptes financiers si besoin.')}
        </li>
        <li>
          <Link to="/rapports" onClick={onClose}>
            {translate('Consultez les rapports')}
          </Link>{' '}
          {translate('pour analyser vos mouvements.')}
        </li>
        <li>
          <Link to="/parametres" onClick={onClose}>
            {translate('Exportez une sauvegarde JSON')}
          </Link>{' '}
          {translate('pour conserver vos données sur votre appareil.')}
        </li>
      </ol>
      <button className="button primary" onClick={onClose}>
        {translate('Compris')}
      </button>
    </Modal>
  )
}
