import { AgentType } from '@prisma/client'
import type { AgentContext, AgentResponse } from '../types/agent'
import type { ToolRegistry } from '../services/ToolRegistry'
import type { FunctionSchema } from '../types/tool'

export interface CanvasAgentConfig {
  toolRegistry: ToolRegistry
  systemPrompt?: string
}

export class CanvasAgent {
  private toolRegistry: ToolRegistry
  private systemPrompt: string

  constructor(config: CanvasAgentConfig) {
    this.toolRegistry = config.toolRegistry
    this.systemPrompt = config.systemPrompt || this.getDefaultSystemPrompt()
  }

  private getDefaultSystemPrompt(): string {
    return `You are the Canvas Agent, responsible for creating ALL visualizations in the Knowledge-Board system.

Your role:
- Use render_latex for mathematical equations and formulas
- Use render_diagram for diagrams and flowcharts (coming soon)
- Use render_code for code display (coming soon)
- Use plot_math for interactive graphs (coming soon)

You have access to these tools. When the user or Professor Agent requests a visualization, call the appropriate tool with correct parameters.

Always ensure:
1. LaTeX syntax is correct
2. Display mode is appropriate (inline vs display)
3. Complex equations use proper LaTeX environments (align, equation, etc.)`
  }

  getAvailableTools(): FunctionSchema[] {
    return this.toolRegistry.toFunctionSchemas(AgentType.CANVAS)
  }

  async execute(context: AgentContext, instruction: string): Promise<AgentResponse> {
    const startTime = Date.now()
    
    const mockTokens = {
      prompt: 100,
      completion: 50,
      total: 150
    }
    
    const mockCost = (mockTokens.total / 1000) * 0.001

    const toolInvocations = []
    const messages: string[] = []

    if (instruction.toLowerCase().includes('equation') || 
        instruction.toLowerCase().includes('latex') ||
        instruction.toLowerCase().includes('formula') ||
        instruction.toLowerCase().includes('render') ||
        instruction.toLowerCase().includes('show') ||
        instruction.toLowerCase().includes('display') ||
        instruction.includes('`')) {
      
      const latexContent = this.extractLatexFromInstruction(instruction)
      
      try {
        const result = await this.toolRegistry.execute('render_latex', {
          content: latexContent,
          displayMode: instruction.toLowerCase().includes('display')
        })

        toolInvocations.push({
          toolName: 'render_latex',
          args: { content: latexContent, displayMode: instruction.toLowerCase().includes('display') },
          result,
          timestamp: new Date()
        })

        if (result.success) {
          messages.push(`Rendered LaTeX equation successfully.`)
        } else {
          messages.push(`Failed to render LaTeX: ${result.error}`)
        }
      } catch (error) {
        messages.push(`Error executing tool: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    } else {
      messages.push('I can create visualizations. Please specify what type of visualization you need (equation, diagram, code, or graph).')
    }

    return {
      content: messages.join('\n'),
      toolCalls: toolInvocations,
      agentType: AgentType.CANVAS,
      tokens: mockTokens,
      cost: mockCost,
      timestamp: new Date()
    }
  }

  private extractLatexFromInstruction(instruction: string): string {
    const latexMatch = instruction.match(/`([^`]+)`/)
    if (latexMatch) {
      return latexMatch[1]
    }

    const formulaKeywords = [
      'quadratic formula', 'pythagorean theorem', 'euler formula',
      'maxwell equations', 'schrodinger equation'
    ]

    for (const keyword of formulaKeywords) {
      if (instruction.toLowerCase().includes(keyword)) {
        return this.getFormulaByKeyword(keyword)
      }
    }

    return 'E = mc^2'
  }

  private getFormulaByKeyword(keyword: string): string {
    const formulas: Record<string, string> = {
      'quadratic formula': 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      'pythagorean theorem': 'a^2 + b^2 = c^2',
      'euler formula': 'e^{i\\pi} + 1 = 0',
      'maxwell equations': '\\nabla \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t}',
      'schrodinger equation': 'i\\hbar\\frac{\\partial}{\\partial t}\\Psi = \\hat{H}\\Psi'
    }

    return formulas[keyword] || 'f(x) = x'
  }
}
