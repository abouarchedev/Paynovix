import { translate } from '../../i18n/language.js'
import { Empty } from '../common/Empty.jsx'

export function ChartEmpty({
  text = translate('Les transactions enregistrées alimentent ce graphique.'),
} = {}) {
  return <Empty title={translate('Aucun mouvement sur cette période')} text={text} />
}
