import { createHash } from 'node:crypto'

export const digest = (payload: unknown) => createHash('sha256').update(JSON.stringify(payload)).digest('hex')
