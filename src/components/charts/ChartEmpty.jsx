import { Empty } from '../common/Empty.jsx'

export function ChartEmpty({
  text = 'Les transactions enregistrées alimentent ce graphique.',
} = {}) {
  return <Empty title="Aucun mouvement sur cette période" text={text} />
}
