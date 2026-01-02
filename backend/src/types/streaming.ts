// SSE streaming event types for real-time agent communication

import { AgentType } from '@prisma/client'

/**
 * SSE Event Types
 * Events streamed during Professor agent execution
 */
export enum SSEEventType {
  AGENT_ROUTING = 'agent_routing',     // When Professor routes to sub-agent
  TOOL_CALL = 'tool_call',             // When tool is invoked
  CONTENT_CHUNK = 'content_chunk',     // Content streaming (text chunks)
  COMPLETE = 'complete',               // Final response complete
  ERROR = 'error'                      // Error occurred
}

/**
 * Agent routing event
 * Sent when Professor decides to invoke a sub-agent
 */
export interface AgentRoutingEvent {
  type: SSEEventType.AGENT_ROUTING
  data: {
    agentType: AgentType
    instruction: string
    timestamp: string
  }
}

/**
 * Tool call event
 * Sent when Canvas agent invokes a tool
 */
export interface ToolCallEvent {
  type: SSEEventType.TOOL_CALL
  data: {
    toolName: string
    args: Record<string, any>
    result?: {
      success: boolean
      data?: any
      error?: string
    }
    timestamp: string
  }
}

/**
 * Content chunk event
 * Sent as Professor synthesizes response (streaming text)
 */
export interface ContentChunkEvent {
  type: SSEEventType.CONTENT_CHUNK
  data: {
    content: string
    delta: string  // New text added (for incremental updates)
  }
}

/**
 * Complete event
 * Sent when entire workflow completes
 */
export interface CompleteEvent {
  type: SSEEventType.COMPLETE
  data: {
    sessionId: string
    messageId: string
    tokens: {
      prompt: number
      completion: number
      total: number
    }
    cost: number
    timestamp: string
  }
}

/**
 * Error event
 * Sent when an error occurs during processing
 */
export interface ErrorEvent {
  type: SSEEventType.ERROR
  data: {
    message: string
    code?: string
    timestamp: string
  }
}

/**
 * Union type for all SSE events
 */
export type SSEEvent = 
  | AgentRoutingEvent
  | ToolCallEvent
  | ContentChunkEvent
  | CompleteEvent
  | ErrorEvent

/**
 * Format SSE event for transmission
 * Follows Server-Sent Events specification
 */
export function formatSSE(event: SSEEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`
}

/**
 * SSE Response helper
 * Utility for sending SSE events via Express Response
 */
export class SSEStream {
  constructor(private res: any) {
    // Set SSE headers
    this.res.setHeader('Content-Type', 'text/event-stream')
    this.res.setHeader('Cache-Control', 'no-cache')
    this.res.setHeader('Connection', 'keep-alive')
    this.res.setHeader('X-Accel-Buffering', 'no') // Disable nginx buffering
    this.res.flushHeaders()
  }

  /**
   * Send an SSE event
   */
  send(event: SSEEvent): void {
    this.res.write(formatSSE(event))
  }

  /**
   * Send agent routing event
   */
  sendAgentRouting(agentType: AgentType, instruction: string): void {
    this.send({
      type: SSEEventType.AGENT_ROUTING,
      data: {
        agentType,
        instruction,
        timestamp: new Date().toISOString()
      }
    })
  }

  /**
   * Send tool call event
   */
  sendToolCall(toolName: string, args: Record<string, any>, result?: any): void {
    this.send({
      type: SSEEventType.TOOL_CALL,
      data: {
        toolName,
        args,
        result,
        timestamp: new Date().toISOString()
      }
    })
  }

  /**
   * Send content chunk event
   */
  sendContentChunk(content: string, delta: string): void {
    this.send({
      type: SSEEventType.CONTENT_CHUNK,
      data: {
        content,
        delta
      }
    })
  }

  /**
   * Send complete event
   */
  sendComplete(sessionId: string, messageId: string, tokens: any, cost: number): void {
    this.send({
      type: SSEEventType.COMPLETE,
      data: {
        sessionId,
        messageId,
        tokens,
        cost,
        timestamp: new Date().toISOString()
      }
    })
  }

  /**
   * Send error event
   */
  sendError(message: string, code?: string): void {
    this.send({
      type: SSEEventType.ERROR,
      data: {
        message,
        code,
        timestamp: new Date().toISOString()
      }
    })
  }

  /**
   * Close the SSE connection
   */
  close(): void {
    this.res.end()
  }
}
