import { describe, it, expect, beforeEach } from 'vitest'
import { ProfessorAgent } from '../../../agents/professor'
import { CanvasAgent } from '../../../agents/canvas'
import { ToolRegistry } from '../../../services/ToolRegistry'
import { renderLatexTool } from '../../../tools/renderLatex'
import { AgentType, Level } from '@prisma/client'
import type { AgentContext } from '../../../types/agent'

describe('Professor Agent', () => {
  let professorAgent: ProfessorAgent
  let canvasAgent: CanvasAgent
  let toolRegistry: ToolRegistry
  let mockContext: AgentContext

  beforeEach(() => {
    toolRegistry = new ToolRegistry()
    toolRegistry.register(renderLatexTool)
    
    canvasAgent = new CanvasAgent({ toolRegistry })
    professorAgent = new ProfessorAgent({ canvasAgent })

    mockContext = {
      sessionId: 'test-session',
      userId: 'test-user',
      userLevel: Level.INTERMEDIATE,
      conversationHistory: [],
      toolInvocations: []
    }
  })

  describe('initialization', () => {
    it('should initialize with canvas agent', () => {
      expect(professorAgent).toBeDefined()
    })

    it('should accept custom system prompt', () => {
      const customProfessor = new ProfessorAgent({
        canvasAgent,
        systemPrompt: 'Custom prompt'
      })
      expect(customProfessor).toBeDefined()
    })
  })

  describe('processQuestion', () => {
    it('should process a simple question', async () => {
      const question = 'What is algebra?'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response).toBeDefined()
      expect(response.agentType).toBe(AgentType.PROFESSOR)
      expect(response.content).toBeDefined()
      expect(response.content.length).toBeGreaterThan(0)
    })

    it('should invoke Canvas agent for visualization requests', async () => {
      const question = 'Show me the quadratic formula'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.toolCalls).toBeDefined()
      expect(response.toolCalls?.length).toBeGreaterThan(0)
      expect(response.toolCalls?.[0].toolName).toBe('render_latex')
    })

    it('should extract LaTeX from backticks and render', async () => {
      const question = 'Explain this equation: `E = mc^2`'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.toolCalls).toBeDefined()
      const toolCall = response.toolCalls?.find(tc => tc.toolName === 'render_latex')
      expect(toolCall).toBeDefined()
    })

    it('should adapt response to beginner level', async () => {
      const beginnerContext = { ...mockContext, userLevel: Level.BEGINNER }
      const question = 'What is calculus?'
      const response = await professorAgent.processQuestion(beginnerContext, question)

      expect(response.content).toContain('basics')
    })

    it('should adapt response to expert level', async () => {
      const expertContext = { ...mockContext, userLevel: Level.EXPERT }
      const question = 'Explain differential equations'
      const response = await professorAgent.processQuestion(expertContext, question)

      expect(response.content).toBeDefined()
    })

    it('should handle questions without visualization needs', async () => {
      const question = 'What is mathematics?'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.content).toBeDefined()
      expect(response.agentType).toBe(AgentType.PROFESSOR)
    })

    it('should synthesize response with Canvas output', async () => {
      const question = 'Show me the Pythagorean theorem'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.content).toBeDefined()
      expect(response.content.length).toBeGreaterThan(50)
    })

    it('should calculate total cost including sub-agents', async () => {
      const question = 'Display the equation `x^2 + y^2 = r^2`'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.cost).toBeGreaterThan(0)
      expect(typeof response.cost).toBe('number')
    })

    it('should include timestamp', async () => {
      const question = 'What is physics?'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.timestamp).toBeInstanceOf(Date)
    })

    it('should handle Canvas agent errors gracefully', async () => {
      const badCanvasAgent = {
        execute: async () => {
          throw new Error('Canvas failed')
        },
        getAvailableTools: () => []
      } as any

      const faultyProfessor = new ProfessorAgent({ canvasAgent: badCanvasAgent })
      const question = 'Show equation `x = 1`'
      const response = await faultyProfessor.processQuestion(mockContext, question)

      expect(response).toBeDefined()
      expect(response.content).toBeDefined()
    })

    it('should recognize math topics', async () => {
      const question = 'Explain the derivative of x^2'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.content).toContain('Calculus')
    })

    it('should recognize physics topics', async () => {
      const question = 'Show me Maxwell equations'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.content).toContain('Physics')
    })

    it('should provide follow-up prompts', async () => {
      const question = 'What is algebra?'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.content.toLowerCase()).toContain('question')
    })

    it('should aggregate tokens from sub-agents', async () => {
      const question = 'Display `f(x) = x^2`'
      const response = await professorAgent.processQuestion(mockContext, question)

      expect(response.tokens.total).toBeGreaterThan(0)
      expect(response.tokens.prompt).toBeGreaterThan(0)
      expect(response.tokens.completion).toBeGreaterThan(0)
      expect(response.tokens.total).toBe(response.tokens.prompt + response.tokens.completion)
    })
  })
})
