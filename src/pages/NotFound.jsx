import { Link } from 'react-router-dom'
import { PageTitle } from '../components/common/PageTitle.jsx'

export default function NotFound() {
  return (
    <PageTitle
      title="Page introuvable"
      text="L’adresse demandée ne correspond à aucune page."
      actions={
        <Link className="button primary" to="/">
          Retour au tableau de bord
        </Link>
      }
    />
  )
}
