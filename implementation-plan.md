# Implementation Plan - Knowledge-Board AI Teaching Platform

**Version**: 3.0 (Professor + Sub-agents Architecture)  
**Date**: December 31, 2025  
**Timeline**: 6-8 Weeks (Full-Time Development) | LangGraph-First | Parallel Execution

> **Key Changes from v2.0**:
> - **Professor + Functional Sub-agents** (not domain specialists)
> - **Parallel sub-agent execution** (reduced latency)
> - **Memory Agent** (proactive context management)
> - **Result queue pattern** (async sub-agent coordination)
> - **General STEM** (any topic, not domain-limited)

---

## Table of Contents

1. [MVP Scope](#mvp-scope)
2. [Development Phases](#development-phases)
3. [Weekly Breakdown](#weekly-breakdown)
4. [Success Metrics](#success-metrics)
5. [Risk Mitigation](#risk-mitigation)
6. [Post-MVP Roadmap](#post-mvp-roadmap)

---

## MVP Scope

### What's IN Scope (Phase 1: Weeks 1-6)

**Core Features**:
- ✅ Single teaching session (user asks question → Professor explains with visualizations)
- ✅ **LangGraph orchestration from Day 1** (StateGraph, conditional routing, result queue)
- ✅ **Professor + Functional Sub-agents**: 
  - Professor Agent (main orchestrator)
  - Research Agent (gather information)
  - Reasoning Agent (problem-solving)
  - Canvas Agent (all visualizations)
  - Memory Agent (proactive context management)
  - Verification Agent (optional, conditional)
- ✅ **Parallel sub-agent execution** (independent tasks run simultaneously)
- ✅ **Tool calling** (not block parsing): Canvas Agent invokes tools via LLM function calling
- ✅ Streaming LLM responses via SSE (tokens + tool calls + tool results + agent routing)
- ✅ 4 core visualization tools: render_latex, render_diagram, render_code, plot_math
- ✅ 5 memory tools: save_memory, recall_memory, update_config, create_todo, compress_messages
- ✅ **Tool Registry**: Extensible, dynamic tool discovery
- ✅ Session persistence (PostgreSQL + ToolInvocation tracking)
- ✅ Cost tracking and budget enforcement (per-agent breakdown)
- ✅ **General STEM focus** (any topic, not domain-limited)
- ✅ **Proactive memory management** (auto-compress when context >75%)

**Non-Functional Requirements**:
- ✅ <$0.01 average cost per teaching interaction
- ✅ <3 second first token latency
- ✅ Works on desktop browsers (Chrome, Firefox, Safari)
- ✅ Local development with Docker Compose

### What's OUT of Scope (Defer to Phase 2+)

**Deferred Features**:
- ❌ User authentication (use session IDs only)
- ❌ Code execution (Judge0) - Phase 1 is display-only
- ❌ User accounts and progress tracking
- ❌ Spaced repetition / quizzes
- ❌ Mobile responsive design (desktop-first)
- ❌ Real-time collaboration
- ❌ Production deployment

**Why Defer?**:
- Focus on proving core teaching hypothesis first
- Validate multi-agent LangGraph workflow before scaling
- Faster iteration on pedagogy

**Key Change from v2.0**: 
- **Professor + Sub-agents** (not Supervisor + domain specialists)
- **Parallel execution** (result queue pattern)
- **Memory Agent** (proactive, runs in background)
- **Functional specialization** (not domain specialization)

---

## Development Phases

### Phase 1: MVP Development (Weeks 1-6)

```
Week 1: Foundation + LangGraph + Professor Agent
  ├─ Project setup (monorepo, Docker, tooling)
  ├─ Database schema (Prisma + ToolInvocation + Memory models)
  ├─ Basic backend API (Express + SSE)
  ├─ Basic frontend shell (TanStack Start)
  ├─ **LangGraph.js installation and setup**
  ├─ **Tool Registry implementation**
  ├─ **Professor Agent (hello world version)**
  ├─ **Canvas Agent + render_latex tool**
  └─ **Result queue pattern** (basic implementation)

Week 2: Sub-Agents + Tool Calling
  ├─ Multi-provider LLM abstraction (Anthropic, OpenAI)
  ├─ **Tool calling integration** (OpenAI/Anthropic function calling)
  ├─ **Research Agent** (search_knowledge_base, retrieve_concept)
  ├─ **Reasoning Agent** (step-by-step problem solving)
  ├─ Cost tracking (per-agent breakdown)
  ├─ **Tool execution layer**
  └─ Chat interface with sub-agent routing events

Week 3: Visualization Tools + Memory Agent
  ├─ render_diagram tool (Mermaid)
  ├─ render_code tool (Monaco, read-only)
  ├─ Canvas system (pages + tool invocations)
  ├─ **Memory Agent** (save_memory, recall_memory, compress_messages)
  ├─ **Proactive compression** (trigger at 75% context)
  └─ **User preferences tracking** (update_config, create_todo)

Week 4: Parallel Execution + Agent Workflow
  ├─ **Parallel sub-agent execution** (Promise.all pattern)
  ├─ **Result queue implementation** (append as agents complete)
  ├─ **LangGraph StateGraph with parallel edges**
  ├─ **Verification agent** (optional, conditional)
  ├─ Prompt templates for each agent (Professor, Research, Reasoning, Canvas, Memory)
  ├─ Adaptive scaffolding (beginner/intermediate/advanced)
  └─ Professor synthesis logic

Week 5: plot_math Tool + Polish
  ├─ plot_math tool (GeoGebra integration)
  ├─ UI polish (styling, animations, sub-agent status)
  ├─ Error handling (tool failures, LLM errors, sub-agent timeouts)
  ├─ Session management (pause/resume)
  ├─ **Memory recall in Professor planning**
  └─ **Parallel execution optimization**

Week 6: Testing + Documentation
  ├─ Unit tests (tools, agents, LangGraph workflows, parallel execution)
  ├─ Integration tests (E2E teaching sessions with Memory Agent)
  ├─ User testing (friends/colleagues)
  ├─ Documentation (setup, architecture, Professor + sub-agents design)
  ├─ Cost analysis and optimization (verify <$0.01 target)
  └─ **Memory compression effectiveness testing**
```

**Key Differences from v2.0**:
- Week 1 includes Professor Agent + Canvas Agent (not Supervisor)
- Week 2 adds Research + Reasoning agents (not domain specialists)
- Week 3 adds Memory Agent (NEW - proactive context management)
- Week 4 implements parallel execution (NEW - result queue)
- Week 5 adds Memory recall + parallel optimization
- Week 6 tests parallel + Memory Agent effectiveness

### Phase 2: Production Features (Weeks 7-12)

```
Week 7-8: Advanced Features
  ├─ Concept prerequisite tracking
  ├─ Session history and replay
  ├─ **Memory Agent optimization** (vector similarity search)
  ├─ **Learning path recommendations** (based on Memory Agent todos)
  ├─ Advanced verification strategies
  └─ **Parallel execution analytics** (latency improvements)
  └─ Agent performance optimization

Week 9-10: Code Execution
  ├─ Judge0 setup
  ├─ Code execution API
  ├─ Monaco editor (interactive)
  └─ Verification with execution

Week 11-12: User Accounts + Deploy
  ├─ NextAuth.js
  ├─ User dashboard
  ├─ Production deployment (Railway/Fly.io)
  └─ Analytics dashboard
```

**Note**: Professor + Sub-agents architecture is in Week 1-6 (Phase 1). Parallel execution in Week 4.

---

## Weekly Breakdown

### Week 1: Foundation + LangGraph + Professor Agent (40-45 hours)

**Goal**: Working local development environment with LangGraph + Professor Agent + Canvas Agent (hello world).

#### Days 1-2: Project Setup (14 hours)

**Tasks**:
1. Initialize monorepo structure
   ```bash
   mkdir knowledge-board
   cd knowledge-board
   npm init -y
   mkdir frontend backend
   ```

2. Setup Docker Compose
   ```yaml
   # docker-compose.yml
   services:
     postgres: ...
     redis: ...
     backend: ...
     frontend: ...
   ```

3. Initialize backend
   ```bash
   cd backend
   npm init -y
   npm install express typescript @types/express prisma @prisma/client
   npm install @langchain/langgraph @langchain/core @langchain/anthropic @langchain/openai
   npm install -D ts-node tsx nodemon
   ```

4. Initialize frontend
   ```bash
   cd frontend
   npm create @tanstack/start@latest
   npm install zustand @tanstack/react-query
   npm install -D tailwindcss katex react-katex
   ```

5. Setup Prisma
   ```bash
   npx prisma init
   # Copy schema from spec.md (v3.0 with ToolInvocation + Memory models)
   npx prisma migrate dev --name init
   ```

**Deliverables**:
- ✅ Docker Compose running all services
- ✅ Backend responds to `GET /api/health`
- ✅ Frontend renders "Hello World"
- ✅ Database migrations applied (including Memory and Config tables)

#### Days 3-4: Tool Registry + Professor Agent (16 hours)

**Tasks**:
1. Implement Tool Registry
   ```typescript
   // backend/src/services/ToolRegistry.ts
   class ToolRegistry {
     register(tool: Tool): void
     get(id: string): Tool | undefined
     getForAgent(agentId: string): Tool[]  // NEW: Filter by agent
     execute(toolId: string, params: any): Promise<ToolResult>
     toFunctionSchemas(agentId: string): JSONSchema[]  // NEW: Per-agent schemas
   }
   ```

2. Create first tool: render_latex
   ```typescript
   // backend/src/tools/renderLatex.ts
   export const renderLatexTool: Tool = {
     id: 'render_latex',
     name: 'Render LaTeX',
     category: 'visualization',
     schema: {
       name: 'render_latex',
       parameters: {
         type: 'object',
         properties: {
           equation: { type: 'string' },
           display_mode: { type: 'boolean', default: true }
         },
         required: ['equation']
       }
     },
     execute: async ({ equation, display_mode }) => {
       // Return rendering instruction (frontend renders with KaTeX)
       return {
         success: true,
         data: { type: 'latex', content: equation, displayMode: display_mode }
       }
     }
   }
   ```

3. Implement Professor Agent (basic)
   ```typescript
   // backend/src/agents/professor.ts
   import { StateGraph, END } from '@langchain/langgraph'
   import { Annotation } from '@langchain/langgraph'
   
   const ProfessorState = Annotation.Root({
     userMessage: Annotation<string>(),
     messages: Annotation<Message[]>({ reducer: (x, y) => x.concat(y) }),
     resultQueue: Annotation<any[]>({ reducer: (x, y) => x.concat(y) }),
     currentAgent: Annotation<string>()
   })
   
   const professorPlanningNode = async (state) => {
     const model = getChatModel('anthropic', 'claude-3-5-haiku-20241022')
     const response = await model.invoke({
       messages: [
         { role: 'system', content: PROFESSOR_PROMPT },
         { role: 'user', content: state.userMessage }
       ]
     })
     
     return { messages: [response], currentAgent: 'professor' }
   }
   
   const graph = new StateGraph(ProfessorState)
   graph.addNode('professor_planning', professorPlanningNode)
   graph.addEdge('__start__', 'professor_planning')
   graph.addEdge('professor_planning', END)
   
   export const professorGraph = graph.compile()
   ```

4. Implement Canvas Agent (basic)
   ```typescript
   // backend/src/agents/canvas.ts
   const canvasAgentNode = async (state) => {
     const model = getChatModel('anthropic', 'claude-3-5-haiku-20241022')
     const tools = toolRegistry.getForAgent('canvas')
     const toolSchemas = toolRegistry.toFunctionSchemas('canvas')
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: CANVAS_PROMPT },
         { role: 'user', content: `Create visualizations as requested by Professor` }
       ],
       tools: toolSchemas
     })
     
     // Execute tool calls
     const toolResults = []
     if (response.tool_calls) {
       for (const toolCall of response.tool_calls) {
         const tool = toolRegistry.get(toolCall.name)
         if (tool) {
           const result = await tool.execute(toolCall.arguments)
           toolResults.push(result)
         }
       }
     }
     
     return { resultQueue: toolResults }
   }
   ```

**Deliverables**:
- ✅ Tool Registry implemented with per-agent filtering
- ✅ render_latex tool working
- ✅ Professor Agent responds (basic "hello world")
- ✅ Canvas Agent can call render_latex tool
- ✅ Tool execution returns results

#### Day 5: SSE Streaming + Result Queue (10 hours)

**Tasks**:
1. Implement SSE endpoint with agent routing events
   ```typescript
   // backend/src/controllers/chat.ts
   app.post('/api/chat', async (req, res) => {
     res.setHeader('Content-Type', 'text/event-stream')
     
     // Stream LLM tokens
     for await (const chunk of llmStream) {
       if (chunk.type === 'token') {
         res.write(`event: token\ndata: ${JSON.stringify(chunk)}\n\n`)
       }
       if (chunk.type === 'agent_change') {
         res.write(`event: agent-routing\ndata: ${JSON.stringify({
           from: 'professor',
           to: chunk.agent,
           timestamp: new Date()
         })}\n\n`)
       }
     }
   })
   ```

2. Implement Result Queue pattern
   ```typescript
   // backend/src/agents/resultQueue.ts
   class ResultQueue {
     private queue: Array<{
       agentId: string
       taskId: string
       result: any
       timestamp: number
     }> = []
     
     add(agentId: string, result: any) {
       this.queue.push({
         agentId,
         taskId: generateId(),
         result,
         timestamp: Date.now()
       })
     }
     
     getAll() {
       return this.queue
     }
     
     clear() {
       this.queue = []
     }
   }
   ```

3. Frontend SSE hook
   ```typescript
   // frontend/app/hooks/useSSE.ts
   const eventSource = new EventSource(url)
   eventSource.addEventListener('token', (e) => {
     const data = JSON.parse(e.data)
     setMessages(prev => [...prev, data])
   })
   eventSource.addEventListener('agent-routing', (e) => {
     const data = JSON.parse(e.data)
     setCurrentAgent(data.to)
   })
   eventSource.addEventListener('tool-call', ...)
   eventSource.addEventListener('tool-result', ...)
   ```

4. Basic chat UI with agent status
   ```tsx
   // frontend/app/routes/chat.tsx
   <ChatInterface sessionId={sessionId}>
     <AgentStatus current={currentAgent} />
     <MessageList messages={messages} />
     <MessageInput onSend={sendMessage} />
   </ChatInterface>
   ```

**Deliverables**:
- ✅ SSE streaming works with agent routing events
- ✅ Chat interface sends messages
- ✅ Professor responses stream to frontend
- ✅ Agent status shows "Professor planning..." / "Canvas agent creating visualization..."
- ✅ Result queue pattern implemented

**Week 1 Total**: 40 hours
- ✅ Full development environment running
- ✅ Professor Agent + Canvas Agent (basic hello world)
- ✅ render_latex tool working end-to-end
- ✅ SSE streaming with agent routing
- ✅ Result queue foundation

**Time Breakdown**:
- Project setup: 6 hours
- Docker Compose: 3 hours
- Database schema: 3 hours
- Tool Registry: 6 hours
- Professor Agent: 8 hours
- Canvas Agent: 6 hours
- SSE + Result Queue: 8 hours

---

### Week 2: Sub-Agents + Tool Calling Integration (40 hours)

**Goal**: Research Agent + Reasoning Agent implementation with tool calling.

#### Days 1-2: Multi-Provider LLM + Research Agent (16 hours)

**Tasks**:
1. Create LLM service layer
   ```typescript
   // backend/src/services/llm/
   // ├─ LLMProvider.ts (interface)
   // ├─ AnthropicProvider.ts (Claude Haiku for Professor, Reasoning, Canvas)
   // ├─ OpenAIProvider.ts (GPT-4o-mini for Research, Memory, Verification)
   // └─ ModelSelector.ts (per-agent model selection)
   ```

2. Implement Research Agent
   ```typescript
   // backend/src/agents/research.ts
   const researchAgentNode = async (state) => {
     const model = getChatModel('openai', 'gpt-4o-mini')
     const tools = toolRegistry.getForAgent('research')
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: RESEARCH_PROMPT },
         { role: 'user', content: state.professorPlan.researchTask }
       ],
       tools: [
         { name: 'search_knowledge_base', schema: ... },
         { name: 'retrieve_concept', schema: ... },
         { name: 'find_prerequisites', schema: ... }
       ]
     })
     
     return { researchResults: response, resultQueue: [response] }
   }
   ```

3. Implement research tools (stubs for now)
   ```typescript
   // backend/src/tools/search.ts
   export const searchKnowledgeBaseTool: Tool = {
     id: 'search_knowledge_base',
     execute: async ({ query }) => {
       // Phase 1: Return mock results
       return { success: true, data: { results: [] } }
     }
   }
   ```

4. Add Research Agent to LangGraph
   ```typescript
   graph.addNode('research', researchAgentNode)
   graph.addConditionalEdges('professor_planning', (state) => {
     if (state.professorPlan.needsResearch) return 'research'
     return 'reasoning'
   })
   ```

**Deliverables**:
- ✅ Multi-provider LLM abstraction
- ✅ Research Agent implemented with tools
- ✅ search_knowledge_base, retrieve_concept, find_prerequisites (stubs)
- ✅ Research Agent integrated in LangGraph workflow
- ✅ Professor can invoke Research Agent

**Time Breakdown**:
- LLM abstraction: 4 hours
- Anthropic + OpenAI clients: 4 hours
- Research Agent implementation: 5 hours
- Research tools (stubs): 2 hours
- Testing: 1 hour

---

#### Days 3-4: Reasoning Agent (16 hours)

**Tasks**:
1. Implement Reasoning Agent
   ```typescript
   // backend/src/agents/reasoning.ts
   const reasoningAgentNode = async (state) => {
     const model = getChatModel('anthropic', 'claude-3-5-haiku-20241022')
     const tools = toolRegistry.getForAgent('reasoning')
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: REASONING_PROMPT },
         { role: 'user', content: state.professorPlan.reasoningTask }
       ],
       tools: [
         { name: 'symbolic_math', schema: ... },
         { name: 'verify_logic', schema: ... },
         { name: 'check_dimensions', schema: ... }
       ]
     })
     
     return { reasoningOutput: response, resultQueue: [response] }
   }
   ```

2. Reasoning Agent system prompt
   ```typescript
   const REASONING_PROMPT = `
   You are the Reasoning Agent for an AI teaching system.
   
   **Your Role**: Solve problems step-by-step, showing all work.
   
   **Output Format**:
   1. State the problem clearly
   2. List known information
   3. Show each step with justification
   4. Verify result (check units, special cases)
   5. State final answer
   
   **Tools Available**:
   - symbolic_math: Solve equations symbolically
   - verify_logic: Check logical consistency
   - check_dimensions: Verify dimensional analysis
   
   Always show your work. Never skip steps.
   `
   ```

3. Implement reasoning tools (stubs)
   ```typescript
   // backend/src/tools/reasoning.ts
   export const symbolicMathTool: Tool = {
     id: 'symbolic_math',
     execute: async ({ equation }) => {
       // Phase 1: Return mock solution
       return { success: true, data: { solution: "x = 2" } }
     }
   }
   ```

4. Add to LangGraph
   ```typescript
   graph.addNode('reasoning', reasoningAgentNode)
   graph.addConditionalEdges('research', (state) => {
     if (state.professorPlan.needsReasoning) return 'reasoning'
     return 'canvas'
   })
   ```

**Deliverables**:
- ✅ Reasoning Agent implemented
- ✅ Step-by-step reasoning output format
- ✅ symbolic_math, verify_logic, check_dimensions tools (stubs)
- ✅ Reasoning Agent system prompt
- ✅ Integrated in LangGraph workflow

**Time Breakdown**:
- Reasoning Agent implementation: 5 hours
- System prompt: 3 hours
- Reasoning tools (stubs): 3 hours
- LangGraph integration: 2 hours
- Testing: 3 hours

---

#### Day 5: Cost Tracking + Integration (8 hours)

**Tasks**:
1. Per-agent cost tracking
   ```typescript
   // backend/src/services/CostTracker.ts
   class CostTracker {
     trackUsage(agentId: string, model: string, tokens: { input: number, output: number }) {
       const cost = calculateCost(model, tokens)
       // Store in UsageLog table
       prisma.usageLog.create({
         data: { agentId, model, inputTokens: tokens.input, outputTokens: tokens.output, cost }
       })
     }
     
     getSessionCost(sessionId: string): number
     enforcebudget(sessionId: string, maxCost: number): boolean
   }
   ```

2. Professor → Research → Reasoning workflow
   ```typescript
   // Test full flow
   const result = await professorGraph.invoke({
     userMessage: "Explain gradient descent"
   })
   // Should route through: Professor → Research → Reasoning → Professor synthesis
   ```

3. Chat UI with agent status
   ```tsx
   // frontend/app/components/AgentStatus.tsx
   <AgentStatus>
     {currentAgent === 'professor' && <ProfessorIcon />}
     {currentAgent === 'research' && <ResearchIcon />}
     {currentAgent === 'reasoning' && <ReasoningIcon />}
     <span>{agentStatusText}</span>
   </AgentStatus>
   ```

4. Test full flow: User question → Professor → Research → Reasoning → Professor synthesis

**Deliverables**:
- ✅ Per-agent cost tracking working
- ✅ Budget enforcement (<$0.01 target)
- ✅ Professor → Research → Reasoning workflow complete
- ✅ Chat UI shows agent routing status
- ✅ Full E2E test passes

**Time Breakdown**:
- Cost tracking service: 3 hours
- Workflow integration: 2 hours
- Agent status UI: 2 hours
- Testing: 1 hour

**Week 2 Total**: 40 hours
- ✅ Multi-provider LLM abstraction (Anthropic + OpenAI)
- ✅ Research Agent with tools (search_knowledge_base, retrieve_concept, find_prerequisites)
- ✅ Reasoning Agent with tools (symbolic_math, verify_logic, check_dimensions)
- ✅ Cost tracking per agent
- ✅ Professor → Research → Reasoning workflow

---

### Week 3: Visualization Tools + Memory Agent (40 hours)

**Goal**: Memory Agent + visualization tools (render_diagram, render_code).

#### Days 1-2: Memory Agent (16 hours)

**Tasks**:
1. Implement Memory Agent
   ```typescript
   // backend/src/agents/memory.ts
   const memoryAgentNode = async (state) => {
     const model = getChatModel('openai', 'gpt-4o-mini')
     const tools = toolRegistry.getForAgent('memory')
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: MEMORY_PROMPT },
         { role: 'user', content: `Context window at ${contextPercentage}%` }
       ],
       tools: [
         { name: 'save_memory', schema: ... },
         { name: 'recall_memory', schema: ... },
         { name: 'compress_messages', schema: ... },
         { name: 'update_config', schema: ... },
         { name: 'create_todo', schema: ... }
       ]
     })
     
     return { memoryOutput: response, resultQueue: [response] }
   }
   ```

2. Memory Agent system prompt (proactive triggers)
   ```typescript
   const MEMORY_PROMPT = `
   You are the Memory Agent for an AI teaching system.
   
   **Your Role**: Proactively manage context and long-term memory.
   
   **Automatic Triggers** (run in background):
   1. **Context >75%**: Compress old messages, keep key concepts
   2. **Professor synthesis complete**: Save important concepts to long-term memory
   3. **User states preference**: Update user config (e.g., "use nabla for gradient")
   4. **Complex concept explained**: Save for future recall
   5. **User sets goal**: Create learning todo
   
   **Tools Available**:
   - save_memory: Save concept to long-term memory
   - recall_memory: Retrieve concepts from past sessions
   - compress_messages: Summarize old messages (saves tokens)
   - update_config: Update user preferences
   - create_todo: Create learning goals
   
   **Example Compression**:
   Input: 50K tokens (detailed conversation about backpropagation)
   Output: 5K tokens (key equations, insights, examples)
   Savings: 45K tokens
   
   Be proactive. Run automatically when triggered.
   `
   ```

3. Implement memory tools
   ```typescript
   // backend/src/tools/memory.ts
   export const saveMemoryTool: Tool = {
     id: 'save_memory',
     execute: async ({ concept, summary, tags }) => {
       await prisma.memory.create({
         data: { concept, summary, tags, sessionId: ... }
       })
       return { success: true }
     }
   }
   
   export const compressMessagesTool: Tool = {
     id: 'compress_messages',
     execute: async ({ messageIds }) => {
       const messages = await prisma.message.findMany({ where: { id: { in: messageIds } } })
       // Use LLM to summarize
       const summary = await summarize(messages)
       // Replace messages with summary
       await prisma.message.deleteMany({ where: { id: { in: messageIds } } })
       await prisma.message.create({ data: { content: summary, role: 'system' } })
       return { success: true, tokensSaved: estimateTokens(messages) - estimateTokens(summary) }
     }
   }
   ```

4. Context window monitoring (trigger at 75%)
   ```typescript
   // backend/src/services/ContextMonitor.ts
   class ContextMonitor {
     async checkContext(sessionId: string) {
       const messages = await getMessages(sessionId)
       const tokens = estimateTokens(messages)
       const maxTokens = 100000 // Claude Haiku context limit
       
       if (tokens > maxTokens * 0.75) {
         // Trigger Memory Agent
         await invokeAgent('memory', {
           action: 'compress',
           sessionId,
           threshold: Math.floor(messages.length * 0.5) // Compress oldest 50%
         })
       }
     }
   }
   ```

**Deliverables**:
- ✅ Memory Agent implemented
- ✅ 5 memory tools working (save_memory, recall_memory, compress_messages, update_config, create_todo)
- ✅ Proactive compression triggers at 75% context
- ✅ Memory Agent runs in background
- ✅ Token savings tracked

**Time Breakdown**:
- Memory Agent implementation: 5 hours
- Memory tools: 5 hours
- Context monitoring: 3 hours
- System prompt: 2 hours
- Testing: 1 hour

---

#### Days 3-4: Visualization Tools (render_diagram + render_code) (16 hours)

**Tasks**:
1. Install Mermaid (already done in Week 1, now frontend integration)
   ```bash
   npm install mermaid
   ```

2. Build Mermaid renderer component
   ```typescript
   // frontend/app/components/MermaidRenderer.tsx
   import mermaid from 'mermaid'
   
   export const MermaidRenderer = ({ diagram }: { diagram: string }) => {
     const [svg, setSvg] = useState('')
     
     useEffect(() => {
       mermaid.initialize({ startOnLoad: false, theme: 'default' })
       mermaid.render('mermaid-' + Date.now(), diagram)
         .then(result => setSvg(result.svg))
         .catch(err => console.error(err))
     }, [diagram])
     
     return <div dangerouslySetInnerHTML={{ __html: svg }} />
   }
   ```

3. Install Monaco Editor
   ```bash
   npm install @monaco-editor/react monaco-editor
   ```

4. Build code renderer (read-only)
   ```typescript
   // frontend/app/components/CodeRenderer.tsx
   import Editor from '@monaco-editor/react'
   
   export const CodeRenderer = ({ code, language }: { code: string, language: string }) => {
     return (
       <Editor
         height="400px"
         language={language}
         value={code}
         theme="vs-dark"
         options={{
           readOnly: true,
           minimap: { enabled: false },
           lineNumbers: 'on',
           scrollBeyondLastLine: false
         }}
       />
     )
   }
   ```

5. Test with examples
   ```typescript
   // Test render_diagram with Mermaid syntax
   <MermaidRenderer diagram="graph TD; A-->B; A-->C;" />
   
   // Test render_code with Python
   <CodeRenderer code="def hello():\n    print('Hello')" language="python" />
   ```

**Deliverables**:
- ✅ Mermaid diagrams render correctly
- ✅ Monaco code editor displays Python, JavaScript, TypeScript
- ✅ Read-only mode enforced
- ✅ Error handling for invalid syntax
- ✅ Works in SSR context (TanStack Start)

**Time Breakdown**:
- Mermaid integration: 4 hours
- MermaidRenderer component: 3 hours
- Monaco integration: 4 hours
- CodeRenderer component: 3 hours
- SSR compatibility: 2 hours

---

#### Day 5: Canvas System + User Preferences (8 hours)

**Tasks**:
1. Canvas system (already implemented in Week 1, now enhance with pages)
   ```typescript
   // frontend/app/components/CanvasContainer.tsx
   <CanvasContainer>
     {pages.map(page => (
       <CanvasPage key={page.id} page={page}>
         {page.toolInvocations.map(invocation => (
           <ToolRenderer key={invocation.id} invocation={invocation} />
         ))}
       </CanvasPage>
     ))}
   </CanvasContainer>
   ```

2. update_config tool
   ```typescript
   // backend/src/tools/config.ts
   export const updateConfigTool: Tool = {
     id: 'update_config',
     execute: async ({ sessionId, key, value }) => {
       await prisma.userConfig.upsert({
         where: { sessionId_key: { sessionId, key } },
         update: { value },
         create: { sessionId, key, value }
       })
       return { success: true }
     }
   }
   ```

3. create_todo tool
   ```typescript
   // backend/src/tools/todo.ts
   export const createTodoTool: Tool = {
     id: 'create_todo',
     execute: async ({ sessionId, description, dueDate }) => {
       await prisma.learningGoal.create({
         data: { sessionId, description, dueDate, status: 'pending' }
       })
       return { success: true }
     }
   }
   ```

4. Test Memory Agent saving preferences
   ```typescript
   // User says: "I prefer using nabla for gradient notation"
   // Memory Agent should invoke update_config('gradient_notation', 'nabla')
   
   // User says: "I want to learn neural networks by next week"
   // Memory Agent should invoke create_todo('Learn neural networks', Date + 7 days)
   ```

**Deliverables**:
- ✅ Canvas system with multiple pages and tabs
- ✅ update_config tool working
- ✅ create_todo tool working
- ✅ Memory Agent saves user preferences
- ✅ Preferences recalled in future sessions

**Time Breakdown**:
- Canvas enhancements: 2 hours
- update_config tool: 2 hours
- create_todo tool: 2 hours
- Preference recall testing: 2 hours

**Week 3 Total**: 40 hours
- ✅ Memory Agent with proactive compression
- ✅ 5 memory tools (save_memory, recall_memory, compress_messages, update_config, create_todo)
- ✅ Context monitoring (triggers at 75%)
- ✅ render_diagram tool (Mermaid)
- ✅ render_code tool (Monaco)
- ✅ Canvas system with pages

---

### Week 4: Parallel Execution + Agent Workflow (40 hours)

**Goal**: Parallel sub-agent execution with result queue + full Professor synthesis.

#### Days 1-2: Parallel Execution (16 hours)

**Tasks**:
1. Implement Promise.all() pattern for independent tasks
   ```typescript
   // backend/src/agents/professor.ts
   const professorPlanningNode = async (state) => {
     const model = getChatModel('anthropic', 'claude-3-5-haiku-20241022')
     const response = await model.invoke({
       messages: [
         { role: 'system', content: PROFESSOR_PROMPT },
         { role: 'user', content: state.userMessage }
       ]
     })
     
     // Analyze task dependencies
     const plan = parseplan(response.content)
     
     // Decide: parallel or sequential?
     if (plan.tasks.every(t => !t.dependencies)) {
       // Launch in parallel
       const parallelResults = await Promise.all([
         plan.needsResearch ? invokeAgent('research', plan.researchTask) : null,
         plan.needsVisualization ? invokeAgent('canvas', plan.visualizationTask) : null,
         plan.needsMemorySave ? invokeAgent('memory', plan.memoryTask) : null
       ].filter(Boolean))
       
       return {
         messages: [response],
         resultQueue: parallelResults,
         executionMode: 'parallel'
       }
     } else {
       // Launch sequentially
       return {
         messages: [response],
         nextAgent: plan.tasks[0].agent,
         executionMode: 'sequential'
       }
     }
   }
   ```

2. Result queue with async collection
   ```typescript
   // backend/src/agents/resultQueue.ts
   class ResultQueue {
     private queue: Array<{
       agentId: string
       taskId: string
       result: any
       timestamp: number
       status: 'pending' | 'complete' | 'failed'
     }> = []
     
     addPending(agentId: string, taskId: string) {
       this.queue.push({ agentId, taskId, result: null, timestamp: Date.now(), status: 'pending' })
     }
     
     complete(taskId: string, result: any) {
       const item = this.queue.find(i => i.taskId === taskId)
       if (item) {
         item.result = result
         item.status = 'complete'
       }
     }
     
     failed(taskId: string, error: any) {
       const item = this.queue.find(i => i.taskId === taskId)
       if (item) {
         item.result = error
         item.status = 'failed'
       }
     }
     
     getAllComplete(): boolean {
       return this.queue.every(i => i.status !== 'pending')
     }
     
     getResults() {
       return this.queue.filter(i => i.status === 'complete').map(i => i.result)
     }
   }
   ```

3. Professor decides: parallel or sequential
   ```typescript
   // Decision logic
   const canParallelize = (tasks: Task[]) => {
     // Check if tasks have no dependencies on each other
     for (const task of tasks) {
       if (task.dependencies.some(dep => tasks.find(t => t.id === dep))) {
         return false
       }
     }
     return true
   }
   ```

4. Test parallel: Research + Canvas simultaneously
   ```typescript
   // Test case: "Explain gradient descent with visualization"
   // Should launch Research (gather info) + Canvas (plot loss surface) in parallel
   // Expected latency: ~5s (vs 7s sequential)
   ```

**Deliverables**:
- ✅ Promise.all() pattern for independent tasks
- ✅ Result queue collects async results
- ✅ Professor decides parallel vs sequential
- ✅ Test: Research + Canvas run simultaneously
- ✅ Latency improvements measured (7s → 5s)

**Time Breakdown**:
- Parallel execution logic: 5 hours
- Result queue implementation: 4 hours
- Professor decision logic: 3 hours
- Testing + latency measurement: 4 hours

---

#### Days 3-4: Verification + Full Workflow (16 hours)

**Tasks**:
1. Verification Agent implementation
   ```typescript
   // backend/src/agents/verification.ts
   const verificationAgentNode = async (state) => {
     const model = getChatModel('openai', 'gpt-4o-mini')
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: VERIFICATION_PROMPT },
         { role: 'user', content: `Verify: ${state.reasoningOutput}` }
       ]
     })
     
     return {
       verified: response.verified,
       confidence: response.confidence,
       issues: response.issues
     }
   }
   ```

2. Full LangGraph StateGraph with all agents
   ```typescript
   // Complete workflow
   const graph = new StateGraph(ProfessorState)
   
   graph.addNode('professor_planning', professorPlanningNode)
   graph.addNode('research', researchAgentNode)
   graph.addNode('reasoning', reasoningAgentNode)
   graph.addNode('canvas', canvasAgentNode)
   graph.addNode('memory', memoryAgentNode)
   graph.addNode('verification', verificationAgentNode)
   graph.addNode('professor_synthesis', professorSynthesisNode)
   
   graph.addEdge('__start__', 'professor_planning')
   
   // Conditional edges for parallel/sequential execution
   graph.addConditionalEdges('professor_planning', (state) => {
     if (state.executionMode === 'parallel') {
       return ['research', 'canvas', 'memory']  // Parallel
     } else {
       return state.nextAgent  // Sequential
     }
   })
   
   graph.addConditionalEdges('reasoning', (state) => {
     if (state.professorPlan.needsVerification) return 'verification'
     return 'professor_synthesis'
   })
   
   graph.addConditionalEdges('verification', (state) => {
     if (state.verified) return 'professor_synthesis'
     return 'reasoning'  // Retry
   })
   
   graph.addEdge('professor_synthesis', END)
   
   export const professorGraph = graph.compile()
   ```

3. Professor synthesis logic
   ```typescript
   const professorSynthesisNode = async (state) => {
     const model = getChatModel('anthropic', 'claude-3-5-haiku-20241022')
     
     // Collect all results from result queue
     const allResults = state.resultQueue
     
     const response = await model.invoke({
       messages: [
         { role: 'system', content: PROFESSOR_SYNTHESIS_PROMPT },
         { role: 'user', content: state.userMessage },
         { role: 'assistant', content: `Research: ${allResults.find(r => r.agent === 'research')?.content}` },
         { role: 'assistant', content: `Reasoning: ${allResults.find(r => r.agent === 'reasoning')?.content}` },
         { role: 'assistant', content: `Visualizations: ${allResults.find(r => r.agent === 'canvas')?.content}` }
       ]
     })
     
     return {
       messages: [response],
       currentAgent: 'professor',
       stage: 'COMPLETE'
     }
   }
   ```

4. Adaptive scaffolding (beginner/intermediate/advanced)
   ```typescript
   const PROFESSOR_PROMPT = `
   You are the Professor Agent for an AI teaching system.
   
   **Adaptive Scaffolding**:
   - **Beginner**: Worked examples (show full solution step-by-step)
   - **Intermediate**: Faded examples (guide with hints, student fills gaps)
   - **Advanced**: Socratic questions (ask questions, let student discover)
   
   Detect user level from their question complexity and adjust.
   `
   ```

**Deliverables**:
- ✅ Verification Agent implemented
- ✅ Full LangGraph StateGraph with all 6 agents
- ✅ Parallel edges in LangGraph (Promise.all pattern)
- ✅ Professor synthesis logic
- ✅ Adaptive scaffolding (3 levels)
- ✅ Complex multi-agent workflows work E2E

**Time Breakdown**:
- Verification Agent: 3 hours
- Full LangGraph StateGraph: 5 hours
- Professor synthesis: 4 hours
- Adaptive scaffolding: 2 hours
- Testing: 2 hours

---

#### Day 5: Prompt Engineering (8 hours)

**Tasks**:
1. Refine Professor prompt (parallel decision-making)
   ```typescript
   const PROFESSOR_PROMPT = `
   You are the Professor Agent, the main orchestrator of an AI teaching system.
   
   **Your Role**:
   1. Analyze user questions
   2. Decide which sub-agents to invoke (Research, Reasoning, Canvas, Memory, Verification)
   3. Decide execution strategy: parallel (independent tasks) or sequential (dependent tasks)
   4. Collect results from sub-agents
   5. Synthesize final teaching response
   
   **When to Parallelize**:
   - Research + Canvas (gathering info + creating visualization are independent)
   - Research + Memory (can save to memory while researching)
   - Canvas + Memory (can visualize while saving concepts)
   
   **When to Use Sequential**:
   - Reasoning → Verification (must verify after reasoning)
   - Research → Reasoning (must have info before problem-solving)
   - Reasoning → Canvas (must have solution before visualizing)
   
   **Output Format** (JSON):
   {
     "executionMode": "parallel" | "sequential",
     "tasks": [
       { "agent": "research", "task": "...", "dependencies": [] },
       { "agent": "canvas", "task": "...", "dependencies": [] }
     ]
   }
   
   Optimize for parallelization when safe. Reduces latency.
   `
   ```

2. Refine sub-agent prompts
   ```typescript
   // Research Agent: Focus on retrieval, not reasoning
   // Reasoning Agent: Step-by-step problem solving, show all work
   // Canvas Agent: Create visualizations based on Professor's request
   // Memory Agent: Proactive triggers, compress when needed
   // Verification Agent: Check correctness, return confidence score
   ```

3. Test Socratic method
   ```typescript
   // Test with advanced user
   // Professor should ask guiding questions instead of giving answers
   // Example: "What happens to the gradient as x approaches infinity?"
   ```

4. Test adaptive scaffolding
   ```typescript
   // Beginner: "Explain gradient descent" → Full worked example
   // Intermediate: "Derive gradient for MSE" → Guided hints
   // Advanced: "Why does momentum help?" → Socratic questions
   ```

**Deliverables**:
- ✅ Professor prompt includes parallel decision logic
- ✅ Sub-agent prompts refined and tested
- ✅ Socratic method works for advanced users
- ✅ Adaptive scaffolding detects user level correctly
- ✅ All prompts produce high-quality teaching responses

**Time Breakdown**:
- Professor prompt refinement: 2 hours
- Sub-agent prompts: 2 hours
- Socratic method testing: 2 hours
- Adaptive scaffolding testing: 2 hours

**Week 4 Total**: 40 hours
- ✅ Parallel execution with Promise.all()
- ✅ Result queue for async sub-agent coordination
- ✅ Verification Agent (optional, conditional)
- ✅ Full LangGraph StateGraph with 6 agents
- ✅ Professor synthesis logic
- ✅ Adaptive scaffolding (beginner/intermediate/advanced)
- ✅ Refined prompts for all agents

---

### Week 5: plot_math Tool + Polish (40 hours)

**Goal**: GeoGebra integration + UI polish + Memory recall + Parallel execution optimization.

#### Days 1-2: GeoGebra Integration (16 hours)

**Tasks**:
1. Load GeoGebra API
   ```html
   <!-- index.html -->
   <script src="https://www.geogebra.org/apps/deployggb.js"></script>
   ```

2. Build GeoGebra renderer
   ```typescript
   // frontend/app/components/GeoGebraRenderer.tsx
   import { useEffect, useRef } from 'react'
   
   export const GeoGebraRenderer = ({ commands }: { commands: string[] }) => {
     const appletRef = useRef<any>(null)
     
     useEffect(() => {
       const params = {
         appName: "classic",
         width: 800,
         height: 600,
         showToolBar: true,
         showAlgebraInput: true,
         showMenuBar: false
       }
       
       const applet = new window.GGBApplet(params, true)
       applet.inject('ggb-element')
       
       applet.registerClientListener((event) => {
         if (event.type === 'appLoaded') {
           // Execute commands
           commands.forEach(cmd => applet.evalCommand(cmd))
         }
       })
       
       appletRef.current = applet
     }, [commands])
     
     return <div id="ggb-element" />
   }
   ```

3. Implement plot_math tool
   ```typescript
   // backend/src/tools/plotMath.ts
   export const plotMathTool: Tool = {
     id: 'plot_math',
     name: 'Plot Math',
     category: 'visualization',
     schema: {
       name: 'plot_math',
       parameters: {
         type: 'object',
         properties: {
           commands: {
             type: 'array',
             items: { type: 'string' },
             description: 'GeoGebra commands to execute'
           },
           title: { type: 'string' }
         },
         required: ['commands']
       }
     },
     execute: async ({ commands, title }) => {
       return {
         success: true,
         data: { type: 'geogebra', commands, title }
       }
     }
   }
   ```

4. Test with examples
   ```typescript
   // Test: 2D function plot
   <GeoGebraRenderer commands={['f(x) = x^2', 'Plot(f, -10, 10)']} />
   
   // Test: Loss surface
   <GeoGebraRenderer commands={[
     'f(x,y) = x^2 + y^2',
     'Surface(f, -5, 5, -5, 5)',
     'Point((-2, 3))'  // Starting point for gradient descent
   ]} />
   
   // Test: Gradient descent animation
   <GeoGebraRenderer commands={[
     'f(x,y) = (x-2)^2 + (y+1)^2',
     'StartAnimation()'
   ]} />
   ```

**Deliverables**:
- ✅ GeoGebra API loaded and working
- ✅ GeoGebraRenderer component embeds applet
- ✅ plot_math tool invocation works E2E
- ✅ Can plot 2D functions, 3D surfaces
- ✅ Interactive manipulation works

**Time Breakdown**:
- API integration: 3 hours
- GeoGebraRenderer component: 5 hours
- plot_math tool: 3 hours
- Testing: 3 hours
- Animation support: 2 hours

---

#### Days 3-4: Memory Recall + Parallel Execution Optimization (16 hours)

**Tasks**:
1. Memory recall in Professor planning
   ```typescript
   const professorPlanningNode = async (state) => {
     // Check if we should recall from memory
     const needsRecall = detectsRecallNeed(state.userMessage)
     
     if (needsRecall) {
       // Invoke Memory Agent to recall concepts
       const memoryResult = await invokeAgent('memory', {
         action: 'recall',
         query: extractConcepts(state.userMessage)
       })
       
       // Add recalled concepts to context
       state.messages.push({
         role: 'system',
         content: `Recalled from memory: ${memoryResult.concepts.join(', ')}`
       })
     }
     
     // Continue with planning...
   }
   ```

2. Parallel execution optimization
   ```typescript
   // Optimize task distribution
   const optimizeExecution = (tasks: Task[]) => {
     // Group independent tasks for parallel execution
     const independentGroups = []
     const remaining = [...tasks]
     
     while (remaining.length > 0) {
       const group = []
       for (const task of remaining) {
         if (!task.dependencies.some(dep => group.find(t => t.id === dep))) {
           group.push(task)
         }
       }
       independentGroups.push(group)
       remaining = remaining.filter(t => !group.includes(t))
     }
     
     return independentGroups
   }
   ```

3. Measure latency improvements
   ```typescript
   // Benchmarks
   // Sequential: Research (3s) → Reasoning (2s) → Canvas (2s) = 7s
   // Parallel: Promise.all([Research (3s), Canvas (2s)]) → Reasoning (2s) = 5s
   // Savings: 2s (28% faster)
   ```

4. UI polish (styling, animations, sub-agent status)
   ```typescript
   // Enhanced agent status UI
   <AgentStatus>
     <AgentStatusBar agents={['professor', 'research', 'reasoning', 'canvas', 'memory']} />
     <AgentTimeline events={agentEvents} />
     <ParallelIndicator mode={executionMode} />  {/* NEW: Shows if parallel */}
   </AgentStatus>
   ```

**Deliverables**:
- ✅ Memory recall works in Professor planning
- ✅ Parallel execution optimized (groups independent tasks)
- ✅ Latency improvements measured and verified
- ✅ UI shows parallel execution status
- ✅ Agent status timeline shows all agents

**Time Breakdown**:
- Memory recall integration: 4 hours
- Parallel optimization: 4 hours
- Latency benchmarking: 2 hours
- UI polish: 4 hours
- Testing: 2 hours

---

#### Day 5: Error Handling + Session Management (8 hours)

**Tasks**:
1. Error handling (tool failures, LLM errors, sub-agent timeouts)
   ```typescript
   // backend/src/agents/errorHandler.ts
   class AgentErrorHandler {
     async handleToolFailure(toolId: string, error: Error) {
       // Log error
       // Retry with fallback
       // Notify Professor Agent
     }
     
     async handleAgentTimeout(agentId: string) {
       // Mark agent as failed
       // Continue with partial results
       // Professor synthesizes with available data
     }
     
     async handleLLMError(error: Error) {
       // Switch to fallback provider
       // Retry with exponential backoff
     }
   }
   ```

2. Session management (pause/resume)
   ```typescript
   // frontend/app/components/SessionControls.tsx
   <SessionControls>
     <PauseButton onClick={pauseSession} />  {/* Save state, stop streaming */}
     <ResumeButton onClick={resumeSession} />  {/* Load state, continue */}
     <NewSessionButton onClick={createNewSession} />
   </SessionControls>
   ```

3. Session list page
   ```typescript
   // frontend/app/routes/sessions.tsx
   <SessionListPage>
     {sessions.map(session => (
       <SessionCard key={session.id} session={session}>
         <SessionTitle>{session.title}</SessionTitle>
         <SessionDate>{session.createdAt}</SessionDate>
         <SessionPreview>{session.lastMessage}</SessionPreview>
         <ResumeButton />
       </SessionCard>
     ))}
   </SessionListPage>
   ```

**Deliverables**:
- ✅ Tool failures handled gracefully
- ✅ Agent timeouts don't break workflow
- ✅ LLM errors retry with fallback
- ✅ Session pause/resume works
- ✅ Session list page functional

**Time Breakdown**:
- Error handling: 4 hours
- Session management: 2 hours
- Session list page: 2 hours

**Week 5 Total**: 40 hours
- ✅ plot_math tool (GeoGebra integration)
- ✅ Memory recall in Professor planning
- ✅ Parallel execution optimization
- ✅ Latency improvements verified (7s → 5s)
- ✅ UI polish with parallel execution indicators
- ✅ Error handling for tool/agent/LLM failures
- ✅ Session management (pause/resume)

---

### Week 6: Testing + Documentation (40 hours)

**Goal**: Stable, tested MVP with documentation. Ready for user feedback.

#### Days 1-2: Unit Testing (16 hours)

**Tasks**:
1. Setup testing framework
   ```bash
   npm install -D vitest @testing-library/react @testing-library/user-event
   npm install -D @vitest/ui jsdom
   ```

2. Write unit tests for tools
   ```typescript
   // backend/src/tools/__tests__/renderLatex.test.ts
   describe('renderLatexTool', () => {
     it('should render valid LaTeX', async () => {
       const result = await renderLatexTool.execute({ equation: 'E = mc^2' })
       expect(result.success).toBe(true)
       expect(result.data.type).toBe('latex')
     })
   })
   ```

3. Write tests for agents
   ```typescript
   // backend/src/agents/__tests__/professor.test.ts
   describe('Professor Agent', () => {
     it('should decide parallel execution for independent tasks', async () => {
       const state = { userMessage: 'Explain gradient descent with visualization' }
       const result = await professorPlanningNode(state)
       expect(result.executionMode).toBe('parallel')
       expect(result.tasks).toContainEqual({ agent: 'research', ... })
       expect(result.tasks).toContainEqual({ agent: 'canvas', ... })
     })
   })
   ```

4. Write tests for parallel execution
   ```typescript
   // backend/src/agents/__tests__/parallelExecution.test.ts
   describe('Parallel Execution', () => {
     it('should run independent agents in parallel', async () => {
       const start = Date.now()
       const results = await Promise.all([
         invokeAgent('research', 'task1'),  // 3s
         invokeAgent('canvas', 'task2')     // 2s
       ])
       const duration = Date.now() - start
       expect(duration).toBeLessThan(3500)  // Should be ~3s, not 5s
     })
   })
   ```

5. Write tests for Memory Agent
   ```typescript
   // backend/src/agents/__tests__/memory.test.ts
   describe('Memory Agent', () => {
     it('should compress when context >75%', async () => {
       const messages = createMockMessages(80)  // 80K tokens
       await contextMonitor.checkContext(sessionId)
       const compressed = await getMessages(sessionId)
       expect(estimateTokens(compressed)).toBeLessThan(40000)  // <50% of original
     })
   })
   ```

**Deliverables**:
- ✅ 80%+ code coverage on critical paths
- ✅ All tools tested (render_latex, render_diagram, render_code, plot_math)
- ✅ All agents tested (Professor, Research, Reasoning, Canvas, Memory, Verification)
- ✅ Parallel execution tested
- ✅ Memory Agent compression tested
- ✅ LangGraph workflows tested

**Time Breakdown**:
- Test setup: 2 hours
- Tool tests: 3 hours
- Agent tests: 5 hours
- Parallel execution tests: 2 hours
- Memory Agent tests: 2 hours
- LangGraph workflow tests: 2 hours

---

#### Days 3-4: Integration Testing (16 hours)

**Tasks**:
1. End-to-end test scenarios
   ```typescript
   // tests/e2e/teachingFlow.test.ts
   describe('Full Teaching Flow', () => {
     it('should complete: Question → Professor → Research → Reasoning → Canvas → Synthesis', async () => {
       const response = await request(app)
         .post('/api/chat')
         .send({ message: 'Explain gradient descent', sessionId })
       
       expect(response.body.stage).toBe('COMPLETE')
       expect(response.body.agents).toContain('professor')
       expect(response.body.agents).toContain('research')
       expect(response.body.agents).toContain('reasoning')
       expect(response.body.agents).toContain('canvas')
     })
     
     it('should parallelize independent tasks', async () => {
       const start = Date.now()
       await request(app)
         .post('/api/chat')
         .send({ message: 'Explain backprop with diagram', sessionId })
       const duration = Date.now() - start
       expect(duration).toBeLessThan(6000)  // Parallel execution should be <6s
     })
     
     it('should compress context when >75%', async () => {
       // Fill context with 80K tokens
       for (let i = 0; i < 20; i++) {
         await request(app).post('/api/chat').send({ message: longMessage, sessionId })
       }
       
       const messages = await getMessages(sessionId)
       const tokens = estimateTokens(messages)
       expect(tokens).toBeLessThan(60000)  // Memory Agent should have compressed
     })
   })
   ```

2. Manual testing with real STEM questions
   ```
   Test cases:
   - "Explain Maxwell's equations" (Physics)
   - "Derive the quadratic formula" (Math)
   - "How does quicksort work?" (CS)
   - "Explain DNA replication" (Biology)
   - "Balance this equation: C6H12O6 + O2 → CO2 + H2O" (Chemistry)
   ```

3. Performance testing (latency, streaming)
   ```typescript
   // tests/performance/latency.test.ts
   describe('Performance', () => {
     it('should have <3s first token latency', async () => {
       const start = Date.now()
       const stream = await streamChat({ message: 'Explain gradient descent', sessionId })
       const firstToken = await stream.next()
       const latency = Date.now() - start
       expect(latency).toBeLessThan(3000)
     })
   })
   ```

4. Cost analysis
   ```typescript
   // tests/cost/costTracking.test.ts
   describe('Cost Tracking', () => {
     it('should average <$0.01 per interaction', async () => {
       const interactions = []
       for (let i = 0; i < 100; i++) {
         const cost = await sendMessage(testQuestions[i])
         interactions.push(cost)
       }
       const avgCost = interactions.reduce((a, b) => a + b, 0) / interactions.length
       expect(avgCost).toBeLessThan(0.01)
     })
   })
   ```

**Deliverables**:
- ✅ E2E tests passing for full teaching flow
- ✅ Parallel execution tested E2E
- ✅ Memory Agent compression tested E2E
- ✅ Manual testing complete (5 STEM domains)
- ✅ Performance verified (<3s first token)
- ✅ Cost verified (<$0.01 average)
- ✅ No critical bugs

**Time Breakdown**:
- E2E test setup: 2 hours
- Writing E2E tests: 5 hours
- Manual testing: 3 hours
- Performance testing: 2 hours
- Cost analysis: 2 hours
- Bug fixes: 2 hours

---

#### Day 5: Documentation (8 hours)

**Tasks**:
1. Write README.md (updated for v3.0)
   ```markdown
   # Knowledge-Board
   
   > **Architecture**: Professor + Functional Sub-agents | Parallel Execution | Memory Agent
   
   ## Features
   - Professor Agent orchestrates teaching
   - Functional sub-agents (Research, Reasoning, Canvas, Memory, Verification)
   - Parallel execution (7s → 5s latency improvement)
   - Proactive Memory Agent (auto-compress at 75%)
   - General STEM (Math, Physics, CS, Biology, Chemistry)
   
   ## Setup
   [Day 1 checklist]
   
   ## Architecture
   [Professor + sub-agents diagram]
   ```

2. Write API documentation
   ```markdown
   # API Documentation
   
   ## POST /api/chat
   - Starts teaching interaction
   - Streams SSE events: token, agent-routing, tool-call, tool-result
   
   ## SSE Events
   - `token`: LLM response tokens
   - `agent-routing`: Professor → sub-agent transitions
   - `tool-call`: Canvas Agent tool invocations
   - `tool-result`: Tool execution results
   ```

3. Write developer guide
   ```markdown
   # Developer Guide
   
   ## Adding New Sub-Agents
   1. Create agent file: `backend/src/agents/newAgent.ts`
   2. Implement node function
   3. Add to LangGraph StateGraph
   4. Add conditional edges
   
   ## Adding New Tools
   1. Create tool file: `backend/src/tools/newTool.ts`
   2. Define JSON Schema
   3. Implement execute() handler
   4. Register in Tool Registry
   5. Assign to agent (toolRegistry.assignToAgent())
   ```

4. Record demo video
   ```
   Demo script:
   1. Ask: "Explain gradient descent"
   2. Show: Professor → Research → Reasoning workflow
   3. Show: LaTeX equations rendering
   4. Ask: "Show me a visualization"
   5. Show: Canvas Agent creates GeoGebra plot
   6. Show: Memory Agent compresses context
   7. Show: Parallel execution (Research + Canvas simultaneously)
   ```

**Deliverables**:
- ✅ README.md updated to v3.0
- ✅ API documentation complete
- ✅ Developer guide complete
- ✅ Demo video (3-5 min)
- ✅ All documentation reflects Professor + sub-agents architecture

**Time Breakdown**:
- README update: 2 hours
- API docs: 2 hours
- Developer guide: 2 hours
- Demo video: 2 hours

**Week 6 Total**: 40 hours
- ✅ Unit tests (80%+ coverage on tools, agents, parallel execution, Memory Agent)
- ✅ E2E tests (full teaching flow, parallel execution, Memory compression)
- ✅ Manual testing (5 STEM domains)
- ✅ Performance verified (<3s first token)
- ✅ Cost verified (<$0.01 average)
- ✅ Documentation complete (README, API docs, developer guide, demo video)
- ✅ MVP ready for user feedback

---

## Success Metrics

### MVP Success Criteria (End of Week 6)

**Technical Metrics**:
- ✅ 80%+ uptime in local dev
- ✅ <3s first token latency
- ✅ <$0.01 avg cost per interaction
- ✅ 80%+ code coverage on critical paths

**Functional Metrics**:
- ✅ Can teach 10+ ML concepts with visualizations
- ✅ 4-stage workflow completes successfully 90%+ of time
- ✅ All 4 visualization tools working
- ✅ Verification catches >70% of obvious errors

**User Metrics** (gather from 5-10 testers):
- ✅ 4+ star rating (out of 5)
- ✅ Users prefer over ChatGPT for ML learning (subjective)
- ✅ >50% engagement rate (users ask follow-up questions)
- ✅ Low error rate (<10% failed responses)

**Decision Gate**: If metrics not met, extend MVP phase by 1-2 weeks before moving to Phase 2.

---

## Risk Mitigation

### High-Impact Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| **LLM API outages** | Medium | High | • Implement fallback provider<br>• Cache responses (ethical consideration)<br>• Graceful degradation |
| **GeoGebra performance issues** | Medium | Medium | • Have Mafs ready as alternative<br>• Limit canvas complexity<br>• Server-side rendering option |
| **Streaming complexity** | Medium | High | • Prototype SSE early (Week 2)<br>• Simplify block parser if needed<br>• Fallback to polling |
| **Cost overruns** | Low | High | • Strict budget enforcement<br>• Use Tier 1 models aggressively<br>• Monitor costs daily |
| **Scope creep** | High | Medium | • Ruthlessly defer features<br>• Weekly scope review<br>• "No" is default answer |

### Contingency Plans

**If behind schedule by Week 3**:
- ❌ Cut GeoGebra (defer to Phase 2)
- ✅ Keep LaTeX + Mermaid + Monaco (essentials)
- ❌ Cut adaptive scaffolding (use single approach)

**If behind schedule by Week 5**:
- ❌ Cut UI polish
- ❌ Reduce testing coverage (focus on critical paths)
- ✅ Deliver basic working prototype

**If cost exceeds $0.02 per interaction**:
- Switch all Tier 2 to Tier 1 models (accept quality hit)
- Reduce context window (use last 5 messages instead of 10)
- Implement aggressive caching

---

## Post-MVP Roadmap

### Phase 2: Production Features (Weeks 7-12)

**Priority 1: Multi-Agent (Weeks 7-8)**
- Integrate LangGraph
- Build Math Expert, ML Expert, Implementation Expert
- Supervisor routing
- **Goal**: Better quality for specialized topics

**Priority 2: Code Execution (Weeks 9-10)**
- Setup Judge0
- Interactive Monaco editor
- Execution API
- **Goal**: Verify code works, not just displays

**Priority 3: User Accounts (Weeks 11-12)**
- NextAuth.js integration
- User dashboard
- Progress tracking
- **Goal**: Personalized learning experience

**Priority 4: Production Deployment (Week 12)**
- Deploy to Railway/Fly.io
- SSL, monitoring, logging
- Cost alerts
- **Goal**: Real users can access

---

### Phase 3: Learning Platform (Months 4-6)

**Spaced Repetition**:
- Quiz generation
- Spaced review scheduling
- Mastery tracking

**Curriculum Builder**:
- Structured learning paths
- Prerequisite enforcement
- Recommended next topics

**Advanced Visualizations**:
- 3D embeddings
- Attention heatmaps
- TensorBoard integration

**Mobile Support**:
- Responsive design
- Progressive Web App

---

## Getting Started

### Day 1 Checklist

```bash
# 1. Clone or create repo
mkdir knowledge-board && cd knowledge-board
git init

# 2. Copy specification files
# - agent.md
# - spec.md
# - tools.md
# - implementation-plan.md (this file)

# 3. Create directory structure
mkdir -p frontend backend
mkdir -p backend/src/{routes,services,types}

# 4. Setup Docker Compose
# Copy docker-compose.yml from spec.md
touch .env

# 5. Initialize backend
cd backend
npm init -y
npm install express typescript @types/express prisma @prisma/client
npm install @anthropic-ai/sdk openai zod ioredis
npm install -D ts-node tsx nodemon @types/node

# 6. Initialize frontend
cd ../frontend
npm create @tanstack/start@latest .
npm install zustand @tanstack/react-query
npm install katex mermaid @monaco-editor/react
npm install -D tailwindcss postcss autoprefixer

# 7. Setup Prisma
cd ../backend
npx prisma init
# Copy schema.prisma from spec.md
npx prisma generate
npx prisma migrate dev --name init

# 8. Start services
docker-compose up -d

# 9. Start development servers
cd backend && npm run dev &
cd frontend && npm run dev &

# 10. Open browser
open http://localhost:3000
```

### First Commit

```bash
git add .
git commit -m "Initial commit: Project setup complete

- Monorepo structure (frontend + backend)
- Docker Compose (PostgreSQL + Redis)
- Prisma schema with all tables
- Basic Express server
- TanStack Start frontend shell
- Environment variables configured

Ready to start Week 1 development."
```

---

## Daily Standup Template

Use this template for daily progress tracking:

```markdown
## Day X - [Date]

### Completed ✅
- Task 1
- Task 2

### In Progress 🔄
- Task 3 (50% done, blocked by X)

### Blocked 🚫
- Issue with Y, need to research Z

### Tomorrow's Plan 📅
- Complete Task 3
- Start Task 4

### Notes 📝
- Discovered better approach for X
- Consider refactoring Y (defer to Phase 2)
```

---

## Conclusion

This plan provides a **realistic 6-week path to MVP** for a full-time developer with high backend/DevOps comfort.

**Key Success Factors**:
1. **Ruthless prioritization**: Defer non-essential features
2. **Weekly reviews**: Adjust scope if behind schedule
3. **Early integration**: Test streaming/LLM in Week 2 (highest risk)
4. **User testing**: Get feedback in Week 6 before Phase 2

**Expected Outcome**:
By Week 6, you'll have a working AI teaching tool that can explain ML concepts with rich visualizations, streaming responses, and cost-optimized LLM usage—ready to gather real user feedback and validate the teaching approach.

**Next Steps**:
1. Review this plan
2. Confirm scope and timeline
3. Setup development environment (Day 1 checklist)
4. Start Week 1: Foundation

Let's build something amazing! 🚀
