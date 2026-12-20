import { CreditCard } from 'lucide-react'
import visa from '../../assets/networks/visa.svg'
import mastercard from '../../assets/networks/mastercard.svg'
import amex from '../../assets/networks/american-express.svg'
import unionpay from '../../assets/networks/unionpay.svg'
import discover from '../../assets/networks/discover.svg'
import jcb from '../../assets/networks/jcb.svg'
import diners from '../../assets/networks/diners.svg'
import paynovix from '../../assets/paynovix.svg'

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

export function NetworkLogo({ network, decorative = false }) {
  const logo = logos[network]

  if (!logo) {
    return (
      <span className="network-logo network-logo-other" aria-hidden={decorative || undefined}>
        <CreditCard size={22} aria-hidden="true" />
        {!decorative && <span className="visually-hidden">{network}</span>}
      </span>
    )
  }

  return (
    <span className={'network-logo' + (network === 'Paynovix' ? ' network-logo-paynovix' : '')}>
      <img src={logo} alt={decorative ? '' : network} />
    </span>
  )
}
