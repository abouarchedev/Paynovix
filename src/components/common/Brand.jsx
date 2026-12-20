import logoUrl from '../../assets/paynovix.svg'

export function Brand({ compact = false }) {
  return (
    <span className={'brand' + (compact ? ' brand-compact' : '')}>
      <img src={logoUrl} alt="" width={compact ? 24 : 35} height={compact ? 24 : 35} />
      <span className="brand-word">
        Pay<span>novix</span>
      </span>
    </span>
  )
}
