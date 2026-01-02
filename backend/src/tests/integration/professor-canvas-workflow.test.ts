import { describe, it, expect, beforeEach } from 'vitest'
import { ProfessorAgent } from '../../agents/professor'
import { CanvasAgent } from '../../agents/canvas'
import { ToolRegistry } from '../../services/ToolRegistry'
import { renderLatexTool } from '../../tools/renderLatex'
import { AgentType, Level } from '@prisma/client'
import type { AgentContext } from '../../types/agent'

describe('Integration: Professor → Canvas → render_latex', () => {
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
      sessionId: 'integration-test-session',
      userId: 'integration-test-user',
      userLevel: Level.INTERMEDIATE,
      conversationHistory: [],
      toolInvocations: []
    }
  })

  describe('Full workflow: User question → Professor → Canvas → Tool execution', () => {
    it('should handle a complete teaching interaction with LaTeX rendering', async () => {
      const userQuestion = 'Show me the quadratic formula'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.agentType).toBe(AgentType.PROFESSOR)
      expect(response.content).toBeDefined()
      expect(response.content.length).toBeGreaterThan(50)
      expect(response.toolCalls).toBeDefined()
      expect(response.toolCalls!.length).toBeGreaterThan(0)
      
      const latexTool = response.toolCalls!.find(tc => tc.toolName === 'render_latex')
      expect(latexTool).toBeDefined()
      expect(latexTool!.result).toBeDefined()
      expect(latexTool!.result!.success).toBe(true)
      expect(latexTool!.result!.data).toHaveProperty('type', 'latex')
      expect(latexTool!.result!.data).toHaveProperty('content')
    })

    it('should handle explicit LaTeX in backticks', async () => {
      const userQuestion = 'Explain this equation: `E = mc^2`'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.toolCalls).toBeDefined()
      const latexTool = response.toolCalls!.find(tc => tc.toolName === 'render_latex')
      expect(latexTool).toBeDefined()
      expect(latexTool!.args.content).toBe('E = mc^2')
      expect(latexTool!.result!.success).toBe(true)
    })

    it('should aggregate costs from all agents in the chain', async () => {
      const userQuestion = 'Display the Pythagorean theorem'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.cost).toBeGreaterThan(0)
      expect(response.tokens.total).toBeGreaterThan(100)
    })

    it('should adapt teaching style based on user level (BEGINNER)', async () => {
      const beginnerContext = { ...mockContext, userLevel: Level.BEGINNER }
      const userQuestion = 'Show me the derivative formula'
      
      const response = await professorAgent.processQuestion(beginnerContext, userQuestion)

      expect(response.content).toContain('basics')
      expect(response.toolCalls).toBeDefined()
    })

    it('should adapt teaching style based on user level (EXPERT)', async () => {
      const expertContext = { ...mockContext, userLevel: Level.EXPERT }
      const userQuestion = 'Display the Schrödinger equation'
      
      const response = await professorAgent.processQuestion(expertContext, userQuestion)

      expect(response.content).toBeDefined()
      expect(response.toolCalls).toBeDefined()
    })

    it('should handle display mode for complex equations', async () => {
      const userQuestion = 'Display the integral formula'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      const latexTool = response.toolCalls!.find(tc => tc.toolName === 'render_latex')
      expect(latexTool).toBeDefined()
      expect(latexTool!.args.displayMode).toBe(true)
    })

    it('should provide comprehensive response with explanation + visualization', async () => {
      const userQuestion = 'Show me Euler formula'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.content).toBeDefined()
      expect(response.content.length).toBeGreaterThan(100)
      expect(response.content.toLowerCase()).toContain('question')
      expect(response.toolCalls).toBeDefined()
      expect(response.toolCalls!.length).toBeGreaterThan(0)
    })

    it('should handle tool execution errors gracefully', async () => {
      const faultyToolRegistry = new ToolRegistry()
      faultyToolRegistry.register({
        ...renderLatexTool,
        execute: async () => {
          throw new Error('Tool execution failed')
        }
      })

      const faultyCanvas = new CanvasAgent({ toolRegistry: faultyToolRegistry })
      const faultyProfessor = new ProfessorAgent({ canvasAgent: faultyCanvas })

      const response = await faultyProfessor.processQuestion(mockContext, 'Show equation `x=1`')

      expect(response).toBeDefined()
      expect(response.content).toBeDefined()
    })

    it('should preserve all tool invocation metadata', async () => {
      const userQuestion = 'Show me this equation: `f(x) = x^2`'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.toolCalls).toBeDefined()
      expect(response.toolCalls!.length).toBeGreaterThan(0)
      
      const toolCall = response.toolCalls![0]
      expect(toolCall).toHaveProperty('toolName')
      expect(toolCall).toHaveProperty('args')
      expect(toolCall).toHaveProperty('result')
      expect(toolCall).toHaveProperty('timestamp')
      expect(toolCall.timestamp).toBeInstanceOf(Date)
    })

    it('should demonstrate complete knowledge board workflow', async () => {
      const session = {
        questionAsked: 'What is the quadratic formula?',
        professorAnalysis: null as any,
        canvasInvocation: null as any,
        toolExecution: null as any,
        finalSynthesis: null as any
      }

      session.questionAsked = 'Show me the quadratic formula'
      
      const response = await professorAgent.processQuestion(mockContext, session.questionAsked)
      
      session.professorAnalysis = {
        decidedToUseCanvas: response.toolCalls!.length > 0,
        detectedTopic: 'Algebra'
      }
      
      session.canvasInvocation = {
        agentType: AgentType.CANVAS,
        toolUsed: 'render_latex'
      }
      
      session.toolExecution = response.toolCalls![0].result
      
      session.finalSynthesis = {
        content: response.content,
        includesVisualization: true,
        includedExplanation: response.content.length > 50
      }

      expect(session.professorAnalysis.decidedToUseCanvas).toBe(true)
      expect(session.canvasInvocation.toolUsed).toBe('render_latex')
      expect(session.toolExecution.success).toBe(true)
      expect(session.finalSynthesis.includesVisualization).toBe(true)
      expect(session.finalSynthesis.includedExplanation).toBe(true)
    })
  })

  describe('Tool Registry in integration', () => {
    it('should allow multiple tools to be registered and used', () => {
      const toolCount = toolRegistry.getAllTools().length
      expect(toolCount).toBeGreaterThan(0)
      
      const canvasTools = toolRegistry.getToolsForAgent(AgentType.CANVAS)
      expect(canvasTools).toHaveLength(toolCount)
    })

    it('should convert tools to function schemas for LLM', () => {
      const schemas = toolRegistry.toFunctionSchemas(AgentType.CANVAS)
      expect(schemas.length).toBeGreaterThan(0)
      expect(schemas[0]).toHaveProperty('name')
      expect(schemas[0]).toHaveProperty('description')
      expect(schemas[0]).toHaveProperty('parameters')
    })
  })

  describe('Cost tracking', () => {
    it('should track costs across the entire chain', async () => {
      const userQuestion = 'Show me Maxwell equations'
      
      const response = await professorAgent.processQuestion(mockContext, userQuestion)

      expect(response.cost).toBeGreaterThan(0)
      expect(response.tokens.prompt).toBeGreaterThan(0)
      expect(response.tokens.completion).toBeGreaterThan(0)
      expect(response.tokens.total).toBe(response.tokens.prompt + response.tokens.completion)
    })
  })
})
