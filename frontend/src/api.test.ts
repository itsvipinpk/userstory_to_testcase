import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateTests } from './api'

describe('generateTests summary request', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('forwards an optional summary in the POST body', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ cases: [], promptTokens: 0, completionTokens: 0 })
    })
    vi.stubGlobal('fetch', fetchMock)

    await generateTests({
      storyTitle: 'Checkout',
      summary: 'Guest checkout',
      acceptanceCriteria: 'Checkout succeeds'
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(String(init?.body))).toMatchObject({
      storyTitle: 'Checkout',
      summary: 'Guest checkout',
      acceptanceCriteria: 'Checkout succeeds'
    })
  })

  it('does not prevent old request shapes from being sent', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ cases: [], promptTokens: 0, completionTokens: 0 })
    })
    vi.stubGlobal('fetch', fetchMock)

    await generateTests({
      storyTitle: 'Login',
      description: 'Existing login',
      acceptanceCriteria: 'Valid credentials succeed',
      additionalInfo: 'Security'
    })

    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(String(init?.body))).not.toHaveProperty('summary')
  })
})
