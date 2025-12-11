import { generateNonce } from './utils'
import type { Nonce } from '../types/auth'

export async function getNonce(): Promise<Nonce> {
  return generateNonce()
}

export default { getNonce }
