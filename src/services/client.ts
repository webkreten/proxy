import { MOBILE_API_BASE, apiHeaders } from './utils'

interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  endpoint: string
  accessToken: string
  instituteCode: string
  params?: Record<string, string>
  body?: any
}

export default async function makeRequest(options: RequestOptions): Promise<any> {
  const url = MOBILE_API_BASE.replace('{institute_code}', options.instituteCode) + options.endpoint
  const params = new URLSearchParams(
    Object.fromEntries(
      Object.entries(options.params || {}).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
      )
    )
  )
  const fullUrl = params.toString() ? `${url}?${params}` : url

  const res = await fetch(fullUrl, {
    method: options.method,
    headers: {
      ...apiHeaders(options.accessToken),
      ...(options.body && { 'Content-Type': 'application/json' }),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (!res.ok) throw new Error(`API error: ${res.status} ${await res.text()}`)

  const text = await res.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
