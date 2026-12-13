import { Link } from 'react-router-dom'
import { Empty } from '../components/common/Empty.jsx'

export default function NotFound(){return <Empty title="Page introuvable" action={<Link className="button primary" to="/">Retour au tableau de bord</Link>}/>}
