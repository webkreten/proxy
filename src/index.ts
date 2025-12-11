import { Elysia } from 'elysia'
import { openapi } from '@elysiajs/openapi'
import { cors } from '@elysiajs/cors'
import authRoutes from './routes/auth'
import studentRoutes from './routes/student'
import config from './config'

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000

const CORS_ALLOWED = process.env.CORS_ALLOWED || ''
const allowedOrigins = CORS_ALLOWED.split(',')
  .map(s => s.trim())
  .filter(Boolean)

const app = new Elysia()
  .use(
    cors({
      origin: (origin: string | undefined) => {
        if (allowedOrigins.length === 0) return true
        if (allowedOrigins.includes('*')) return true
        if (!origin) return false
        return allowedOrigins.includes(origin)
      },
    })
  )
  .use(
    openapi({
      documentation: {
        info: {
          title: 'webkreten-proxy',
          version: '1.0.0',
          description: 'proxy',
        },
        tags: [
          { name: 'auth', description: 'Authentication endpoints' },
          { name: 'student', description: 'Student endpoints (needs authentication)' },
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
              description: 'Enter the access token from /auth/login',
            },
          },
        },
      },
    })
  )

authRoutes(app)
studentRoutes(app)

app.get('/', () => ({ ok: true, service: 'webkreten-proxy' }), {
  detail: {
    tags: ['general'],
    summary: 'Health check',
    description: 'Check if the API is running',
  },
})

app.listen(PORT)

console.log(`webkreten-proxy running on port ${PORT}`)
console.log(`OpenAPI documentation available at http://localhost:${PORT}/openapi`)
