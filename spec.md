# Technical Specification - Knowledge-Board AI Teaching Platform

**Version**: 3.0 (Professor + Sub-agents Architecture)  
**Date**: December 31, 2025  
**Target**: General STEM Teaching | LangGraph-First | 6-8 Week MVP Timeline

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Database Schema](#database-schema)
3. [API Contracts](#api-contracts)
4. [Frontend Architecture](#frontend-architecture)
5. [Infrastructure](#infrastructure)
6. [Security](#security)
7. [Performance](#performance)
8. [Deployment](#deployment)

---

## System Architecture

### High-Level Architecture (LangGraph-First, Multi-Agent from Day 1)

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT (Browser)                           │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐    │
│  │  React 19 + TanStack Start (SSR)                          │    │
│  │  ├─ Zustand (State Management)                            │    │
│  │  ├─ TanStack Query (Server State)                         │    │
│  │  └─ Tailwind + shadcn/ui (Styling)                        │    │
│  └───────────────────────────────────────────────────────────┘    │
│                              │                                      │
│                              │ SSE (Server-Sent Events)             │
│                              │ REST API + Tool Results              │
└──────────────────────────────┼──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                      BACKEND (Node.js)                              │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐    │
│  │  Express.js Server                                        │    │
│  │  ├─ TypeScript                                            │    │
│  │  ├─ Streaming Controllers                                 │    │
│  │  └─ Tool Execution Layer (Execute tools, return results) │    │
│  └───────────────────────────────────────────────────────────┘    │
│                              │                                      │
│  ┌───────────────────────────┼──────────────────────────────┐    │
│  │  Teaching Service Layer   │                              │    │
│  ├───────────────────────────┼──────────────────────────────┤    │
│  │  ┌────────────────────────▼────────────────────────────┐ │    │
 │  │  │  LangGraph Orchestration (StateGraph)                │ │    │
 │  │  │  ├─ Professor Agent (Main orchestrator)            │ │    │
 │  │  │  ├─ Research Agent (Gathers information)           │ │    │
 │  │  │  ├─ Reasoning Agent (Problem-solving)              │ │    │
 │  │  │  ├─ Canvas Agent (All visualizations)              │ │    │
 │  │  │  └─ Verification Agent (Optional, conditional)      │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  │                             │                              │    │
│  │  ┌──────────────────────────▼─────────────────────────┐ │    │
│  │  │  Tool Registry (Extensible, Dynamic Discovery)     │ │    │
│  │  │  ├─ render_latex (KaTeX)                           │ │    │
│  │  │  ├─ render_diagram (Mermaid)                       │ │    │
│  │  │  ├─ render_code (Monaco)                           │ │    │
│  │  │  ├─ plot_math (GeoGebra)                           │ │    │
│  │  │  └─ [Extensible: Add any tool dynamically]         │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  │                             │                              │    │
│  │  ┌──────────────────────────▼─────────────────────────┐ │    │
│  │  │  LLM Service (Multi-Provider + Tool Calling)       │ │    │
│  │  │  ├─ Anthropic Client (Claude Haiku - Primary)      │ │    │
│  │  │  ├─ OpenAI Client (GPT-4o-mini - Fallback)         │ │    │
│  │  │  ├─ Tool Calling Interface (JSON Schema)           │ │    │
│  │  │  ├─ Model Selection Logic (Cost Optimization)      │ │    │
│  │  │  └─ Token Counting & Cost Tracking                 │ │    │
│  │  └─────────────────────────────────────────────────────┘ │    │
│  └───────────────────────────────────────────────────────────┘    │
│                              │                                      │
│  ┌───────────────────────────▼──────────────────────────────┐    │
│  │  Data Layer                                              │    │
│  │  ├─ Prisma ORM                                           │    │
│  │  ├─ PostgreSQL (Sessions, Messages, ToolInvocations)    │    │
│  │  └─ Redis (Session Cache, Graph State)                  │    │
│  └──────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                     INFRASTRUCTURE                                  │
│                                                                     │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────────┐     │
│  │ PostgreSQL   │  │   Redis     │  │  LLM APIs            │     │
│  │ (Persistent) │  │  (Cache)    │  │  • Anthropic         │     │
│  │              │  │             │  │  • OpenAI            │     │
│  └──────────────┘  └─────────────┘  └──────────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Breakdown

#### 1. Frontend Layer (React + TanStack Start)

**Technology Stack**:
- **Framework**: TanStack Start (React 19 SSR framework)
- **State Management**: Zustand (simple, performant)
- **Server State**: TanStack Query (caching, refetching)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Rendering Tools**: 
  - KaTeX (LaTeX math rendering)
  - Mermaid (diagram rendering)
  - Custom GeoGebra wrapper

**Why TanStack Start?**:
- Modern SSR with streaming support (needed for LLM streaming)
- Better DX than Next.js for our use case (simpler API routes)
- Built-in file-based routing
- Excellent TypeScript support

#### 2. Backend Layer (Express.js + LangGraph)

**Technology Stack**:
- **Runtime**: Node.js 22 LTS
- **Framework**: Express.js (mature, flexible)
- **Language**: TypeScript (strict mode)
- **Orchestration**: LangGraph.js (multi-agent workflows)
- **ORM**: Prisma (type-safe database access)
- **Validation**: Zod (schema validation)
- **Authentication**: NextAuth.js (Phase 2)

**Why Express vs. Alternatives?**:
- Full control over SSE streaming
- Mature ecosystem for middleware
- Easy to integrate with existing tools
- Better for custom WebSocket handling (Phase 2)

**Why LangGraph from Day 1?**:
- Dynamic routing (Professor decides sub-agents, not hardcoded routing)
- Multi-agent architecture (Professor + functional sub-agents: Research, Reasoning, Canvas)
- Conditional edges (verification only when needed)
- State persistence (conversation memory + sub-agent results)
- Extensible (add new functional sub-agents easily)

#### 3. Database Layer

**PostgreSQL** (Primary database):
```
Users → Sessions → Messages → Pages → Actions
  │         │                     │
  └─────────┴─────────────────────┴─── Concepts, Topics
```

**Redis** (Cache layer):
- Session state (TTL: 1 hour)
- Rate limiting counters
- Real-time presence (Phase 2)

#### 4. LLM Integration Layer

**Multi-Provider Abstraction with Tool Calling**:
```typescript
interface Tool {
  id: string
  name: string
  description: string
  schema: JSONSchema  // OpenAI function calling format
  execute: (params: Record<string, any>) => Promise<ToolResult>
}

interface LLMProvider {
  name: 'anthropic' | 'openai'
  chat: (params: ChatParams) => AsyncIterator<ChatChunk>
  supportsToolCalling: boolean
  cost: (tokens: TokenUsage) => number
}

// Tool calling flow
const response = await llm.chat({
  messages: conversationHistory,
  tools: toolRegistry.getAll(),  // Dynamic tool discovery
  model: 'claude-3-5-haiku-20241022'
})

// LLM decides to call tools
for await (const chunk of response) {
  if (chunk.type === 'tool_call') {
    const tool = toolRegistry.get(chunk.tool.name)
    const result = await tool.execute(chunk.tool.arguments)
    
    // Add tool result to conversation
    conversationHistory.push({
      role: 'tool',
      tool_call_id: chunk.id,
      content: JSON.stringify(result)
    })
    
    // Stream tool invocation to frontend
    sseStream.send('tool-invocation', {
      tool: chunk.tool.name,
      arguments: chunk.tool.arguments,
      result: result
    })
  }
}
```

**Cost-Optimized Model Selection**:
```typescript
const selectModel = (agentType: AgentType, attemptCount: number) => {
  // Professor uses balanced model (orchestration + teaching)
  if (agentType === 'professor') {
    return MODELS.tier2  // Claude Haiku
  }
  
  // Research agent uses cheapest model (retrieval only)
  if (agentType === 'research') {
    return MODELS.tier1  // GPT-4o-mini
  }
  
  // Reasoning agent uses balanced model (complex problem-solving)
  if (agentType === 'reasoning') {
    return MODELS.tier2  // Claude Haiku
  }
  
  // Canvas agent uses balanced model (tool calling)
  if (agentType === 'canvas') {
    return MODELS.tier2  // Claude Haiku
  }
  
  // Verification uses cheap model (fast checking)
  if (agentType === 'verification') {
    return MODELS.tier1  // GPT-4o-mini
  }
  
  // Escalation uses expensive model (complex cases)
  if (attemptCount >= 3) {
    return MODELS.tier3  // GPT-4o / Opus
  }
}
```

**Tool Registry Pattern**:
```typescript
class ToolRegistry {
  private tools: Map<string, Tool> = new Map()
  
  register(tool: Tool) {
    this.tools.set(tool.id, tool)
  }
  
  get(id: string): Tool | undefined {
    return this.tools.get(id)
  }
  
  getAll(): Tool[] {
    return Array.from(this.tools.values())
  }
  
  // Convert to OpenAI/Anthropic tool calling format
  toOpenAIFormat(): OpenAITool[] {
    return this.getAll().map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.schema
      }
    }))
  }
}
```

---

## Database Schema

### Prisma Schema

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

model User {
  id        String   @id @default(cuid())
  email     String?  @unique
  name      String?
  
  // Learning profile
  level     Level    @default(INTERMEDIATE)
  interests String[]
  
  // Tracking
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  sessions  Session[]
  feedback  Feedback[]
  
  @@index([email])
}

enum Level {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}

// ============================================================================
// SESSION MANAGEMENT (Core Teaching Loop)
// ============================================================================

model Session {
  id        String   @id @default(cuid())
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  
  // Session state
  status    SessionStatus @default(ACTIVE)
  currentStage WorkflowStage @default(UNDERSTAND)
  
  // Learning context
  topics    String[]  // ['neural-networks', 'backpropagation']
  concepts  SessionConcept[]
  
  // Cost tracking
  totalCost     Float   @default(0)
  tokensInput   Int     @default(0)
  tokensOutput  Int     @default(0)
  tier1Calls    Int     @default(0)
  tier2Calls    Int     @default(0)
  tier3Calls    Int     @default(0)
  
  // Metadata
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  lastActiveAt DateTime @default(now())
  
  // Relations
  messages  Message[]
  pages     Page[]
  toolInvocations ToolInvocation[] @relation("SessionToolInvocations")
  
  @@index([userId])
  @@index([status])
  @@index([lastActiveAt])
}

enum SessionStatus {
  ACTIVE
  PAUSED
  COMPLETED
  ARCHIVED
}

enum WorkflowStage {
  PROFESSOR_PLANNING   // Professor analyzes question, decides sub-agents
  RESEARCH             // Research Agent gathering information
  REASONING            // Reasoning Agent solving/deriving
  CANVAS               // Canvas Agent creating visualizations
  PROFESSOR_SYNTHESIS  // Professor synthesizing sub-agent outputs
  VERIFICATION         // Optional verification
  COMPLETE             // Workflow complete
}

// Track which concepts were covered in a session
model SessionConcept {
  id         String   @id @default(cuid())
  sessionId  String
  session    Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  
  conceptId  String
  concept    Concept  @relation(fields: [conceptId], references: [id])
  
  // Learning progress
  introduced Boolean @default(false)
  practiced  Boolean @default(false)
  mastered   Boolean @default(false)
  
  createdAt  DateTime @default(now())
  
  @@unique([sessionId, conceptId])
  @@index([sessionId])
}

// ============================================================================
// CONVERSATION MANAGEMENT
// ============================================================================

model Message {
  id        String   @id @default(cuid())
  sessionId String
  session   Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  
  // Message content
  role      MessageRole
  content   String   @db.Text
  
  // Agent metadata (which agent generated this message)
  agentType AgentType?  // professor, research, reasoning, canvas, verification
  
  // Metadata
  stage     WorkflowStage?
  model     String?  // Which model generated this (e.g., 'claude-haiku')
  cost      Float?   // Cost of this specific message
  verified  Boolean? // Passed verification? (for assistant messages)
  
  // Timing
  createdAt DateTime @default(now())
  
  // Relations
  actions   Action[]  // Deprecated: v1.0 block parser actions
  toolInvocations ToolInvocation[]  // v2.0 tool calling invocations
  
  @@index([sessionId])
  @@index([createdAt])
}

enum MessageRole {
  USER
  ASSISTANT
  SYSTEM
}

enum AgentType {
  PROFESSOR       // Main orchestrator
  RESEARCH        // Research Agent
  REASONING       // Reasoning Agent
  CANVAS          // Canvas Agent
  VERIFICATION    // Verification Agent
}

// ============================================================================
// VISUALIZATION MANAGEMENT (Canvas Pages)
// ============================================================================

model Page {
  id        String   @id @default(cuid())
  sessionId String
  session   Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  
  // Page metadata
  title     String
  type      PageType @default(VISUALIZATION)
  order     Int      @default(0)
  
  // Learning context
  conceptId String?
  concept   Concept? @relation(fields: [conceptId], references: [id])
  difficulty Int     @default(3)  // 1-5 scale
  prerequisites String[]
  
  // Metadata
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  actions   Action[]  // Deprecated: v1.0 actions
  toolInvocations ToolInvocation[]  // v2.0 tool invocations
  
  @@index([sessionId])
  @@index([conceptId])
}

enum PageType {
  VISUALIZATION
  EXPLANATION
  EXERCISE
  INTERACTIVE
}

// ============================================================================
// TOOL INVOCATION MANAGEMENT (Replaces Action model for v2.0)
// ============================================================================

model ToolInvocation {
  id        String     @id @default(cuid())
  pageId    String
  page      Page       @relation(fields: [pageId], references: [id], onDelete: Cascade)
  
  messageId String?
  message   Message?   @relation(fields: [messageId], references: [id], onDelete: SetNull)
  
  // Tool details
  toolId    String     // 'render_latex', 'render_diagram', etc.
  toolName  String     // Human-readable name
  arguments Json       // Tool arguments (e.g., {math: "E=mc^2", displayMode: true})
  
  // Execution result
  executed  Boolean    @default(false)
  result    Json?      // Tool execution output
  error     String?    // Error message if execution failed
  
  // Metadata
  agentId   String?    // Which agent invoked this tool
  order     Int        @default(0)
  createdAt DateTime   @default(now())
  
  sessionId String?
  session   Session?   @relation("SessionToolInvocations", fields: [sessionId], references: [id], onDelete: Cascade)
  
  @@index([pageId])
  @@index([messageId])
  @@index([toolId])
  @@index([sessionId])
}

// Deprecated: Use ToolInvocation instead
// Keeping for backward compatibility during migration
model Action {
  id        String     @id @default(cuid())
  pageId    String
  page      Page       @relation(fields: [pageId], references: [id], onDelete: Cascade)
  
  messageId String?
  message   Message?   @relation(fields: [messageId], references: [id], onDelete: SetNull)
  
  // Action details
  type      ActionType
  content   String     @db.Text
  config    Json?      // Tool-specific configuration
  
  // Execution result (if executable)
  executed  Boolean    @default(false)
  result    Json?      // Execution output
  
  // Metadata
  agentId   String?    // Phase 2: which agent created this
  order     Int        @default(0)
  createdAt DateTime   @default(now())
  
  @@index([pageId])
  @@index([messageId])
}

enum ActionType {
  // Rendering actions (v1.0 - block parser)
  SET_LATEX
  SET_MERMAID
  SET_GEOGEBRA
  SET_PYTHON
  
  // Interactive actions
  ADD_NOTE
  ASK_QUESTION
  REQUEST_INPUT
  
  // Execution actions (Phase 2)
  EXECUTE_PYTHON
  EXECUTE_JAVASCRIPT
  SOLVE_EQUATION
  PLOT_FUNCTION
}

// ============================================================================
// KNOWLEDGE BASE (Concepts & Prerequisites)
// ============================================================================

model Concept {
  id           String   @id @default(cuid())
  
  // Concept metadata
  name         String   @unique  // 'backpropagation'
  displayName  String   // 'Backpropagation Algorithm'
  description  String   @db.Text
  category     String   // 'neural-networks', 'optimization'
  
  // Difficulty
  level        Level    @default(INTERMEDIATE)
  estimatedTime Int     // Minutes to learn
  
  // Prerequisites
  prerequisites PrerequisiteRelation[] @relation("ConceptPrerequisites")
  dependents    PrerequisiteRelation[] @relation("ConceptDependents")
  
  // Relations
  pages        Page[]
  sessions     SessionConcept[]
  
  // Metadata
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@index([category])
  @@index([level])
}

// Many-to-many for concept prerequisites
model PrerequisiteRelation {
  id String @id @default(cuid())
  
  conceptId      String
  concept        Concept @relation("ConceptPrerequisites", fields: [conceptId], references: [id], onDelete: Cascade)
  
  prerequisiteId String
  prerequisite   Concept @relation("ConceptDependents", fields: [prerequisiteId], references: [id], onDelete: Cascade)
  
  required       Boolean @default(true)  // Required vs. recommended
  
  @@unique([conceptId, prerequisiteId])
  @@index([conceptId])
  @@index([prerequisiteId])
}

// ============================================================================
// FEEDBACK & QUALITY TRACKING
// ============================================================================

model Feedback {
  id        String   @id @default(cuid())
  
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  
  sessionId String?
  
  // Feedback data
  rating    Int      // 1-5 stars
  helpful   Boolean?
  comment   String?  @db.Text
  
  // What was being rated
  messageId String?
  pageId    String?
  
  createdAt DateTime @default(now())
  
  @@index([userId])
  @@index([sessionId])
  @@index([rating])
}

// ============================================================================
// COST & USAGE TRACKING
// ============================================================================

model UsageLog {
  id        String   @id @default(cuid())
  
  sessionId String?
  userId    String?
  
  // Model usage
  model     String   // 'claude-3-5-haiku-20241022'
  tier      Int      // 1, 2, or 3
  
  // Token usage
  tokensInput  Int
  tokensOutput Int
  cost         Float
  
  // Context
  stage     WorkflowStage?
  taskType  String?  // 'routing', 'teaching', 'verification'
  
  // Timing
  latencyMs Int?
  createdAt DateTime @default(now())
  
  @@index([sessionId])
  @@index([userId])
  @@index([model])
  @@index([createdAt])
}
```

### Database Indexes Strategy

**Query Patterns**:
```sql
-- Most common queries
SELECT * FROM Session WHERE userId = ? AND status = 'ACTIVE' ORDER BY lastActiveAt DESC;
SELECT * FROM Message WHERE sessionId = ? ORDER BY createdAt DESC LIMIT 10;
SELECT * FROM Page WHERE sessionId = ?;
SELECT * FROM ToolInvocation WHERE pageId = ? ORDER BY order ASC;
SELECT * FROM ToolInvocation WHERE sessionId = ? AND toolId = ?;
SELECT * FROM Concept WHERE category = ? AND level = ?;

-- Cost analytics queries
SELECT SUM(cost) FROM UsageLog WHERE sessionId = ? GROUP BY model;
SELECT AVG(cost) FROM UsageLog WHERE createdAt > NOW() - INTERVAL '7 days';

-- Tool usage analytics
SELECT toolId, COUNT(*) FROM ToolInvocation WHERE sessionId = ? GROUP BY toolId;
SELECT * FROM ToolInvocation WHERE executed = false;
```

**Index Justification**:
- `Session.userId, Session.status`: Active session lookup (every request)
- `Message.sessionId, Message.createdAt`: Recent message history (context loading)
- `ToolInvocation.pageId`: Canvas rendering (every visualization)
- `ToolInvocation.sessionId, ToolInvocation.toolId`: Tool usage analytics
- `Concept.category, Concept.level`: Concept browsing (future feature)
- `UsageLog.createdAt`: Cost analytics (daily reports)

---

## API Contracts

### REST API Endpoints

#### **POST /api/chat**
Start or continue a teaching session with streaming response.

**Request**:
```typescript
{
  message: string          // User's question
  sessionId?: string       // Optional: continue existing session
  userId?: string          // Optional: for authenticated users
  context?: {
    previousConcepts?: string[]
    currentTopic?: string
  }
}
```

**Response** (Server-Sent Events):
```typescript
// Event stream format (Tool Calling Architecture)

event: token
data: {"content": "Let", "delta": "Let"}

event: token
data: {"content": "Let me explain", "delta": " me explain"}

event: tool-call
data: {
  "id": "call_abc123",
  "tool": "render_latex",
  "arguments": {
    "math": "\\frac{\\partial L}{\\partial w}",
    "displayMode": true
  },
  "status": "pending"
}

event: tool-result
data: {
  "id": "call_abc123",
  "tool": "render_latex",
  "result": {
    "pageId": "eq-1",
    "rendered": true,
    "html": "<span class='katex'>...</span>"
  },
  "status": "success"
}

event: agent-routing
data: {
  "from": "professor",
  "to": "research_agent",
  "reason": "Gathering background information on topic",
  "timestamp": "2025-12-31T14:00:00Z"
}

event: stage-change
data: {
  "from": "research",
  "to": "professor_synthesis",
  "timestamp": "2025-12-31T14:00:05Z"
}

event: verification-result
data: {
  "verified": true,
  "confidence": "high",
  "issues": []
}

event: complete
data: {
  "sessionId": "clx123...",
  "messageId": "msg_456...",
  "cost": 0.0023,
  "tokensUsed": { "input": 150, "output": 500 },
  "toolInvocations": 3
}

event: error
data: {
  "error": "TOOL_EXECUTION_FAILED",
  "tool": "render_diagram",
  "message": "Invalid Mermaid syntax",
  "retry": true
}
```

**HTTP Headers**:
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
X-Session-ID: clx123...
```

---

#### **GET /api/sessions/:id**
Retrieve session history and state.

**Request**: None

**Response**:
```typescript
{
  session: {
    id: string
    status: 'active' | 'paused' | 'completed'
    currentStage: 'professor_planning' | 'research' | 'reasoning' | 'canvas' | 'professor_synthesis' | 'verification' | 'complete'
    topics: string[]
    concepts: Array<{
      id: string
      name: string
      introduced: boolean
      practiced: boolean
      mastered: boolean
    }>
    totalCost: number
    tokensUsed: { input: number, output: number }
    toolInvocations: number
    createdAt: string
    lastActiveAt: string
  }
  
  messages: Array<{
    id: string
    role: 'user' | 'assistant' | 'system'
    content: string
    stage?: string
    model?: string
    cost?: number
    verified?: boolean
    createdAt: string
  }>
  
  pages: Array<{
    id: string
    title: string
    type: 'visualization' | 'explanation' | 'exercise'
    concept?: { id: string, name: string }
    toolInvocations: Array<{
      id: string
      toolId: string
      toolName: string
      arguments: any
      result?: any
      executed: boolean
      error?: string
      order: number
    }>
  }>
}
```

---

#### **GET /api/sessions**
List user's sessions.

**Query Parameters**:
```typescript
{
  status?: 'active' | 'paused' | 'completed'
  limit?: number      // Default: 20
  offset?: number     // Default: 0
  orderBy?: 'lastActiveAt' | 'createdAt'
  order?: 'asc' | 'desc'
}
```

**Response**:
```typescript
{
  sessions: Array<{
    id: string
    status: string
    topics: string[]
    conceptsCount: number
    messagesCount: number
    totalCost: number
    createdAt: string
    lastActiveAt: string
  }>
  
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
}
```

---

#### **POST /api/sessions/:id/feedback**
Submit feedback on a teaching interaction.

**Request**:
```typescript
{
  rating: number       // 1-5 stars
  helpful?: boolean
  comment?: string
  messageId?: string   // Optional: feedback on specific message
  pageId?: string      // Optional: feedback on specific visualization
}
```

**Response**:
```typescript
{
  success: true
  feedbackId: string
}
```

---

#### **GET /api/concepts**
Browse available concepts and their prerequisites.

**Query Parameters**:
```typescript
{
  category?: string    // 'neural-networks', 'optimization'
  level?: 'beginner' | 'intermediate' | 'advanced'
  search?: string      // Search by name/description
}
```

**Response**:
```typescript
{
  concepts: Array<{
    id: string
    name: string
    displayName: string
    description: string
    category: string
    level: string
    estimatedTime: number  // Minutes
    prerequisites: Array<{
      id: string
      name: string
      required: boolean
    }>
  }>
}
```

---

#### **GET /api/analytics/cost**
Cost analytics for a session or user (admin/user-specific).

**Query Parameters**:
```typescript
{
  sessionId?: string
  userId?: string
  startDate?: string   // ISO 8601
  endDate?: string
  groupBy?: 'model' | 'tier' | 'stage' | 'day'
}
```

**Response**:
```typescript
{
  summary: {
    totalCost: number
    avgCostPerInteraction: number
    totalTokens: { input: number, output: number }
    modelBreakdown: {
      tier1: { cost: number, calls: number }
      tier2: { cost: number, calls: number }
      tier3: { cost: number, calls: number }
    }
  }
  
  timeseries?: Array<{
    date: string
    cost: number
    interactions: number
  }>
}
```

---

### WebSocket API (Phase 2: Real-Time Collaboration)

Deferred to Phase 2 when adding collaborative features.

---

## Frontend Architecture

### Project Structure

```
knowledge-board/
├── frontend/
│   ├── app/                      # TanStack Start app directory
│   │   ├── routes/               # File-based routing
│   │   │   ├── index.tsx         # Home page
│   │   │   ├── chat.tsx          # Main teaching interface
│   │   │   ├── sessions/
│   │   │   │   ├── index.tsx     # Session list
│   │   │   │   └── $id.tsx       # Session detail
│   │   │   └── concepts/
│   │   │       └── index.tsx     # Concept browser
│   │   ├── components/           # React components
│   │   │   ├── chat/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── MessageInput.tsx
│   │   │   │   └── StreamingMessage.tsx
│   │   │   ├── canvas/
│   │   │   │   ├── CanvasContainer.tsx
│   │   │   │   ├── PageTabs.tsx
│   │   │   │   └── renderers/
│   │   │   │       ├── LatexRenderer.tsx
│   │   │   │       ├── MermaidRenderer.tsx
│   │   │   │       ├── GeoGebraRenderer.tsx
│   │   │   │       └── CodeRenderer.tsx
│   │   │   ├── session/
│   │   │   │   ├── SessionHeader.tsx
│   │   │   │   ├── ConceptProgress.tsx
│   │   │   │   └── CostTracker.tsx
│   │   │   └── ui/               # shadcn/ui components
│   │   │       ├── button.tsx
│   │   │       ├── card.tsx
│   │   │       └── ...
│   │   ├── hooks/                # Custom React hooks
│   │   │   ├── useSSE.ts         # SSE streaming hook
│   │   │   ├── useChat.ts        # Chat state management
│   │   │   ├── useCanvas.ts      # Canvas state management
│   │   │   └── useSession.ts     # Session management
  │   │   ├── lib/                  # Utility libraries
  │   │   │   ├── api.ts            # API client
  │   │   │   ├── sse.ts            # SSE client utility
  │   │   │   ├── tool-executor.ts  # Client-side tool result renderer
  │   │   │   └── renderers.ts      # Renderer registry (KaTeX, Mermaid, etc.)
│   │   ├── stores/               # Zustand stores
│   │   │   ├── chatStore.ts
│   │   │   ├── canvasStore.ts
│   │   │   └── sessionStore.ts
│   │   └── types/                # TypeScript types
│   │       ├── api.ts
│   │       ├── canvas.ts
│   │       └── chat.ts
│   ├── public/                   # Static assets
│   └── package.json
```

### State Management Strategy

**Zustand Stores** (Simple, performant):

```typescript
// chatStore.ts
import { create } from 'zustand'

interface ChatState {
  // Current message being streamed
  streamingMessage: {
    content: string
    stage: string | null
    isComplete: boolean
  } | null
  
  // Message history
  messages: Message[]
  
  // Actions
  addMessage: (message: Message) => void
  updateStreamingMessage: (delta: string) => void
  completeStreamingMessage: () => void
  clearChat: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  streamingMessage: null,
  messages: [],
  
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  
  updateStreamingMessage: (delta) => set((state) => ({
    streamingMessage: state.streamingMessage
      ? {
          ...state.streamingMessage,
          content: state.streamingMessage.content + delta
        }
      : { content: delta, stage: null, isComplete: false }
  })),
  
  completeStreamingMessage: () => set((state) => {
    if (!state.streamingMessage) return state
    
    return {
      messages: [...state.messages, {
        role: 'assistant',
        content: state.streamingMessage.content,
        stage: state.streamingMessage.stage
      }],
      streamingMessage: null
    }
  }),
  
  clearChat: () => set({ messages: [], streamingMessage: null })
}))
```

```typescript
// canvasStore.ts (Tool Calling Architecture)
import { create } from 'zustand'

interface ToolInvocation {
  id: string
  toolId: string
  toolName: string
  arguments: Record<string, any>
  result?: any
  executed: boolean
  error?: string
  order: number
}

interface Page {
  id: string
  title: string
  type: 'visualization' | 'explanation' | 'exercise'
  toolInvocations: ToolInvocation[]
}

interface CanvasState {
  pages: Page[]
  activePageId: string | null
  
  // Actions
  addPage: (page: Page) => void
  updatePage: (pageId: string, updates: Partial<Page>) => void
  addToolInvocation: (pageId: string, toolInvocation: ToolInvocation) => void
  setActivePage: (pageId: string) => void
}

export const useCanvasStore = create<CanvasState>((set) => ({
  pages: [],
  activePageId: null,
  
  addPage: (page) => set((state) => ({
    pages: [...state.pages, page],
    activePageId: state.activePageId || page.id
  })),
  
  updatePage: (pageId, updates) => set((state) => ({
    pages: state.pages.map(p =>
      p.id === pageId ? { ...p, ...updates } : p
    )
  })),
  
  addToolInvocation: (pageId, toolInvocation) => set((state) => ({
    pages: state.pages.map(p =>
      p.id === pageId
        ? { ...p, toolInvocations: [...p.toolInvocations, toolInvocation] }
        : p
    )
  })),
  
  setActivePage: (pageId) => set({ activePageId: pageId })
}))
```

### Custom Hooks

```typescript
// useSSE.ts - Server-Sent Events hook (Tool Calling Architecture)
import { useEffect, useRef } from 'react'

interface ToolCall {
  id: string
  tool: string
  arguments: Record<string, any>
  status: 'pending' | 'success' | 'error'
}

interface ToolResult {
  id: string
  tool: string
  result: any
  status: 'success' | 'error'
}

interface UseSSEOptions {
  onToken: (content: string, delta: string) => void
  onToolCall: (toolCall: ToolCall) => void
  onToolResult: (toolResult: ToolResult) => void
  onAgentRouting: (from: string, to: string, reason: string) => void
  onStageChange: (from: string, to: string) => void
  onComplete: (data: CompleteData) => void
  onError: (error: Error) => void
}

export const useSSE = (url: string | null, options: UseSSEOptions) => {
  const eventSourceRef = useRef<EventSource | null>(null)
  
  useEffect(() => {
    if (!url) return
    
    const eventSource = new EventSource(url)
    eventSourceRef.current = eventSource
    
    eventSource.addEventListener('token', (e) => {
      const data = JSON.parse(e.data)
      options.onToken(data.content, data.delta)
    })
    
    eventSource.addEventListener('tool-call', (e) => {
      const toolCall = JSON.parse(e.data)
      options.onToolCall(toolCall)
    })
    
    eventSource.addEventListener('tool-result', (e) => {
      const toolResult = JSON.parse(e.data)
      options.onToolResult(toolResult)
    })
    
    eventSource.addEventListener('agent-routing', (e) => {
      const data = JSON.parse(e.data)
      options.onAgentRouting(data.from, data.to, data.reason)
    })
    
    eventSource.addEventListener('stage-change', (e) => {
      const data = JSON.parse(e.data)
      options.onStageChange(data.from, data.to)
    })
    
    eventSource.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data)
      options.onComplete(data)
      eventSource.close()
    })
    
    eventSource.addEventListener('error', (e) => {
      options.onError(new Error('SSE connection error'))
      eventSource.close()
    })
    
    return () => {
      eventSource.close()
    }
  }, [url])
  
  return {
    close: () => eventSourceRef.current?.close()
  }
}
```

```typescript
// useChat.ts - High-level chat management (Tool Calling Architecture)
import { useState } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useCanvasStore } from '../stores/canvasStore'
import { useSSE } from './useSSE'

export const useChat = (sessionId: string) => {
  const [isStreaming, setIsStreaming] = useState(false)
  const [sseUrl, setSseUrl] = useState<string | null>(null)
  
  const { addMessage, updateStreamingMessage, completeStreamingMessage } = useChatStore()
  const { addPage, addToolInvocation } = useCanvasStore()
  
  const { close: closeSSE } = useSSE(sseUrl, {
    onToken: (content, delta) => {
      updateStreamingMessage(delta)
    },
    
    onToolCall: (toolCall) => {
      // Show pending tool invocation in UI
      console.log(`Agent is using tool: ${toolCall.tool}...`)
    },
    
    onToolResult: (toolResult) => {
      // Create page if needed
      if (toolResult.result.pageId) {
        const existingPage = canvasStore.getState().pages.find(
          p => p.id === toolResult.result.pageId
        )
        
        if (!existingPage) {
          addPage({
            id: toolResult.result.pageId,
            title: toolResult.result.pageId,
            type: 'visualization',
            toolInvocations: []
          })
        }
      }
      
      // Add tool invocation to page
      addToolInvocation(toolResult.result.pageId, {
        id: toolResult.id,
        toolId: toolCall.tool,
        toolName: toolCall.tool,
        arguments: toolCall.arguments,
        result: toolResult.result,
        executed: true
      })
    },
    
    onAgentRouting: (from, to, reason) => {
      console.log(`Routing: ${from} → ${to} (${reason})`)
    },
    
    onStageChange: (from, to) => {
      console.log(`Stage: ${from} → ${to}`)
    },
    
    onComplete: (data) => {
      completeStreamingMessage()
      setIsStreaming(false)
      setSseUrl(null)
    },
    
    onError: (error) => {
      console.error('SSE error:', error)
      setIsStreaming(false)
      setSseUrl(null)
    }
  })
  
  const sendMessage = async (content: string) => {
    // Add user message immediately
    addMessage({ role: 'user', content })
    
    // Start SSE stream
    setIsStreaming(true)
    
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: content,
        sessionId
      })
    })
    
    // Get SSE URL from response header
    const sseEndpoint = response.headers.get('X-SSE-URL')
    setSseUrl(sseEndpoint)
  }
  
  return {
    sendMessage,
    isStreaming,
    cancelStream: closeSSE
  }
}
```

### Component Examples

```typescript
// ChatInterface.tsx - Main teaching UI
import { useChat } from '../hooks/useChat'
import { useChatStore } from '../stores/chatStore'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { CanvasContainer } from '../canvas/CanvasContainer'

export const ChatInterface = ({ sessionId }: { sessionId: string }) => {
  const { sendMessage, isStreaming } = useChat(sessionId)
  const messages = useChatStore(state => state.messages)
  const streamingMessage = useChatStore(state => state.streamingMessage)
  
  return (
    <div className="flex h-screen">
      {/* Left: Chat */}
      <div className="w-1/2 flex flex-col border-r">
        <MessageList 
          messages={messages} 
          streamingMessage={streamingMessage}
        />
        <MessageInput 
          onSend={sendMessage}
          disabled={isStreaming}
        />
      </div>
      
      {/* Right: Canvas */}
      <div className="w-1/2">
        <CanvasContainer />
      </div>
    </div>
  )
}
```

```typescript
// LatexRenderer.tsx - KaTeX rendering
import { useEffect, useRef } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

interface LatexRendererProps {
  math: string
  displayMode?: boolean
}

export const LatexRenderer = ({ math, displayMode = false }: LatexRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (!containerRef.current) return
    
    try {
      katex.render(math, containerRef.current, {
        displayMode,
        throwOnError: false,
        strict: false
      })
    } catch (err) {
      console.error('KaTeX rendering error:', err)
      containerRef.current.textContent = `Error rendering: ${math}`
    }
  }, [math, displayMode])
  
  return <div ref={containerRef} className="katex-container" />
}
```

---

## Infrastructure

### Docker Compose Setup (Local Development)

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL database
  postgres:
    image: postgres:16-alpine
    container_name: kb-postgres
    environment:
      POSTGRES_USER: knowledge_board
      POSTGRES_PASSWORD: dev_password
      POSTGRES_DB: knowledge_board_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U knowledge_board"]
      interval: 10s
      timeout: 5s
      retries: 5
  
  # Redis cache
  redis:
    image: redis:7-alpine
    container_name: kb-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
  
  # Backend API
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    container_name: kb-backend
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://knowledge_board:dev_password@postgres:5432/knowledge_board_dev
      REDIS_URL: redis://redis:6379
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    ports:
      - "3001:3001"
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev
  
  # Frontend (TanStack Start)
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    container_name: kb-frontend
    depends_on:
      - backend
    environment:
      NODE_ENV: development
      VITE_API_URL: http://localhost:3001
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm run dev

volumes:
  postgres_data:
  redis_data:
```

### Environment Variables

```bash
# .env.example

# Database
DATABASE_URL="postgresql://knowledge_board:dev_password@localhost:5432/knowledge_board_dev"
REDIS_URL="redis://localhost:6379"

# LLM Providers
ANTHROPIC_API_KEY="sk-ant-..."
OPENAI_API_KEY="sk-..."

# Cost limits
SESSION_COST_LIMIT="0.50"  # Max $0.50 per session
DAILY_COST_LIMIT="10.00"   # Max $10 per day

# Feature flags
ENABLE_CODE_EXECUTION="false"  # Phase 2
ENABLE_MULTI_AGENT="false"     # Phase 2
ENABLE_AUTH="false"            # Phase 2

# Frontend
VITE_API_URL="http://localhost:3001"
```

---

## Security

### Phase 1 Security (MVP)

**Threat Model**:
- ✅ API abuse (rate limiting)
- ✅ Prompt injection (input sanitization)
- ✅ Cost attacks (budget enforcement)
- ⚠️ Authentication (Phase 2)
- ⚠️ Authorization (Phase 2)

**Rate Limiting** (Redis-based):
```typescript
import rateLimit from 'express-rate-limit'
import RedisStore from 'rate-limit-redis'
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)

export const chatRateLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:chat:'
  }),
  windowMs: 60 * 1000,  // 1 minute
  max: 10,               // 10 requests per minute
  message: { error: 'Too many requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false
})

export const sessionRateLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:session:'
  }),
  windowMs: 60 * 60 * 1000,  // 1 hour
  max: 100,                   // 100 sessions per hour per IP
  message: { error: 'Session creation limit reached.' }
})
```

**Input Sanitization**:
```typescript
import { z } from 'zod'
import DOMPurify from 'isomorphic-dompurify'

const ChatRequestSchema = z.object({
  message: z.string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message too long (max 2000 characters)')
    .transform(str => DOMPurify.sanitize(str)),
  
  sessionId: z.string().cuid().optional(),
  userId: z.string().cuid().optional()
})

export const validateChatRequest = (req: Request) => {
  return ChatRequestSchema.parse(req.body)
}
```

**Cost Budget Enforcement**:
```typescript
const enforceCostBudget = async (sessionId: string) => {
  const session = await prisma.session.findUnique({
    where: { id: sessionId }
  })
  
  if (!session) throw new Error('Session not found')
  
  const SESSION_LIMIT = parseFloat(process.env.SESSION_COST_LIMIT || '0.50')
  
  if (session.totalCost >= SESSION_LIMIT) {
    throw new Error(`Session cost limit reached ($${SESSION_LIMIT})`)
  }
  
  // Also check daily limit (by IP or user)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const dailyCost = await prisma.usageLog.aggregate({
    where: {
      sessionId,
      createdAt: { gte: today }
    },
    _sum: { cost: true }
  })
  
  const DAILY_LIMIT = parseFloat(process.env.DAILY_COST_LIMIT || '10.00')
  
  if ((dailyCost._sum.cost || 0) >= DAILY_LIMIT) {
    throw new Error(`Daily cost limit reached ($${DAILY_LIMIT})`)
  }
}
```

### Phase 2 Security Enhancements

- ✅ NextAuth.js authentication (email, OAuth)
- ✅ Row-level security (users can only access their sessions)
- ✅ API key rotation
- ✅ HTTPS only in production
- ✅ CSP headers
- ✅ Code execution sandboxing (Judge0)

---

## Performance

### Optimization Strategy

**Backend**:
- ✅ Redis session caching (TTL: 1 hour)
- ✅ Database connection pooling (Prisma)
- ✅ Stream LLM responses immediately (don't buffer)
- ✅ Lazy load message history (last 10 messages in context)

**Frontend**:
- ✅ Code splitting (React.lazy)
- ✅ Virtualized message list (react-window)
- ✅ Memoized renderers (React.memo)
- ✅ Debounced user input
- ✅ Progressive rendering (stream tokens as they arrive)

**Monitoring** (Phase 2):
- Response time tracking
- Token usage per request
- Model selection distribution
- SSE connection stability

---

## Deployment

### Phase 1: Local Development Only

Focus on building features locally with Docker Compose. No production deployment yet.

### Phase 2: Production Deployment (Week 7+)

**Platform Options**:
1. **Railway** (Recommended for MVP):
   - Easy Docker deployment
   - Managed PostgreSQL
   - Managed Redis
   - $5-20/month for small scale

2. **Fly.io**:
   - Global edge deployment
   - Better for latency-sensitive apps
   - $10-30/month

3. **Self-hosted VPS** (DigitalOcean, Hetzner):
   - Full control
   - More DevOps work
   - $10-20/month

**Deployment Checklist**:
- [ ] Environment variables secured
- [ ] Database migrations automated (Prisma Migrate)
- [ ] HTTPS configured
- [ ] Rate limiting enabled
- [ ] Cost alerts configured (email when >$5/day)
- [ ] Health check endpoints
- [ ] Logging (structured JSON logs)
- [ ] Error tracking (Sentry or similar)

---

## Next Steps

After reviewing this technical specification:

1. **Review**: Does this architecture support your 6-8 week MVP goal?
2. **Adjust**: Any technology choices you want to change?
3. **Approve**: Once finalized, I'll create `tools.md` (tool integration details)

**Key Decisions to Confirm**:
- ✅ TanStack Start for frontend (vs. Next.js)
- ✅ Express.js for backend (mature, full SSE control)
- ✅ PostgreSQL + Prisma (type-safe ORM)
- ✅ Redis for session caching
- ✅ SSE for streaming (simpler than WebSockets)
- ✅ Docker Compose for local dev

Let me know if you'd like to discuss any technical decisions before I proceed!
