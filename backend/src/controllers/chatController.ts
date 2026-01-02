import { Request, Response } from 'express'
import { PrismaClient, AgentType, Level, SessionStatus } from '@prisma/client'
import { ProfessorAgent } from '../agents/professor'
import { CanvasAgent } from '../agents/canvas'
import { ToolRegistry } from '../services/ToolRegistry'
import { renderLatexTool } from '../tools/renderLatex'
import { SSEStream } from '../types/streaming'
import type { AgentContext } from '../types/agent'

const prisma = new PrismaClient()
const toolRegistry = new ToolRegistry()
toolRegistry.register(renderLatexTool)

const canvasAgent = new CanvasAgent({ toolRegistry })
const professorAgent = new ProfessorAgent({ canvasAgent })

interface ChatRequest {
  sessionId?: string
  userId: string
  userLevel?: Level
  message: string
}

export async function chatHandler(req: Request, res: Response) {
  try {
    const { sessionId, userId, userLevel, message }: ChatRequest = req.body

    if (!userId || !message) {
      return res.status(400).json({ error: 'Missing userId or message' })
    }

    const sse = new SSEStream(res)

    let session
    if (sessionId) {
      session = await prisma.session.findUnique({
        where: { id: sessionId },
        include: { messages: { orderBy: { createdAt: 'asc' } } }
      })

      if (!session) {
        sse.sendError('Session not found', 'SESSION_NOT_FOUND')
        sse.close()
        return
      }
    } else {
      session = await prisma.session.create({
        data: {
          userId,
          userLevel: userLevel || Level.INTERMEDIATE,
          status: SessionStatus.ACTIVE,
          messages: {
            create: {
              role: 'user',
              content: message
            }
          }
        },
        include: { messages: true }
      })
    }

    if (sessionId) {
      await prisma.message.create({
        data: {
          sessionId: session.id,
          role: 'user',
          content: message
        }
      })
    }

    const conversationHistory = session.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }))

    const context: AgentContext = {
      sessionId: session.id,
      userId,
      userLevel: session.userLevel,
      conversationHistory,
      toolInvocations: []
    }

    const response = await professorAgent.processQuestion(context, message)

    if (response.subAgentResponses && response.subAgentResponses.length > 0) {
      for (const subAgentResponse of response.subAgentResponses) {
        sse.sendAgentRouting(subAgentResponse.agentType, '')
        
        if (subAgentResponse.toolCalls) {
          for (const toolCall of subAgentResponse.toolCalls) {
            sse.sendToolCall(toolCall.toolName, toolCall.args, toolCall.result)
          }
        }
      }
    }

    const words = response.content.split(' ')
    let accumulated = ''
    for (const word of words) {
      accumulated += (accumulated ? ' ' : '') + word
      sse.sendContentChunk(accumulated, word)
      await new Promise(resolve => setTimeout(resolve, 50))
    }

    const assistantMessage = await prisma.message.create({
      data: {
        sessionId: session.id,
        role: 'assistant',
        content: response.content,
        agentType: response.agentType,
        tokenCount: response.tokens.total,
        cost: response.cost
      }
    })

    if (response.toolCalls) {
      for (const toolCall of response.toolCalls) {
        await prisma.toolInvocation.create({
          data: {
            sessionId: session.id,
            messageId: assistantMessage.id,
            agentType: response.agentType,
            toolName: toolCall.toolName,
            args: toolCall.args,
            result: toolCall.result?.data,
            success: toolCall.result?.success || false,
            error: toolCall.result?.error
          }
        })
      }
    }

    await prisma.session.update({
      where: { id: session.id },
      data: {
        tokenCount: { increment: response.tokens.total },
        totalCost: { increment: response.cost }
      }
    })

    sse.sendComplete(
      session.id,
      assistantMessage.id,
      response.tokens,
      response.cost
    )

    sse.close()

  } catch (error: any) {
    console.error('Chat handler error:', error)
    const sse = new SSEStream(res)
    sse.sendError(error.message || 'Internal server error', 'INTERNAL_ERROR')
    sse.close()
  }
}
