import { describe, expect, it } from 'vitest'
import { buildPrompt } from './prompt'
import { GenerateRequestSchema } from './schemas'

describe('summary support', () => {
  it('accepts an optional summary and preserves required fields', () => {
    expect(GenerateRequestSchema.safeParse({
      storyTitle: 'Checkout',
      acceptanceCriteria: 'User can checkout'
    }).success).toBe(true)

    expect(GenerateRequestSchema.safeParse({
      storyTitle: 'Checkout',
      summary: 'A focused checkout story',
      acceptanceCriteria: 'User can checkout'
    }).success).toBe(true)
  })

  it('adds a Summary section when summary is provided', () => {
    const prompt = buildPrompt({
      storyTitle: 'Checkout',
      summary: 'A focused checkout story',
      acceptanceCriteria: 'User can checkout'
    })

    expect(prompt).toContain('Summary:\nA focused checkout story')
  })

  it('omits the Summary section when summary is empty or whitespace', () => {
    for (const summary of [undefined, '', '   ']) {
      const prompt = buildPrompt({
        storyTitle: 'Checkout',
        summary,
        acceptanceCriteria: 'User can checkout'
      })
      expect(prompt).not.toContain('Summary:')
    }
  })

  it('still validates old request fields without summary', () => {
    const result = GenerateRequestSchema.safeParse({
      storyTitle: 'Login',
      description: 'Existing login flow',
      acceptanceCriteria: 'Valid credentials succeed',
      additionalInfo: 'Security notes'
    })

    expect(result.success).toBe(true)
  })
})
