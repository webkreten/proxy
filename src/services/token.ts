import { defaultHeaders, formEncode, IDP_BASE, generateNonce } from './utils'
import { EKRETA } from '../config'
import type { LoginRequest, TokenResponse, RefreshRequest, RevokeRequest } from '../types/auth'
import { UpstreamError } from '../types/errors'
import { parse } from 'node-html-parser'

async function doTokenRequest(payload: Record<string, any>): Promise<TokenResponse> {
  const res = await fetch(`${IDP_BASE}/connect/token`, {
    method: 'POST',
    headers: {
      ...defaultHeaders,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formEncode(payload),
  })

  const text = await res.text()
  let parsed: any
  try {
    parsed = JSON.parse(text)
  } catch {
    parsed = text
  }

  if (!res.ok) throw new UpstreamError(res.status, parsed)

  return (typeof parsed === 'object' ? parsed : { access_token: parsed }) as TokenResponse
}

export async function login(body: LoginRequest): Promise<TokenResponse> {
  try {
    const authParams = new URLSearchParams({
      prompt: 'login',
      nonce: generateNonce(),
      response_type: 'code',
      code_challenge_method: 'S256',
      scope:
        'openid email offline_access kreta-ellenorzo-webapi.public kreta-eugyintezes-webapi.public kreta-fileservice-webapi.public kreta-mobile-global-webapi.public kreta-dkt-webapi.public kreta-ier-webapi.public',
      code_challenge: EKRETA.CODE_CHALLENGE,
      redirect_uri: EKRETA.REDIRECT_URI,
      client_id: EKRETA.CLIENT_ID,
      state: EKRETA.STATE,
      suppressed_prompt: 'login',
    })
    const returnUrl = `/connect/authorize/callback?${authParams.toString()}`

    const loginPageRes = await fetch(
      `${IDP_BASE}/Account/Login?ReturnUrl=${encodeURIComponent(returnUrl)}`,
      { headers: defaultHeaders }
    )

    const root = parse(await loginPageRes.text())
    const csrfToken = root
      .querySelector('input[name="__RequestVerificationToken"]')
      ?.getAttribute('value')
    if (!csrfToken) throw new Error('Failed to extract CSRF token')

    const pageCookies = (loginPageRes.headers.getSetCookie?.() || [])
      .map(c => c.split(';')[0])
      .join('; ')

    const loginRes = await fetch(`${IDP_BASE}/account/login`, {
      method: 'POST',
      headers: {
        ...defaultHeaders,
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(pageCookies && { Cookie: pageCookies }),
      },
      body: formEncode({
        ReturnUrl: returnUrl,
        IsTemporaryLogin: false,
        UserName: body.username,
        Password: body.password,
        InstituteCode: body.institute_code,
        loginType: 'InstituteLogin',
        __RequestVerificationToken: csrfToken,
      }),
      redirect: 'manual',
    })

    if (loginRes.status !== 200) {
      throw new UpstreamError(loginRes.status, (await loginRes.text()) || 'Login failed')
    }

    const loginCookies = (loginRes.headers.getSetCookie?.() || []).join('; ')

    const callbackRes = await fetch(
      `${IDP_BASE}/connect/authorize/callback?${authParams.toString()}`,
      {
        headers: { ...defaultHeaders, ...(loginCookies && { Cookie: loginCookies }) },
        redirect: 'manual',
      }
    )

    const location = callbackRes.headers.get('location')
    if (!location) throw new Error('No authorization redirect')

    const code = location.match(/[?&]code=([^&]+)/)?.[1]
    if (!code) throw new Error('No authorization code in redirect')

    return await doTokenRequest({
      code,
      code_verifier: EKRETA.CODE_VERIFIER,
      redirect_uri: EKRETA.REDIRECT_URI,
      client_id: EKRETA.CLIENT_ID,
      grant_type: 'authorization_code',
    })
  } catch (err: any) {
    if (err instanceof UpstreamError) throw err
    throw new Error(`Login failed: ${err.message || err}`)
  }
}

export async function refresh(body: RefreshRequest): Promise<TokenResponse> {
  const payload = {
    institute_code: body.institute_code,
    refresh_token: body.refresh_token,
    grant_type: 'refresh_token',
    client_id: EKRETA.CLIENT_ID,
  }

  return doTokenRequest(payload)
}

export async function revoke(
  body: RevokeRequest
): Promise<{ ok: boolean; status: number; text?: string }> {
  const url = `${IDP_BASE}/connect/revocation`
  const payload = {
    token: body.token,
    client_id: EKRETA.CLIENT_ID,
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...defaultHeaders,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formEncode(payload),
  })

  const text = await res.text().catch(() => '')
  return { ok: res.ok, status: res.status, text }
}

export default { login, refresh, revoke }
