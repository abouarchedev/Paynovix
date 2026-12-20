import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Car,
  Coffee,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  House,
  Plane,
  Receipt,
  Repeat,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react'

const categoryIcons = {
  shopping: ShoppingCart,
  car: Car,
  bag: ShoppingBag,
  receipt: Receipt,
  heart: Heart,
  book: GraduationCap,
  game: Gamepad2,
  home: House,
  repeat: Repeat,
  coffee: Coffee,
  plane: Plane,
  wallet: Wallet,
  briefcase: BriefcaseBusiness,
  gift: Gift,
}
export function CategoryIcon({ category, type, size = 18 }) {
  const Icon = categoryIcons[category?.icon] || (type === 'income' ? ArrowDownLeft : ArrowUpRight)
  const color = category?.color || '#2563eb'
  return (
    <span className="category-icon" style={{ '--icon-color': color }}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
    </span>
  )
}
