import { EKRETA } from '../config'

export const IDP_BASE = EKRETA.IDP_BASE
export const MOBILE_API_BASE = 'https://{institute_code}.e-kreta.hu/ellenorzo/v3/'
export const API_KEY = '21ff6c25-d1da-4a68-a811-c881a6057463'
export const USER_AGENT = 'hu.ekreta.tanulo/1.0.5/Android/0/0'

export const defaultHeaders: Record<string, string> = {
  'User-Agent': USER_AGENT,
}

export const apiHeaders = (token: string): Record<string, string> => ({
  'User-Agent': USER_AGENT,
  Authorization: `Bearer ${token}`,
  apiKey: API_KEY,
})

export function formEncode(obj: Record<string, any>): string {
  return Object.entries(obj)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')
}

export function generateNonce(): string {
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  return Buffer.from(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

export default { defaultHeaders, apiHeaders, formEncode, IDP_BASE, generateNonce }
