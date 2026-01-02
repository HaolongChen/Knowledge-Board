# Backend Specification - Knowledge-Board

**Architecture**: Express.js + TypeScript + LangGraph.js + Prisma + PostgreSQL + Redis

---

## Directory Structure

```
backend/
├── src/
│   ├── agents/              # LangGraph agent implementations
│   │   ├── professor.ts     # Main orchestrator (Claude Haiku)
│   │   ├── research.ts      # Information retrieval (GPT-4o-mini)
│   │   ├── reasoning.ts     # Problem solving (Claude Haiku)
│   │   ├── canvas.ts        # Visualization tools (Claude Haiku)
│   │   ├── memory.ts        # Context management (GPT-4o-mini)
│   │   ├── verification.ts  # Correctness checking (GPT-4o-mini)
│   │   └── index.ts         # Agent registry
│   ├── services/
│   │   ├── llm/
│   │   │   ├── LLMProvider.ts      # Interface
│   │   │   ├── AnthropicProvider.ts # Claude implementation
│   │   │   ├── OpenAIProvider.ts    # OpenAI implementation
│   │   │   └── ModelSelector.ts     # Per-agent model selection
│   │   ├── ToolRegistry.ts         # Tool management
│   │   ├── CostTracker.ts          # Usage & cost tracking
│   │   ├── ContextMonitor.ts       # Memory Agent triggers
│   │   └── ResultQueue.ts          # Parallel execution results
│   ├── tools/
│   │   ├── renderLatex.ts          # KaTeX LaTeX rendering
│   │   ├── renderDiagram.ts        # Mermaid diagrams
│   │   ├── renderCode.ts           # Monaco code display
│   │   ├── plotMath.ts             # GeoGebra integration
│   │   ├── memory/
│   │   │   ├── saveMemory.ts       # Save to long-term memory
│   │   │   ├── recallMemory.ts     # Retrieve from memory
│   │   │   ├── compressMessages.ts # Summarize old messages
│   │   │   ├── updateConfig.ts     # User preferences
│   │   │   └── createTodo.ts       # Learning goals
│   │   └── index.ts                # Tool registry
│   ├── controllers/
│   │   ├── chat.ts                 # SSE streaming endpoint
│   │   └── session.ts              # Session management
│   ├── types/
│   │   ├── agent.ts                # Agent types
│   │   ├── tool.ts                 # Tool interfaces
│   │   └── state.ts                # LangGraph state
│   ├── prisma/
│   │   └── schema.prisma           # Database schema
│   └── index.ts                    # Express app entry
├── tests/
│   ├── unit/
│   │   ├── tools/                  # Tool unit tests
│   │   ├── agents/                 # Agent unit tests
│   │   └── services/               # Service unit tests
│   ├── integration/
│   │   ├── workflow.test.ts        # E2E workflow tests
│   │   ├── parallel.test.ts        # Parallel execution tests
│   │   └── memory.test.ts          # Memory Agent tests
│   └── helpers/
│       ├── mockLLM.ts              # LLM mocking utilities
│       └── fixtures.ts             # Test data
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
└── SPEC.md (this file)
```

---

## Tech Stack

- **Runtime**: Node.js 22 LTS
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **AI Orchestration**: LangGraph.js 0.x
- **LLM Providers**: 
  - Anthropic SDK (Claude Haiku)
  - OpenAI SDK (GPT-4o-mini)
- **Database**: PostgreSQL 16 + Prisma ORM
- **Cache**: Redis 7
- **Testing**: Vitest + Testing Library
- **Validation**: Zod
- **HTTP**: express, cors, helmet
- **Streaming**: Server-Sent Events (SSE)

---

## Key Features

### 1. Multi-Agent Orchestration (LangGraph)

**Professor Agent** (Main Orchestrator):
- Analyzes user question
- Decides execution strategy (parallel vs sequential)
- Invokes sub-agents via LangGraph StateGraph
- Collects results from result queue
- Synthesizes final teaching response

**Sub-Agents**:
- **Research Agent**: search_knowledge_base, retrieve_concept, find_prerequisites
- **Reasoning Agent**: symbolic_math, verify_logic, check_dimensions
- **Canvas Agent**: render_latex, render_diagram, render_code, plot_math
- **Memory Agent**: save_memory, recall_memory, compress_messages, update_config, create_todo
- **Verification Agent**: Checks correctness (optional)

### 2. Parallel Execution

**Pattern**: Promise.all() for independent tasks
- Research + Canvas can run simultaneously
- Results append to queue asynchronously
- Professor decides parallel vs sequential based on dependencies

**Result Queue**:
```typescript
interface ResultQueue {
  queue: Array<{
    agentId: string
    taskId: string
    result: any
    timestamp: number
    status: 'pending' | 'complete' | 'failed'
  }>
  add(agentId: string, result: any): void
  complete(taskId: string, result: any): void
  failed(taskId: string, error: any): void
  getAllComplete(): boolean
  getResults(): any[]
}
```

### 3. Tool Calling Architecture

**Tool Registry**:
```typescript
interface Tool {
  id: string
  name: string
  category: 'visualization' | 'memory' | 'reasoning'
  schema: JSONSchema  // OpenAI/Anthropic function calling format
  execute: (params: any) => Promise<ToolResult>
  assignedAgents: string[]  // Which agents can use this tool
}
```

**Tool Execution Flow**:
1. Agent invokes tool via LLM function calling
2. Backend intercepts tool call
3. ToolRegistry.execute() runs tool logic
4. Result streamed back to agent
5. Agent incorporates result in response

### 4. Memory Agent (Proactive)

**Automatic Triggers**:
1. Context >75% → compress_messages
2. Professor synthesis complete → save_memory
3. User states preference → update_config
4. Complex concept explained → save_memory
5. User sets goal → create_todo

**Context Monitoring**:
```typescript
class ContextMonitor {
  async checkContext(sessionId: string) {
    const tokens = await estimateTokens(sessionId)
    if (tokens > MAX_TOKENS * 0.75) {
      await invokeAgent('memory', { action: 'compress', sessionId })
    }
  }
}
```

### 5. Cost Tracking

**Per-Agent Tracking**:
```typescript
interface UsageLog {
  id: string
  sessionId: string
  agentId: string  // 'professor', 'research', 'reasoning', 'canvas', 'memory', 'verification'
  model: string    // 'claude-3-5-haiku-20241022', 'gpt-4o-mini'
  inputTokens: number
  outputTokens: number
  cost: number     // Calculated from model pricing
  timestamp: DateTime
}
```

**Budget Enforcement**:
- Track cost per session
- Enforce <$0.01 per interaction limit
- Alert if approaching budget

---

## API Endpoints

### POST /api/chat

**Request**:
```typescript
{
  sessionId: string
  message: string
}
```

**Response**: Server-Sent Events (SSE)

**Event Types**:
1. `token`: LLM response tokens
2. `agent-routing`: Professor → sub-agent transitions
3. `tool-call`: Canvas Agent tool invocations
4. `tool-result`: Tool execution results
5. `error`: Error messages
6. `complete`: Workflow finished

**Example SSE Stream**:
```
event: agent-routing
data: {"from":"professor","to":"research","timestamp":"2026-01-01T00:00:00Z"}

event: token
data: {"content":"Let me search for information about gradient descent..."}

event: agent-routing
data: {"from":"research","to":"reasoning","timestamp":"2026-01-01T00:00:05Z"}

event: tool-call
data: {"tool":"render_latex","params":{"equation":"\\nabla f(x)"}}

event: tool-result
data: {"success":true,"data":{"type":"latex","content":"\\nabla f(x)"}}

event: complete
data: {"status":"success","cost":0.008}
```

---

## Database Schema (Prisma)

**See**: `/home/haolong/Knowledge-Board/spec.md` for full schema

**Key Models**:
- Session
- Message (with agentType field)
- Page (canvas pages)
- ToolInvocation
- Memory (long-term concept storage)
- UserConfig (preferences)
- LearningGoal (todos)
- UsageLog (cost tracking)

---

## Testing Strategy

### Unit Tests (80%+ coverage)

**Tools**:
- renderLatex: Valid/invalid LaTeX, display modes
- renderDiagram: Mermaid syntax validation
- renderCode: Multi-language support
- plotMath: GeoGebra commands
- Memory tools: save, recall, compress, config, todo

**Agents**:
- Professor: Parallel vs sequential decision logic
- Research: Tool invocation
- Reasoning: Step-by-step output format
- Canvas: Multiple tool orchestration
- Memory: Proactive triggers
- Verification: Correctness checking

**Services**:
- ToolRegistry: Register, execute, filter by agent
- CostTracker: Token counting, budget enforcement
- ContextMonitor: 75% threshold detection
- ResultQueue: Async collection, completion detection

### Integration Tests (E2E)

**Workflows**:
- Full teaching flow: Question → Professor → Research → Reasoning → Canvas → Synthesis
- Parallel execution: Research + Canvas simultaneously (verify <6s latency)
- Memory compression: Fill context to 80K tokens, verify compression to <40K
- Cost tracking: 100 interactions, verify <$0.01 average

**Performance**:
- First token latency <3s
- Parallel execution reduces latency (7s → 5s)
- Memory compression saves 45K tokens

---

## Development Workflow

### TDD Approach

1. **Write test first**
   ```typescript
   describe('Professor Agent', () => {
     it('should parallelize independent tasks', async () => {
       const result = await professorPlanningNode({
         userMessage: 'Explain gradient descent with visualization'
       })
       expect(result.executionMode).toBe('parallel')
       expect(result.tasks).toHaveLength(2)
     })
   })
   ```

2. **Implement minimal code to pass test**
3. **Run tests**: `npm test`
4. **Fix failures immediately**
5. **Refactor if needed**
6. **Repeat**

### Test Commands

```bash
# Run all tests
npm test

# Run specific suite
npm test -- agents/professor

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

---

## Environment Variables

```bash
# .env.example
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/knowledge_board

# Redis
REDIS_URL=redis://localhost:6379

# LLM Providers
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# Cost Limits
MAX_COST_PER_SESSION=0.05
COST_ALERT_THRESHOLD=0.01

# Context Window
MAX_CONTEXT_TOKENS=100000
COMPRESSION_THRESHOLD=0.75
```

---

## Next Steps

1. Initialize backend project
2. Setup Prisma with PostgreSQL
3. Install dependencies (LangGraph, Anthropic, OpenAI)
4. Implement Tool Registry (Week 1 Day 3-4)
5. Implement Professor Agent (Week 1 Day 3-4)
6. Implement Canvas Agent + render_latex (Week 1 Day 3-4)
7. Setup SSE streaming (Week 1 Day 5)
8. Implement Result Queue (Week 1 Day 5)

**Status**: Ready for Week 1 Days 1-2 (Project Setup)
