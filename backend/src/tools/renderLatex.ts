import { AgentType } from '@prisma/client'
import type { Tool, ToolResult } from '../types/tool'

export const renderLatexTool: Tool = {
  name: 'render_latex',
  description: 'Render LaTeX mathematical equations and formulas. Use for displaying mathematical notation, equations, derivations, and formulas.',
  schema: {
    type: 'object',
    properties: {
      content: {
        type: 'string',
        description: 'The LaTeX content to render. Can be inline math or display math with environments like align, equation, etc.'
      },
      displayMode: {
        type: 'boolean',
        description: 'If true, render in display mode (centered, larger). If false, render inline. Default is false.'
      }
    },
    required: ['content']
  },
  agents: [AgentType.CANVAS],
  
  async execute(args: Record<string, unknown>): Promise<ToolResult> {
    if (args.content === undefined || args.content === null) {
      return {
        success: false,
        error: 'Missing required field: content'
      }
    }

    if (typeof args.content !== 'string') {
      return {
        success: false,
        error: 'Field "content" must be a string'
      }
    }

    const content = args.content.trim()
    if (content.length === 0) {
      return {
        success: false,
        error: 'Content cannot be empty'
      }
    }

    const displayMode = typeof args.displayMode === 'boolean' ? args.displayMode : false

    return {
      success: true,
      data: {
        type: 'latex',
        content,
        displayMode
      }
    }
  }
}
