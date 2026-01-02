import { describe, it, expect, beforeEach } from 'vitest'
import { CanvasAgent } from '../../../agents/canvas'
import { ToolRegistry } from '../../../services/ToolRegistry'
import { renderLatexTool } from '../../../tools/renderLatex'
import { AgentType, Level } from '@prisma/client'
import type { AgentContext } from '../../../types/agent'

describe('Canvas Agent', () => {
  let agent: CanvasAgent
  let toolRegistry: ToolRegistry
  let mockContext: AgentContext

  beforeEach(() => {
    toolRegistry = new ToolRegistry()
    toolRegistry.register(renderLatexTool)
    
    agent = new CanvasAgent({ toolRegistry })

    mockContext = {
      sessionId: 'test-session',
      userId: 'test-user',
      userLevel: Level.INTERMEDIATE,
      conversationHistory: [],
      toolInvocations: []
    }
  })

  describe('initialization', () => {
    it('should initialize with tool registry', () => {
      expect(agent).toBeDefined()
    })

    it('should have access to Canvas tools', () => {
      const tools = agent.getAvailableTools()
      expect(tools).toBeDefined()
      expect(Array.isArray(tools)).toBe(true)
    })

    it('should include render_latex in available tools', () => {
      const tools = agent.getAvailableTools()
      const latexTool = tools.find(t => t.name === 'render_latex')
      expect(latexTool).toBeDefined()
    })

    it('should accept custom system prompt', () => {
      const customAgent = new CanvasAgent({
        toolRegistry,
        systemPrompt: 'Custom prompt'
      })
      expect(customAgent).toBeDefined()
    })
  })

  describe('execute', () => {
    it('should execute successfully with LaTeX instruction', async () => {
      const instruction = 'Render this equation: `E = mc^2`'
      const response = await agent.execute(mockContext, instruction)

      expect(response).toBeDefined()
      expect(response.agentType).toBe(AgentType.CANVAS)
      expect(response.content).toBeDefined()
      expect(response.tokens.total).toBeGreaterThan(0)
      expect(response.cost).toBeGreaterThan(0)
    })

    it('should call render_latex tool when equation requested', async () => {
      const instruction = 'Show me the quadratic formula'
      const response = await agent.execute(mockContext, instruction)

      expect(response.toolCalls).toBeDefined()
      expect(response.toolCalls?.length).toBeGreaterThan(0)
      expect(response.toolCalls?.[0].toolName).toBe('render_latex')
    })

    it('should extract LaTeX from backticks', async () => {
      const instruction = 'Render `x^2 + y^2 = r^2`'
      const response = await agent.execute(mockContext, instruction)

      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.args.content).toBe('x^2 + y^2 = r^2')
    })

    it('should use display mode when specified', async () => {
      const instruction = 'Display equation: `\\int_0^\\infty e^{-x} dx = 1`'
      const response = await agent.execute(mockContext, instruction)

      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.args.displayMode).toBe(true)
    })

    it('should handle formula keywords', async () => {
      const instruction = 'Show me the Pythagorean theorem'
      const response = await agent.execute(mockContext, instruction)

      expect(response.toolCalls).toBeDefined()
      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.args.content).toContain('a^2 + b^2 = c^2')
    })

    it('should provide helpful message when no specific visualization requested', async () => {
      const instruction = 'Hello'
      const response = await agent.execute(mockContext, instruction)

      expect(response.content).toContain('visualization')
    })

    it('should return success status in tool call result', async () => {
      const instruction = 'Render `f(x) = x^2`'
      const response = await agent.execute(mockContext, instruction)

      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.result?.success).toBe(true)
    })

    it('should handle tool execution errors gracefully', async () => {
      const instruction = 'Render equation: ``'
      const response = await agent.execute(mockContext, instruction)

      expect(response).toBeDefined()
      expect(response.content).toBeDefined()
    })

    it('should include timestamp in response', async () => {
      const instruction = 'Show equation `y = mx + b`'
      const response = await agent.execute(mockContext, instruction)

      expect(response.timestamp).toBeInstanceOf(Date)
    })

    it('should include cost calculation in response', async () => {
      const instruction = 'Render `\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}`'
      const response = await agent.execute(mockContext, instruction)

      expect(response.cost).toBeGreaterThan(0)
      expect(typeof response.cost).toBe('number')
    })
  })

  describe('tool integration', () => {
    it('should successfully execute render_latex tool', async () => {
      const instruction = 'Display the Maxwell equations'
      const response = await agent.execute(mockContext, instruction)

      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.result?.success).toBe(true)
      expect(toolCall?.result?.data).toBeDefined()
    })

    it('should include tool result data in response', async () => {
      const instruction = 'Show `E = mc^2`'
      const response = await agent.execute(mockContext, instruction)

      const toolCall = response.toolCalls?.[0]
      expect(toolCall?.result?.data).toHaveProperty('type', 'latex')
      expect(toolCall?.result?.data).toHaveProperty('content')
    })
  })
})
