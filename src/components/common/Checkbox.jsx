import { Check } from 'lucide-react'

export function Checkbox({ children, ...inputProps }) {
  return (
    <label className="custom-checkbox">
      <span className="checkbox-control">
        <input {...inputProps} type="checkbox" />
        <Check size={12} strokeWidth={2.8} aria-hidden="true" />
      </span>
      <span>{children}</span>
    </label>
  )
}
