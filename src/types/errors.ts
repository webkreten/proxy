export class UpstreamError extends Error {
  status: number
  body?: any

  constructor(status: number, body?: any, message?: string) {
    super(message ?? (body ? JSON.stringify(body) : `Upstream error ${status}`))
    this.status = status
    this.body = body
  }
}

export function isUpstreamError(err: any): err is UpstreamError {
  return err instanceof UpstreamError || (err && typeof err.status === 'number')
}
