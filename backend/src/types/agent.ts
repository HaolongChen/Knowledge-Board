import { AgentType, Level } from '@prisma/client'
import { ToolInvocation } from './tool'

export interface AgentConfig {
  type: AgentType
  model: string
  temperature?: number
  maxTokens?: number
  systemPrompt: string
}

export interface AgentContext {
  sessionId: string
  userId: string
  userLevel: Level
  conversationHistory: ConversationMessage[]
  toolInvocations: ToolInvocation[]
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  agentType?: AgentType
}

export interface AgentResponse {
  content: string
  toolCalls?: ToolInvocation[]
  agentType: AgentType
  tokens: {
    prompt: number
    completion: number
    total: number
  }
  cost: number
  timestamp: Date
}

export interface SubAgentTask {
  agentType: AgentType
  instruction: string
  context: AgentContext
}

export interface SubAgentResult {
  agentType: AgentType
  response: AgentResponse
  success: boolean
  error?: string
}
