import { translate } from '../i18n/language.js'
import { Link } from 'react-router-dom'
import { PageTitle } from '../components/common/PageTitle.jsx'

export default function NotFound() {
  return (
    <PageTitle
      title={translate('Page introuvable')}
      text={translate('L’adresse demandée ne correspond à aucune page.')}
      actions={
        <Link className="button primary" to="/">
          {translate('Retour au tableau de bord')}
        </Link>
      }
    />
  )
}
