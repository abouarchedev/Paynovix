export const avatarChoices = {
  initials: 'Initiales',
  person: 'Profil',
  smile: 'Visage souriant',
  abstract: 'Forme abstraite',
  bot: 'Robot',
  cat: 'Chat',
  fox: 'Renard',
  gaming: 'Jeux vidéo',
  code: 'Code',
}
export const avatarColors = {
  blue: '#185bb8',
  teal: '#08786d',
  violet: '#6542aa',
  rose: '#a83e64',
  slate: '#465975',
  gold: '#916012',
}
export const defaultAvatar = { kind: 'initials', color: 'blue', photo: '' }
export const validAvatar = (avatar) =>
  Boolean(
    avatar &&
      Object.hasOwn(avatarChoices, avatar.kind) &&
      Object.hasOwn(avatarColors, avatar.color) &&
      typeof avatar.photo === 'string' &&
      (avatar.photo === '' ||
        (avatar.photo.length <= 140000 &&
          /^data:image\/(webp|jpeg|png);base64,[a-z0-9+/]+={0,2}$/i.test(avatar.photo))),
  )
