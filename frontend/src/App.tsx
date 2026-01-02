import { useState, useEffect, useRef } from 'react'
import 'katex/dist/katex.min.css'
import { InlineMath, BlockMath } from 'react-katex'

interface Message {
  role: 'user' | 'assistant'
  content: string
  tools?: ToolCall[]
  streaming?: boolean
}

interface ToolCall {
  toolName: string
  args: Record<string, any>
  result?: any
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    const assistantMessage: Message = { role: 'assistant', content: '', streaming: true, tools: [] }
    setMessages(prev => [...prev, assistantMessage])

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          userId: 'demo-user',
          userLevel: 'INTERMEDIATE',
          message: input
        })
      })

      if (!response.ok || !response.body) {
        throw new Error('Failed to connect to chat endpoint')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n\n')

        for (const line of lines) {
          if (!line.trim()) continue

          const [eventLine, dataLine] = line.split('\n')
          if (!eventLine.startsWith('event:') || !dataLine.startsWith('data:')) continue

          const eventType = eventLine.substring(7).trim()
          const data = JSON.parse(dataLine.substring(6))

          if (eventType === 'content_chunk') {
            setMessages(prev => {
              const updated = [...prev]
              const lastMsg = updated[updated.length - 1]
              if (lastMsg.role === 'assistant') {
                lastMsg.content = data.content
              }
              return updated
            })
          } else if (eventType === 'tool_call') {
            setMessages(prev => {
              const updated = [...prev]
              const lastMsg = updated[updated.length - 1]
              if (lastMsg.role === 'assistant') {
                lastMsg.tools = lastMsg.tools || []
                lastMsg.tools.push({
                  toolName: data.toolName,
                  args: data.args,
                  result: data.result
                })
              }
              return updated
            })
          } else if (eventType === 'complete') {
            if (!sessionId && data.sessionId) {
              setSessionId(data.sessionId)
            }
            setMessages(prev => {
              const updated = [...prev]
              const lastMsg = updated[updated.length - 1]
              if (lastMsg.role === 'assistant') {
                lastMsg.streaming = false
              }
              return updated
            })
          } else if (eventType === 'error') {
            setMessages(prev => {
              const updated = [...prev]
              const lastMsg = updated[updated.length - 1]
              if (lastMsg.role === 'assistant') {
                lastMsg.content = `Error: ${data.message}`
                lastMsg.streaming = false
              }
              return updated
            })
          }
        }
      }
    } catch (error: any) {
      setMessages(prev => {
        const updated = [...prev]
        const lastMsg = updated[updated.length - 1]
        if (lastMsg.role === 'assistant') {
          lastMsg.content = `Error: ${error.message}`
          lastMsg.streaming = false
        }
        return updated
      })
    } finally {
      setIsLoading(false)
    }
  }

  const renderLatex = (text: string) => {
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    const regex = /\$\$([^\$]+)\$\$|\$([^\$]+)\$/g
    let match

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index))
      }
      
      if (match[1]) {
        parts.push(<BlockMath key={match.index}>{match[1]}</BlockMath>)
      } else if (match[2]) {
        parts.push(<InlineMath key={match.index}>{match[2]}</InlineMath>)
      }
      
      lastIndex = regex.lastIndex
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex))
    }

    return parts.length > 0 ? parts : text
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      fontFamily: 'system-ui' 
    }}>
      <header style={{ 
        padding: '1rem 2rem', 
        background: '#2563eb', 
        color: 'white',
        borderBottom: '2px solid #1e40af'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Knowledge-Board</h1>
        <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.9rem' }}>
          AI-Powered STEM Teaching Platform
        </p>
      </header>

      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '2rem',
        background: '#f9fafb'
      }}>
        {messages.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            color: '#6b7280', 
            marginTop: '4rem'
          }}>
            <h2>Welcome! Ask me anything about STEM</h2>
            <p>Try: "Show me the quadratic formula" or "Explain calculus"</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: '1rem'
            }}
          >
            <div
              style={{
                maxWidth: '70%',
                padding: '1rem',
                borderRadius: '12px',
                background: msg.role === 'user' ? '#2563eb' : 'white',
                color: msg.role === 'user' ? 'white' : 'black',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
            >
              <div>{renderLatex(msg.content)}</div>
              
              {msg.tools && msg.tools.length > 0 && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', opacity: 0.8 }}>
                  {msg.tools.map((tool, tidx) => (
                    <div key={tidx}>
                      {tool.toolName === 'render_latex' && tool.result?.data && (
                        <div style={{ marginTop: '0.5rem' }}>
                          {tool.result.data.displayMode ? (
                            <BlockMath>{tool.result.data.content}</BlockMath>
                          ) : (
                            <InlineMath>{tool.result.data.content}</InlineMath>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {msg.streaming && (
                <span style={{ opacity: 0.7 }}>▋</span>
              )}
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      <div style={{ 
        padding: '1rem 2rem', 
        borderTop: '1px solid #e5e7eb',
        background: 'white'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask a STEM question..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none'
            }}
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            style={{
              padding: '0.75rem 1.5rem',
              background: isLoading || !input.trim() ? '#9ca3af' : '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
              fontWeight: 500
            }}
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
