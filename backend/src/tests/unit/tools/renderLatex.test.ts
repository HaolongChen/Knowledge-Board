import { describe, it, expect } from 'vitest'
import { renderLatexTool } from '../../../tools/renderLatex'
import { AgentType } from '@prisma/client'

describe('renderLatex Tool', () => {
  it('should have correct metadata', () => {
    expect(renderLatexTool.name).toBe('render_latex')
    expect(renderLatexTool.description).toContain('LaTeX')
    expect(renderLatexTool.agents).toContain(AgentType.CANVAS)
  })

  it('should have proper schema with required fields', () => {
    expect(renderLatexTool.schema.type).toBe('object')
    expect(renderLatexTool.schema.properties.content).toBeDefined()
    expect(renderLatexTool.schema.properties.content.type).toBe('string')
    expect(renderLatexTool.schema.properties.displayMode).toBeDefined()
    expect(renderLatexTool.schema.required).toContain('content')
  })

  it('should execute successfully with inline LaTeX', async () => {
    const result = await renderLatexTool.execute({
      content: 'E = mc^2',
      displayMode: false
    })

    expect(result.success).toBe(true)
    expect(result.data).toHaveProperty('type', 'latex')
    expect(result.data).toHaveProperty('content', 'E = mc^2')
    expect(result.data).toHaveProperty('displayMode', false)
  })

  it('should execute successfully with display mode LaTeX', async () => {
    const result = await renderLatexTool.execute({
      content: '\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}',
      displayMode: true
    })

    expect(result.success).toBe(true)
    expect(result.data).toHaveProperty('displayMode', true)
  })

  it('should handle missing displayMode with default false', async () => {
    const result = await renderLatexTool.execute({
      content: 'x^2 + y^2 = r^2'
    })

    expect(result.success).toBe(true)
    expect(result.data).toHaveProperty('displayMode', false)
  })

  it('should validate required content field', async () => {
    const result = await renderLatexTool.execute({
      displayMode: true
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('content')
  })

  it('should validate content is string', async () => {
    const result = await renderLatexTool.execute({
      content: 12345,
      displayMode: false
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('string')
  })

  it('should handle empty content string', async () => {
    const result = await renderLatexTool.execute({
      content: '',
      displayMode: false
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain('empty')
  })

  it('should preserve complex LaTeX syntax', async () => {
    const complexLatex = `\\begin{align}
      \\nabla \\times \\vec{E} &= -\\frac{\\partial \\vec{B}}{\\partial t} \\\\
      \\nabla \\times \\vec{B} &= \\mu_0 \\vec{J} + \\mu_0 \\epsilon_0 \\frac{\\partial \\vec{E}}{\\partial t}
    \\end{align}`

    const result = await renderLatexTool.execute({
      content: complexLatex,
      displayMode: true
    })

    expect(result.success).toBe(true)
    expect(result.data).toHaveProperty('content', complexLatex)
  })

  it('should return rendering instruction format', async () => {
    const result = await renderLatexTool.execute({
      content: 'f(x) = x^2',
      displayMode: false
    })

    expect(result.success).toBe(true)
    expect(result.data).toMatchObject({
      type: 'latex',
      content: expect.any(String),
      displayMode: expect.any(Boolean)
    })
  })
})
