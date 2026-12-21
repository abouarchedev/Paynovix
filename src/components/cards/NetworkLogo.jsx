import { CreditCard } from 'lucide-react'
import visa from '../../assets/networks/visa.svg'
import mastercard from '../../assets/networks/mastercard.svg'
import amex from '../../assets/networks/american-express.svg'
import unionpay from '../../assets/networks/unionpay.svg'
import discover from '../../assets/networks/discover.svg'
import jcb from '../../assets/networks/jcb.svg'
import diners from '../../assets/networks/diners.svg'
import paynovix from '../../assets/paynovix.svg'
import visaMark from '../../assets/networks/marks/visa.svg'
import mastercardMark from '../../assets/networks/marks/mastercard.svg'
import amexMark from '../../assets/networks/marks/amex.svg'
import unionpayMark from '../../assets/networks/marks/unionpay.svg'
import discoverMark from '../../assets/networks/marks/discover.svg'
import discoverLightMark from '../../assets/networks/marks/discover-light.svg'
import jcbMark from '../../assets/networks/marks/jcb.svg'
import dinersMark from '../../assets/networks/marks/diners.svg'
import paynovixMark from '../../assets/paynovix-mark.svg'

const logos = {
  Visa: visa,
  Mastercard: mastercard,
  'American Express': amex,
  UnionPay: unionpay,
  Discover: discover,
  JCB: jcb,
  'Diners Club': diners,
  Paynovix: paynovix,
}

const marks = {
  Visa: visaMark,
  Mastercard: mastercardMark,
  'American Express': amexMark,
  UnionPay: unionpayMark,
  Discover: discoverLightMark,
  JCB: jcbMark,
  'Diners Club': dinersMark,
  Paynovix: paynovixMark,
}

export function NetworkLogo({ network, decorative = false, cardFace = false, lightCard = false }) {
  let logo = cardFace ? marks[network] : logos[network]
  if (cardFace && lightCard && network === 'Discover') logo = discoverMark

  const variant = cardFace ? ' network-logo-face' : ''
  const nameClass = network === 'Paynovix' ? ' network-logo-paynovix' : ''
  const lightMark = !lightCard && ['Visa', 'American Express'].includes(network)
  const darkMark = lightCard && network === 'Paynovix'
  const contrast = cardFace && (lightMark || darkMark) ? ' network-logo-monochrome' : ''

  if (!logo) {
    return (
      <span
        className={'network-logo network-logo-other' + variant}
        aria-hidden={decorative || undefined}
      >
        <CreditCard size={22} aria-hidden="true" />
        {!decorative && <span className="visually-hidden">{network}</span>}
      </span>
    )
  }

  return (
    <span className={'network-logo' + variant + nameClass + contrast}>
      <img src={logo} alt={decorative ? '' : network} />
    </span>
  )
}
