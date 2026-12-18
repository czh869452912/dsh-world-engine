import { assetId, type Project } from './model.js'
export type Asset = Project['assets'][number]
export const mediaTypes = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/ogg': 'audio',
  'video/mp4': 'video',
  'video/webm': 'video'
} as const
export const mediaLimit = 8 * 1024 * 1024
const aliases: Record<string, keyof typeof mediaTypes> = {
  'audio/x-wav': 'audio/wav',
  'audio/wave': 'audio/wav',
  'audio/mp3': 'audio/mpeg',
  'image/jpg': 'image/jpeg',
  'application/ogg': 'audio/ogg'
}
const extensions: Record<string, keyof typeof mediaTypes> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  webm: 'video/webm'
}
export const acceptMedia = [
  ...Object.keys(mediaTypes),
  ...Object.keys(extensions).map((ext) => '.' + ext)
].join(',')
// File.type can be empty or OS-specific. The host still checks the bytes.
export function mediaMime(file: { type: string; name: string }) {
  const type = file.type.toLowerCase()
  if (Object.hasOwn(mediaTypes, type)) return type as keyof typeof mediaTypes
  if (Object.hasOwn(aliases, type)) return aliases[type]
  if (type && type !== 'application/octet-stream') return
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext && Object.hasOwn(extensions, ext)) return extensions[ext]
}
export const localUri = /^world-media:([0-9a-f]{64})$/
export const assetTarget = (l: NonNullable<Asset['links']>[number]) =>
  (l.kind === 'person' ? 'character' : l.kind) + ':' + l.id

export function attachments(assets: Asset[], ref: string) {
  return assets
    .flatMap((asset, i) =>
      asset.links?.some((l) => assetTarget(l) === ref) ? [{ ...asset, key: assetId(asset, i) }] : []
    )
    .reverse()
}
