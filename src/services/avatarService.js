import { validAvatar, defaultAvatar } from '../data/avatars.js'

export const photoTypes = ['image/png', 'image/jpeg', 'image/webp']

export async function prepareAvatar(file) {
  if (!photoTypes.includes(file.type) || file.size > 5_000_000)
    throw new Error('Choisissez une image PNG, JPEG ou WebP de 5 Mo maximum.')
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const header = String.fromCharCode(...bytes)
  const signatures = {
    'image/png': bytes[0] === 137 && header.slice(1, 8) === 'PNG\r\n\x1a\n',
    'image/jpeg': bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    'image/webp': header.startsWith('RIFF') && header.slice(8) === 'WEBP',
  }
  if (!signatures[file.type])
    throw new Error('Le format du fichier ne correspond pas à une image acceptée.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const { naturalWidth: w, naturalHeight: h } = image
    if (!w || !h || w * h > 40_000_000)
      throw new Error('Les dimensions de cette image sont trop grandes.')
    const side = Math.min(w, h)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Le navigateur ne peut pas préparer cette image.')
    context.drawImage(image, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 256, 256)
    const webp = canvas.toDataURL('image/webp', 0.78)
    const photo = webp.startsWith('data:image/webp;') ? webp : canvas.toDataURL('image/jpeg', 0.75)
    if (!validAvatar({ ...defaultAvatar, photo }))
      throw new Error('L’image préparée dépasse la taille autorisée.')
    return photo
  } catch (error) {
    if (error instanceof DOMException) throw new Error('Cette image est illisible.')
    throw error
  } finally {
    URL.revokeObjectURL(url)
  }
}
