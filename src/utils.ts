import { isUpstreamError } from './types/errors'

export function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export const badRequest = (body: any) => json(body, 400)
export const serverError = (body: any) => json(body, 500)

export function extractBearer(headers: Record<string, any> | undefined): string | null {
  if (!headers) return null
  const auth = (headers.authorization ?? headers.Authorization) as string | undefined
  if (!auth) return null
  return String(auth).replace(/^Bearer\s+/i, '')
}

export async function runService<T>(fn: () => Promise<T> | T) {
  try {
    return await Promise.resolve(fn())
  } catch (err: any) {
    if (isUpstreamError(err)) {
      const status = err.status ?? 502
      const body = err.body ?? { error: 'upstream_error', message: String(err.message || err) }
      return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({ error: 'internal_error', message: String(err?.message || err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

export default { json, badRequest, serverError, extractBearer, runService }
