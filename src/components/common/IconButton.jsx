export function IconButton({ icon: Icon, label, className = '', size = 18, ...props }) {
  return (
    <button type="button" className={'icon-button ' + className} aria-label={label} {...props}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}
