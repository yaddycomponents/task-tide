import { requestGoRest } from './client'

export function verifyToken(token: string): Promise<void> {
  return requestGoRest('/tasks?page%5Bsize%5D=1', { token, response: 'none' })
}
