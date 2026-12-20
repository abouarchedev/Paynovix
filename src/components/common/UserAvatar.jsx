import { Bot, Cat, CircleUserRound, CodeXml, Gamepad2, Shapes, Smile } from 'lucide-react'
import { avatarColors, defaultAvatar } from '../../data/avatars.js'

const icons = {
  person: CircleUserRound,
  smile: Smile,
  abstract: Shapes,
  bot: Bot,
  cat: Cat,
  code: CodeXml,
  gaming: Gamepad2,
}
export function UserAvatar({ name, avatar = defaultAvatar, large = false }) {
  const Icon = icons[avatar.kind]
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toLocaleUpperCase('fr-MA')
  return (
    <span
      className={'avatar user-avatar' + (large ? ' user-avatar-large' : '')}
      style={{ '--avatar-color': avatarColors[avatar.color] }}
      aria-hidden="true"
    >
      {avatar.photo ? (
        <img src={avatar.photo} alt="" />
      ) : Icon ? (
        <Icon size={large ? 30 : 17} />
      ) : avatar.kind === 'fox' ? (
        '🦊'
      ) : (
        initials
      )}
    </span>
  )
}
