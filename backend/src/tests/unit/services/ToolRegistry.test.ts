import { describe, it, expect, beforeEach } from 'vitest'
import { ToolRegistry } from '../../../services/ToolRegistry'
import { AgentType } from '@prisma/client'
import type { Tool } from '../../../types/tool'

describe('ToolRegistry', () => {
  let registry: ToolRegistry

  beforeEach(() => {
    registry = new ToolRegistry()
  })

  describe('register', () => {
    it('should register a tool successfully', () => {
      const mockTool: Tool = {
        name: 'test_tool',
        description: 'A test tool',
        schema: {
          type: 'object',
          properties: {
            input: { type: 'string', description: 'Test input' }
          },
          required: ['input']
        },
        agents: [AgentType.CANVAS],
        execute: async (args) => ({ success: true, data: args })
      }

      registry.register(mockTool)
      const tool = registry.getTool('test_tool')
      
      expect(tool).toBeDefined()
      expect(tool?.name).toBe('test_tool')
    })

    it('should throw error when registering duplicate tool', () => {
      const mockTool: Tool = {
        name: 'duplicate_tool',
        description: 'A duplicate tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS],
        execute: async () => ({ success: true })
      }

      registry.register(mockTool)
      
      expect(() => registry.register(mockTool)).toThrow('Tool duplicate_tool is already registered')
    })
  })

  describe('getTool', () => {
    it('should return tool if exists', () => {
      const mockTool: Tool = {
        name: 'existing_tool',
        description: 'An existing tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS],
        execute: async () => ({ success: true })
      }

      registry.register(mockTool)
      const tool = registry.getTool('existing_tool')
      
      expect(tool).toBeDefined()
      expect(tool?.name).toBe('existing_tool')
    })

    it('should return undefined for non-existent tool', () => {
      const tool = registry.getTool('nonexistent_tool')
      expect(tool).toBeUndefined()
    })
  })

  describe('getToolsForAgent', () => {
    it('should return tools available to specific agent', () => {
      const canvasTool: Tool = {
        name: 'canvas_tool',
        description: 'Canvas tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS],
        execute: async () => ({ success: true })
      }

      const researchTool: Tool = {
        name: 'research_tool',
        description: 'Research tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.RESEARCH],
        execute: async () => ({ success: true })
      }

      const sharedTool: Tool = {
        name: 'shared_tool',
        description: 'Shared tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS, AgentType.RESEARCH],
        execute: async () => ({ success: true })
      }

      registry.register(canvasTool)
      registry.register(researchTool)
      registry.register(sharedTool)

      const canvasTools = registry.getToolsForAgent(AgentType.CANVAS)
      expect(canvasTools).toHaveLength(2)
      expect(canvasTools.map(t => t.name)).toContain('canvas_tool')
      expect(canvasTools.map(t => t.name)).toContain('shared_tool')
    })

    it('should return empty array if no tools for agent', () => {
      const tools = registry.getToolsForAgent(AgentType.PROFESSOR)
      expect(tools).toEqual([])
    })
  })

  describe('execute', () => {
    it('should execute tool successfully', async () => {
      const mockTool: Tool = {
        name: 'execute_tool',
        description: 'Tool to execute',
        schema: {
          type: 'object',
          properties: {
            value: { type: 'string', description: 'Input value' }
          },
          required: ['value']
        },
        agents: [AgentType.CANVAS],
        execute: async (args) => ({ success: true, data: { result: args.value } })
      }

      registry.register(mockTool)
      const result = await registry.execute('execute_tool', { value: 'test' })
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual({ result: 'test' })
    })

    it('should throw error when executing non-existent tool', async () => {
      await expect(registry.execute('nonexistent', {}))
        .rejects.toThrow('Tool nonexistent not found')
    })

    it('should handle tool execution errors gracefully', async () => {
      const errorTool: Tool = {
        name: 'error_tool',
        description: 'Tool that throws error',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS],
        execute: async () => {
          throw new Error('Execution failed')
        }
      }

      registry.register(errorTool)
      const result = await registry.execute('error_tool', {})
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Execution failed')
    })
  })

  describe('toFunctionSchemas', () => {
    it('should convert tools to LLM function schemas', () => {
      const mockTool: Tool = {
        name: 'schema_tool',
        description: 'Tool for schema conversion',
        schema: {
          type: 'object',
          properties: {
            param1: { type: 'string', description: 'First parameter' },
            param2: { type: 'number', description: 'Second parameter' }
          },
          required: ['param1']
        },
        agents: [AgentType.CANVAS],
        execute: async () => ({ success: true })
      }

      registry.register(mockTool)
      const schemas = registry.toFunctionSchemas(AgentType.CANVAS)
      
      expect(schemas).toHaveLength(1)
      expect(schemas[0]).toEqual({
        name: 'schema_tool',
        description: 'Tool for schema conversion',
        parameters: mockTool.schema
      })
    })

    it('should return empty array for agent with no tools', () => {
      const schemas = registry.toFunctionSchemas(AgentType.PROFESSOR)
      expect(schemas).toEqual([])
    })
  })

  describe('getAllTools', () => {
    it('should return all registered tools', () => {
      const tool1: Tool = {
        name: 'tool1',
        description: 'First tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.CANVAS],
        execute: async () => ({ success: true })
      }

      const tool2: Tool = {
        name: 'tool2',
        description: 'Second tool',
        schema: { type: 'object', properties: {}, required: [] },
        agents: [AgentType.RESEARCH],
        execute: async () => ({ success: true })
      }

      registry.register(tool1)
      registry.register(tool2)

      const allTools = registry.getAllTools()
      expect(allTools).toHaveLength(2)
      expect(allTools.map(t => t.name)).toContain('tool1')
      expect(allTools.map(t => t.name)).toContain('tool2')
    })
  })
})
