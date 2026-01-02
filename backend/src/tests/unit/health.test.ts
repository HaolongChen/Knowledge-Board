import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app, { prisma } from '../../index'

describe('Health Check Endpoint', () => {
  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('should return 200 and healthy status when database is connected', async () => {
    const response = await request(app).get('/api/health')
    
    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('status', 'healthy')
    expect(response.body).toHaveProperty('service', 'knowledge-board-backend')
    expect(response.body).toHaveProperty('version', '0.1.0')
    expect(response.body).toHaveProperty('database', 'connected')
    expect(response.body).toHaveProperty('timestamp')
  })

  it('should return service information on root endpoint', async () => {
    const response = await request(app).get('/')
    
    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('message', 'Knowledge-Board API')
    expect(response.body).toHaveProperty('version', '0.1.0')
    expect(response.body).toHaveProperty('architecture', 'Professor + Functional Sub-agents')
  })

  it('should return 404 for unknown endpoints', async () => {
    const response = await request(app).get('/api/unknown')
    
    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty('error', 'Not Found')
  })
})
