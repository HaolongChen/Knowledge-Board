import { AgentType } from '@prisma/client'
import type { Tool, FunctionSchema, ToolResult } from '../types/tool'

export class ToolRegistry {
  private tools: Map<string, Tool> = new Map()

  register(tool: Tool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool ${tool.name} is already registered`)
    }
    this.tools.set(tool.name, tool)
  }

  getTool(name: string): Tool | undefined {
    return this.tools.get(name)
  }

  getToolsForAgent(agentType: AgentType): Tool[] {
    return Array.from(this.tools.values()).filter(tool =>
      tool.agents.includes(agentType)
    )
  }

  async execute(toolName: string, args: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.getTool(toolName)
    
    if (!tool) {
      throw new Error(`Tool ${toolName} not found`)
    }

    try {
      return await tool.execute(args)
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  toFunctionSchemas(agentType: AgentType): FunctionSchema[] {
    const tools = this.getToolsForAgent(agentType)
    return tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.schema
    }))
  }

  getAllTools(): Tool[] {
    return Array.from(this.tools.values())
  }
}
