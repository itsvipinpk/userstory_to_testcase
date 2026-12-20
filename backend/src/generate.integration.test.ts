import express from 'express'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateRouter } from './routes/generate'

vi.mock('./llm/groqClient', () => ({
  GroqClient: class {
    async generateTests(_systemPrompt: string, userPrompt: string) {
      return {
        content: JSON.stringify({
          cases: [{
            id: 'TC-001',
            title: 'Valid request',
            steps: ['Submit the story'],
            expectedResult: 'Test cases are generated',
            category: 'Positive'
          }],
          promptTokens: 10,
          completionTokens: 20
        }),
        model: 'test-model',
        promptTokens: 10,
        completionTokens: 20
      }
    }
  }
}))

function createApp() {
  const app = express()
  app.use(express.json())
  app.use('/api/generate-tests', generateRouter)
  return app
}

describe('POST /api/generate-tests summary integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('accepts a request with summary', async () => {
    const response = await request(createApp())
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Checkout',
        summary: 'Guest and registered checkout',
        acceptanceCriteria: 'User can complete checkout'
      })

    expect(response.status).toBe(200)
    expect(response.body.model).toBe('test-model')
  })

  it('accepts a request without summary and keeps old fields working', async () => {
    const response = await request(createApp())
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Login',
        description: 'Existing login flow',
        acceptanceCriteria: 'Valid credentials succeed',
        additionalInfo: 'Security requirements'
      })

    expect(response.status).toBe(200)
    expect(response.body.cases).toHaveLength(1)
  })

  it('still rejects requests missing required existing fields', async () => {
    const response = await request(createApp())
      .post('/api/generate-tests')
      .send({ summary: 'Optional summary only' })

    expect(response.status).toBe(400)
  })
})
