import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { chatHandler } from './controllers/chatController'

dotenv.config()

export const prisma = new PrismaClient()

const app = express()
const PORT = process.env.PORT || 3001

function configureMiddleware(app: express.Application) {
  app.use(helmet())
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }))
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
}

async function healthCheck(req: Request, res: Response) {
  try {
    await prisma.$queryRaw`SELECT 1`
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'knowledge-board-backend',
      version: '0.1.0',
      database: 'connected',
      environment: process.env.NODE_ENV || 'development'
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'knowledge-board-backend',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

function rootEndpoint(req: Request, res: Response) {
  res.json({
    message: 'Knowledge-Board API',
    version: '0.1.0',
    architecture: 'Professor + Functional Sub-agents',
    docs: '/api/docs'
  })
}

function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error('Error:', err)
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
    timestamp: new Date().toISOString()
  })
}

function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    timestamp: new Date().toISOString()
  })
}

async function gracefulShutdown(server: any) {
  console.log('Shutting down gracefully...')
  server.close(async () => {
    await prisma.$disconnect()
    console.log('Server closed, database disconnected')
    process.exit(0)
  })
}

configureMiddleware(app)
app.get('/api/health', healthCheck)
app.get('/', rootEndpoint)
app.post('/api/chat', chatHandler)
app.use(errorHandler)
app.use(notFoundHandler)

export default app

if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Knowledge-Board backend running on port ${PORT}`)
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`)
    console.log(`🔍 Health check: http://localhost:${PORT}/api/health`)
  })

  process.on('SIGTERM', () => gracefulShutdown(server))
  process.on('SIGINT', () => gracefulShutdown(server))
}

