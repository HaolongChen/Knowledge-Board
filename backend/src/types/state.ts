import { AgentType, WorkflowStage, Level } from '@prisma/client'
import { ConversationMessage, AgentResponse } from './agent'
import { ToolInvocation } from './tool'

export interface GraphState {
  sessionId: string
  userId: string
  userLevel: Level
  userQuestion: string
  conversationHistory: ConversationMessage[]
  currentStage: WorkflowStage
  professorPlan: ProfessorPlan | null
  subAgentResults: Map<AgentType, AgentResponse>
  toolInvocations: ToolInvocation[]
  finalResponse: string | null
  totalCost: number
  error: string | null
}

export interface ProfessorPlan {
  approach: string
  requiredAgents: AgentType[]
  executionMode: 'sequential' | 'parallel'
  reasoning: string
}

export interface StateUpdate {
  stage?: WorkflowStage
  professorPlan?: ProfessorPlan
  subAgentResult?: { agent: AgentType; response: AgentResponse }
  toolInvocation?: ToolInvocation
  finalResponse?: string
  error?: string
  costIncrement?: number
}
