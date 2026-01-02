import { AgentType, Level } from '@prisma/client'
import type { AgentContext, AgentResponse, SubAgentTask, SubAgentResult } from '../types/agent'
import type { CanvasAgent } from './canvas'

export interface ProfessorAgentConfig {
  canvasAgent: CanvasAgent
  systemPrompt?: string
}

export class ProfessorAgent {
  private canvasAgent: CanvasAgent
  private systemPrompt: string

  constructor(config: ProfessorAgentConfig) {
    this.canvasAgent = config.canvasAgent
    this.systemPrompt = config.systemPrompt || this.getDefaultSystemPrompt()
  }

  private getDefaultSystemPrompt(): string {
    return `You are the Professor Agent, the main orchestrator of the Knowledge-Board teaching system.

Your responsibilities:
1. Analyze student questions to understand learning needs
2. Decide which sub-agents to invoke (Canvas, Research, Reasoning, Memory, Verification)
3. Coordinate sub-agent responses
4. Synthesize a comprehensive, pedagogically sound response
5. Adapt to student level (BEGINNER, INTERMEDIATE, ADVANCED, EXPERT)

Teaching principles:
- Start with intuition, then formalize
- Use visualizations when helpful
- Provide step-by-step explanations
- Encourage active learning through questions
- Adapt scaffolding to student level

Available sub-agents:
- Canvas: Creates visualizations (LaTeX equations, diagrams, code, graphs)
- Research: Gathers information (coming soon)
- Reasoning: Solves problems step-by-step (coming soon)
- Memory: Manages context and recalls past concepts (coming soon)
- Verification: Checks correctness (coming soon)`
  }

  async processQuestion(context: AgentContext, question: string): Promise<AgentResponse> {
    const startTime = Date.now()
    const plan = this.analyzeQuestion(question, context.userLevel)
    
    const subAgentResults: SubAgentResult[] = []
    let synthesizedContent = ''

    if (plan.requiresVisualization) {
      const canvasInstruction = this.generateCanvasInstruction(question, plan)
      
      try {
        const canvasResponse = await this.canvasAgent.execute(context, canvasInstruction)
        
        subAgentResults.push({
          agentType: AgentType.CANVAS,
          response: canvasResponse,
          success: true
        })

        synthesizedContent = this.synthesizeWithVisualization(
          question,
          plan,
          canvasResponse,
          context.userLevel
        )
      } catch (error) {
        subAgentResults.push({
          agentType: AgentType.CANVAS,
          response: null as any,
          success: false,
          error: error instanceof Error ? error.message : 'Canvas agent failed'
        })

        synthesizedContent = this.synthesizeWithoutVisualization(question, plan, context.userLevel)
      }
    } else {
      synthesizedContent = this.synthesizeWithoutVisualization(question, plan, context.userLevel)
    }

    const totalTokens = {
      prompt: 200 + subAgentResults.reduce((sum, r) => sum + (r.response?.tokens.prompt || 0), 0),
      completion: 100 + subAgentResults.reduce((sum, r) => sum + (r.response?.tokens.completion || 0), 0),
      total: 0
    }
    totalTokens.total = totalTokens.prompt + totalTokens.completion

    const totalCost = (totalTokens.total / 1000) * 0.001

    return {
      content: synthesizedContent,
      toolCalls: subAgentResults.flatMap(r => r.response?.toolCalls || []),
      agentType: AgentType.PROFESSOR,
      tokens: totalTokens,
      cost: totalCost,
      timestamp: new Date()
    }
  }

  private analyzeQuestion(question: string, userLevel: Level): QuestionAnalysis {
    const requiresVisualization = 
      question.toLowerCase().includes('equation') ||
      question.toLowerCase().includes('formula') ||
      question.toLowerCase().includes('show') ||
      question.toLowerCase().includes('display') ||
      question.toLowerCase().includes('graph') ||
      question.toLowerCase().includes('diagram') ||
      question.toLowerCase().includes('visualize')

    const topic = this.extractTopic(question)
    const complexity = this.assessComplexity(question)

    return {
      topic,
      complexity,
      requiresVisualization,
      userLevel,
      approach: requiresVisualization ? 'visual-first' : 'explanation-first'
    }
  }

  private extractTopic(question: string): string {
    const topicKeywords: Record<string, string> = {
      'quadratic': 'Algebra',
      'derivative': 'Calculus',
      'integral': 'Calculus',
      'pythagoras': 'Geometry',
      'maxwell': 'Physics',
      'newton': 'Physics',
      'algorithm': 'Computer Science',
      'data structure': 'Computer Science'
    }

    for (const [keyword, topic] of Object.entries(topicKeywords)) {
      if (question.toLowerCase().includes(keyword)) {
        return topic
      }
    }

    return 'General'
  }

  private assessComplexity(question: string): 'simple' | 'moderate' | 'complex' {
    if (question.split(' ').length > 20) return 'complex'
    if (question.includes('why') || question.includes('how')) return 'moderate'
    return 'simple'
  }

  private generateCanvasInstruction(question: string, plan: QuestionAnalysis): string {
    if (question.includes('`')) {
      return `Render the LaTeX equation from this request: ${question}`
    }

    const instructions: string[] = [
      `Create a visualization for: ${question}`,
      `Topic: ${plan.topic}`,
      `User level: ${plan.userLevel}`
    ]

    return instructions.join('\n')
  }

  private synthesizeWithVisualization(
    question: string,
    plan: QuestionAnalysis,
    canvasResponse: AgentResponse,
    userLevel: Level
  ): string {
    const parts: string[] = []

    parts.push(this.getIntroduction(plan, userLevel))
    
    if (canvasResponse.content) {
      parts.push(canvasResponse.content)
    }

    parts.push(this.getExplanation(plan, userLevel))
    parts.push(this.getSummary(plan, userLevel))

    return parts.filter(Boolean).join('\n\n')
  }

  private synthesizeWithoutVisualization(
    question: string,
    plan: QuestionAnalysis,
    userLevel: Level
  ): string {
    const parts: string[] = []

    parts.push(this.getIntroduction(plan, userLevel))
    parts.push(this.getExplanation(plan, userLevel))
    parts.push(this.getSummary(plan, userLevel))

    return parts.filter(Boolean).join('\n\n')
  }

  private getIntroduction(plan: QuestionAnalysis, userLevel: Level): string {
    if (userLevel === Level.BEGINNER) {
      return `Let me help you understand ${plan.topic}. I'll start with the basics and build up from there.`
    } else if (userLevel === Level.EXPERT) {
      return `Here's a comprehensive look at the ${plan.topic} concepts.`
    }
    return `Let's explore ${plan.topic} together.`
  }

  private getExplanation(plan: QuestionAnalysis, userLevel: Level): string {
    return `This is a ${plan.complexity} ${plan.topic} concept that I can help you understand.`
  }

  private getSummary(plan: QuestionAnalysis, userLevel: Level): string {
    if (userLevel === Level.BEGINNER) {
      return 'Would you like me to explain any part in more detail?'
    }
    return 'Feel free to ask follow-up questions if you need clarification.'
  }
}

interface QuestionAnalysis {
  topic: string
  complexity: 'simple' | 'moderate' | 'complex'
  requiresVisualization: boolean
  userLevel: Level
  approach: 'visual-first' | 'explanation-first'
}
