import { AgentType } from '@prisma/client'

export interface Tool {
  name: string
  description: string
  schema: ToolSchema
  agents: AgentType[]
  execute: (args: Record<string, unknown>) => Promise<ToolResult>
}

export interface ToolSchema {
  type: 'object'
  properties: Record<string, ToolProperty>
  required: string[]
  additionalProperties?: boolean
}

export interface ToolProperty {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  description: string
  enum?: string[]
  items?: ToolProperty
  properties?: Record<string, ToolProperty>
}

export interface ToolResult {
  success: boolean
  data?: unknown
  error?: string
}

export interface ToolInvocation {
  toolName: string
  args: Record<string, unknown>
  result?: ToolResult
  timestamp: Date
}

export interface FunctionSchema {
  name: string
  description: string
  parameters: ToolSchema
}
