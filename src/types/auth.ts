export interface TokenResponse {
  access_token?: string
  id_token?: string
  refresh_token?: string
  expires_in?: number
  token_type?: string
  scope?: string
  error?: string
  error_description?: string
}

export interface LoginRequest {
  username: string
  password: string
  institute_code: string
}

export interface RefreshRequest {
  institute_code: string
  refresh_token: string
}

export interface RevokeRequest {
  token: string
}

export type Nonce = string
