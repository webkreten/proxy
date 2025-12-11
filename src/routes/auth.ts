import { Elysia } from 'elysia'
import tokenService from '../services/token'
import type { LoginRequest, RefreshRequest, RevokeRequest } from '../types/auth'
import { runService } from '../utils'

export default function authRoutes(app: Elysia) {
  app.post(
    '/auth/login',
    async ({ body }) => {
      const b = body as Partial<LoginRequest>
      if (!b.username || !b.password || !b.institute_code)
        return {
          error: 'invalid_request',
          error_description: 'username, password and institute_code required',
        }
      return await runService(() =>
        tokenService.login({
          username: b.username!,
          password: b.password!,
          institute_code: b.institute_code!,
        } as LoginRequest)
      )
    },
    {
      detail: {
        tags: ['auth'],
        summary: 'Login to eKreta',
        description:
          'Authenticate with eKreta system and receive access and refresh tokens. Use the institute code (e.g., klik000000000) for your school.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password', 'institute_code'],
                properties: {
                  username: { type: 'string', description: 'Student username' },
                  password: { type: 'string', description: 'Student password' },
                  institute_code: {
                    type: 'string',
                    description: 'School institute code (e.g., klik000000000)',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    access_token: {
                      type: 'string',
                      description: 'JWT access token for API requests',
                    },
                    refresh_token: { type: 'string', description: 'Token to refresh access token' },
                    token_type: { type: 'string', description: 'Token type (Bearer)' },
                    expires_in: { type: 'number', description: 'Token expiry time in seconds' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid request - missing required fields' },
          401: { description: 'Invalid credentials' },
          500: { description: 'Internal server error' },
        },
      },
    }
  )

  app.post(
    '/auth/refresh',
    async ({ body }) => {
      const b = body as Partial<RefreshRequest>
      if (!b.refresh_token || !b.institute_code)
        return {
          error: 'invalid_request',
          error_description: 'refresh_token and institute_code required',
        }
      return await runService(() =>
        tokenService.refresh({
          refresh_token: b.refresh_token!,
          institute_code: b.institute_code!,
        } as RefreshRequest)
      )
    },
    {
      detail: {
        tags: ['auth'],
        summary: 'Refresh access token',
        description:
          'Get a new access token using a refresh token when the current access token expires.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token', 'institute_code'],
                properties: {
                  refresh_token: { type: 'string', description: 'The refresh token from login' },
                  institute_code: { type: 'string', description: 'School institute code' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Token refreshed successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    access_token: { type: 'string' },
                    refresh_token: { type: 'string' },
                    token_type: { type: 'string' },
                    expires_in: { type: 'number' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid request' },
          500: { description: 'Internal server error' },
        },
      },
    }
  )

  app.post(
    '/auth/logout',
    async ({ body }) => {
      const b = body as Partial<RevokeRequest>
      if (!b.token) return { error: 'invalid_request', error_description: 'token required' }
      const res = await tokenService.revoke({ token: b.token } as RevokeRequest)
      if (!res.ok)
        return new Response(JSON.stringify({ error: 'revocation_failed', message: res.text }), {
          status: res.status,
          headers: { 'Content-Type': 'application/json' },
        })
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    },
    {
      detail: {
        tags: ['auth'],
        summary: 'Logout',
        description: 'Revoke an access or refresh token to log out from the system.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: {
                  token: { type: 'string', description: 'Access or refresh token to revoke' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token revoked successfully' },
          400: { description: 'Invalid request - token required' },
          500: { description: 'Revocation failed' },
        },
      },
    }
  )

  app.post(
    '/auth/revoke',
    async ({ body }) => {
      const r = body as RevokeRequest
      if (!r?.token) return { error: 'invalid_request', error_description: 'token required' }
      const res = await tokenService.revoke(r)
      if (!res.ok) return { error: 'revocation_failed', status: res.status, message: res.text }
      return { success: true }
    },
    {
      detail: {
        tags: ['auth'],
        summary: 'Revoke token',
        description:
          'Revoke an access or refresh token. Similar to logout but with more detailed error responses.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: {
                  token: { type: 'string', description: 'Token to revoke' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token revoked successfully' },
          400: { description: 'Invalid request' },
        },
      },
    }
  )
}
