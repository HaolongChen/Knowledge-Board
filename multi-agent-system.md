# Knowledge-Board Multi-Agent System Architecture

**Version**: 3.0 (Professor + Functional Sub-agents)  
**Date**: December 31, 2025

This document visualizes the Professor + Sub-agents architecture using LangGraph for the Knowledge-Board AI teaching platform.

---

## Table of Contents

1. [Complete System Flow](#complete-system-flow)
2. [LangGraph StateGraph Structure](#langgraph-stategraph-structure)
3. [Professor Decision Flow](#professor-decision-flow)
4. [Sub-Agent Coordination](#sub-agent-coordination)
5. [Parallel Execution Pattern](#parallel-execution-pattern)
6. [Memory Agent: Proactive Context Management](#memory-agent-proactive-context-management)
7. [Tool Calling Flow (Canvas Agent)](#tool-calling-flow-canvas-agent)
8. [State Management](#state-management)
9. [Frontend Rendering Pipeline](#frontend-rendering-pipeline)
10. [Cost Tracking Flow](#cost-tracking-flow)
11. [Error Handling & Recovery](#error-handling--recovery)
12. [Session Lifecycle](#session-lifecycle)
13. [Database Entity Relationships](#database-entity-relationships)

---

## Complete System Flow

```mermaid
graph TD
    Start([User asks STEM question]) --> SessionInit[Session Manager<br/>Create/Resume Session]
    SessionInit --> LoadContext[Load Context<br/>- Previous messages<br/>- User level<br/>- Concepts covered]
    
    LoadContext --> Professor[Professor Agent<br/>Claude Haiku<br/>Main Orchestrator]
    
    Professor -->|"Analyzes question<br/>Decides sub-agents needed"| Plan{Professor<br/>Planning}
    
    Plan -->|"Need research?"| Research[Research Agent<br/>GPT-4o-mini<br/>Gather information]
    Plan -->|"Need reasoning?"| Reasoning[Reasoning Agent<br/>Claude Haiku<br/>Solve/Derive]
    Plan -->|"Need visualization?"| Canvas[Canvas Agent<br/>Claude Haiku<br/>Create visualizations]
    Plan -->|"Need memory ops?"| Memory[Memory Agent<br/>GPT-4o-mini<br/>Save/Recall context]
    Plan -->|"Ready to teach"| Synthesize[Professor Synthesis<br/>Combine outputs]
    
    Note right of Plan: Can launch multiple<br/>agents in PARALLEL
    
    Research -->|"Appends to result queue"| Professor
    Reasoning -->|"Appends to result queue"| Professor
    Canvas -->|"Appends to result queue"| Professor
    Memory -->|"Appends to result queue"| Professor
    
    Canvas --> ToolRegistry[Tool Registry<br/>- render_latex<br/>- render_diagram<br/>- render_code<br/>- plot_math]
    
    ToolRegistry --> ExecuteTool[Execute Tools<br/>Backend Processing]
    ExecuteTool --> ToolResult[Tool Results<br/>- HTML output<br/>- Page assignment<br/>- Success/Error]
    
    ToolResult --> Canvas
    
    Synthesize --> CheckVerify{Verification<br/>Needed?}
    
    CheckVerify -->|"Yes<br/>(Complex math)"| Verify[Verification Agent<br/>GPT-4o-mini<br/>Check correctness]
    CheckVerify -->|"Check context"| CheckContext{Context<br/>Window Full?}
    CheckVerify -->|"No"| Stream[Stream to Frontend]
    
    CheckContext -->|"Yes (>75%)"| Memory
    CheckContext -->|"No"| Stream
    
    Memory -->|"Compressed, saved"| Stream
    
    Verify --> VerifyResult{Verified?}
    VerifyResult -->|Pass| Stream
    VerifyResult -->|"Fail<br/>(< 3 attempts)"| Professor
    VerifyResult -->|"Fail<br/>(>= 3 attempts)"| Stream
    
    Stream --> SaveDB[(Save to Database<br/>- Messages<br/>- ToolInvocations<br/>- Cost tracking)]
    SaveDB --> Frontend[Frontend Rendering<br/>- KaTeX<br/>- Mermaid<br/>- Monaco<br/>- GeoGebra]
    
    Frontend --> End([User receives<br/>interactive explanation])
    
    style Start fill:#4caf50,color:#fff
    style End fill:#4caf50,color:#fff
    style Professor fill:#2196f3,color:#fff
    style Research fill:#ff9800,color:#fff
    style Reasoning fill:#ff9800,color:#fff
    style Canvas fill:#ff9800,color:#fff
    style Memory fill:#ff9800,color:#fff
    style Synthesize fill:#9c27b0,color:#fff
    style Verify fill:#f44336,color:#fff
    style ToolRegistry fill:#00bcd4,color:#fff
```

---

## LangGraph StateGraph Structure

```mermaid
graph LR
    START([START]) --> professor_planning
    
    professor_planning[Professor Planning Node<br/>Analyzes question<br/>Decides sub-agents<br/>Can launch PARALLEL]
    
    professor_planning -->|"needs_research"| research_agent
    professor_planning -->|"needs_reasoning"| reasoning_agent
    professor_planning -->|"needs_canvas"| canvas_agent
    professor_planning -->|"needs_memory"| memory_agent
    professor_planning -->|"ready_to_teach"| professor_synthesis
    
    Note right of professor_planning: Result Queue<br/>Collects parallel results
    
    research_agent[Research Agent Node<br/>Gathers information] --> result_queue[Result Queue]
    reasoning_agent[Reasoning Agent Node<br/>Solves/Derives] --> result_queue
    canvas_agent[Canvas Agent Node<br/>Calls tools] --> result_queue
    memory_agent[Memory Agent Node<br/>Save/Recall context] --> result_queue
    
    result_queue --> professor_planning
    
    professor_synthesis[Professor Synthesis Node<br/>Combines outputs<br/>Crafts teaching response]
    
    professor_synthesis --> should_verify{Conditional Edge<br/>needs_verification?}
    
    should_verify -->|true| verification
    should_verify -->|false| END
    
    verification[Verification Node<br/>Check correctness] --> verify_result{Conditional Edge<br/>verified?}
    
    verify_result -->|"true"| END
    verify_result -->|"false && retry < 3"| professor_planning
    verify_result -->|"false && retry >= 3"| END
    
    END([END])
    
    style START fill:#4caf50,color:#fff
    style END fill:#4caf50,color:#fff
    style professor_planning fill:#2196f3,color:#fff
    style professor_synthesis fill:#9c27b0,color:#fff
    style research_agent fill:#ff9800,color:#fff
    style reasoning_agent fill:#ff9800,color:#fff
    style canvas_agent fill:#ff9800,color:#fff
```

**Key Insight**: Professor planning node acts as a **hub** - sub-agents always return to Professor for next decision.

---

## Professor Decision Flow

```mermaid
graph TD
    UserQuestion[User Question] --> Analyze[Professor Analyzes:<br/>- What is being asked?<br/>- What level is user?<br/>- What do I need to answer?]
    
    Analyze --> Decide{Decision:<br/>Which sub-agents<br/>do I need?}
    
    Decide -->|"Simple factual"| Direct[Direct Answer<br/>No sub-agents]
    Decide -->|"Need context"| UseResearch[Use Research Agent]
    Decide -->|"Need derivation"| UseReasoning[Use Reasoning Agent]
    Decide -->|"Need visualization"| UseCanvas[Use Canvas Agent]
    Decide -->|"Complex question"| UseMultiple[Use Multiple<br/>Sub-agents sequentially]
    
    Direct --> Teach[Professor Teaches]
    UseResearch --> GotResults{Got results?}
    UseReasoning --> GotResults
    UseCanvas --> GotResults
    UseMultiple --> GotResults
    
    GotResults -->|"Need more sub-agents"| Decide
    GotResults -->|"Have everything"| Synthesize[Professor Synthesizes]
    
    Synthesize --> Teach
    Teach --> Stream[Stream to User]
    
    style UserQuestion fill:#4caf50,color:#fff
    style Analyze fill:#2196f3,color:#fff
    style Decide fill:#ff9800,color:#fff
    style Synthesize fill:#9c27b0,color:#fff
    style Stream fill:#4caf50,color:#fff
```

**Professor's Internal Reasoning**:

```typescript
// Example: User asks "Explain backpropagation"

Professor: {
  analysis: "User wants to understand backpropagation algorithm",
  user_level: "intermediate (asking about ML topic)",
  needs: {
    research: "Gather context on neural networks, chain rule",
    reasoning: "Derive backprop equations step-by-step",
    canvas: "Visualize network, equations, gradient flow"
  },
  plan: [
    "1. Call Research Agent for context",
    "2. Call Reasoning Agent for derivation",
    "3. Call Canvas Agent for visualizations",
    "4. Synthesize into teaching response"
  ]
}
```

---

## Sub-Agent Coordination

### Sequential Delegation Pattern

```mermaid
sequenceDiagram
    participant User
    participant Professor
    participant Research
    participant Reasoning
    participant Canvas
    
    User->>Professor: "Derive the Schrödinger equation"
    
    Note over Professor: Analyzes: Need research,<br/>reasoning, and visualization
    
    Professor->>Research: "Gather info on: Hamiltonian,<br/>wave functions, quantum mechanics"
    Research-->>Professor: Research results (JSON)
    
    Note over Professor: Now I have context,<br/>need derivation
    
    Professor->>Reasoning: "Derive Schrödinger equation<br/>from Hamiltonian operator"
    Reasoning-->>Professor: Step-by-step derivation (JSON)
    
    Note over Professor: Now I have derivation,<br/>need visualization
    
    Professor->>Canvas: "Visualize:<br/>1. Hamiltonian LaTeX<br/>2. Derivation steps<br/>3. Wave function plot"
    Canvas->>Canvas: Calls render_latex (3x)
    Canvas->>Canvas: Calls plot_math (1x)
    Canvas-->>Professor: Tool invocation results
    
    Note over Professor: Synthesize all outputs<br/>into teaching response
    
    Professor->>User: "Let me explain the Schrödinger<br/>equation step-by-step...<br/>[equations + visualizations]"
```

---

## Parallel Execution Pattern

### Why Parallel Execution?

**Performance**: Independent sub-agents can run simultaneously, reducing latency.

**Example**: User asks "Explain backpropagation"
- **Sequential** (old): Research (2s) → Reasoning (3s) → Canvas (2s) = **7s total**
- **Parallel** (new): Research + Canvas in parallel (2s) → Reasoning (3s) = **5s total**

---

### Parallel vs Sequential Decision

```mermaid
graph TD
    Professor[Professor Analyzes Task] --> Decision{Dependencies?}
    
    Decision -->|"Independent tasks"| Parallel[Launch in Parallel]
    Decision -->|"Dependent tasks"| Sequential[Launch Sequentially]
    
    Parallel --> Example1["Example:<br/>Research + Canvas<br/>(no dependencies)"]
    Sequential --> Example2["Example:<br/>Reasoning → Canvas<br/>(Canvas needs equations)"]
    
    Example1 --> Queue[Results append<br/>to queue as<br/>they complete]
    Example2 --> Queue
    
    Queue --> Professor2[Professor collects<br/>all results]
    Professor2 --> Synthesize[Synthesize response]
```

---

### Parallel Execution Flow

```mermaid
sequenceDiagram
    participant User
    participant Professor
    participant Research
    participant Canvas
    participant Memory
    participant Queue as Result Queue
    
    User->>Professor: "Explain backpropagation with examples"
    
    Note over Professor: Analyzes: Need research + canvas<br/>(independent, can parallelize!)
    
    par Launch 3 agents in parallel
        Professor->>Research: "Gather neural network basics"
        Professor->>Canvas: "Create example diagram"
        Professor->>Memory: "Recall user's ML background"
    end
    
    Note over Professor: Continue other work<br/>while agents run
    
    Research-->>Queue: Result 1 (2s)
    Canvas-->>Queue: Result 2 (2.5s)
    Memory-->>Queue: Result 3 (1s)
    
    Note over Professor: All results collected
    
    Professor->>Professor: Check queue: 3 results
    
    Note over Professor: Now need reasoning<br/>(depends on research)
    
    Professor->>Reasoning: "Derive backprop equations"
    Reasoning-->>Queue: Result 4 (3s)
    
    Professor->>Professor: Synthesize all 4 results
    Professor->>User: "Here's backpropagation...<br/>[with context + diagrams]"
```

---

### Result Queue Implementation

```typescript
interface ProfessorState {
  resultQueue: Array<{
    agentId: string
    taskId: string
    result: any
    timestamp: number
    order: number  // Preserve order for sequential tasks
  }>
  
  pendingTasks: Set<string>  // Track ongoing parallel tasks
  
  addResult(agentId: string, result: any) {
    this.resultQueue.push({
      agentId,
      taskId: generateId(),
      result,
      timestamp: Date.now(),
      order: this.resultQueue.length
    })
    this.pendingTasks.delete(agentId)
  }
  
  allTasksComplete(): boolean {
    return this.pendingTasks.size === 0
  }
  
  getResults(): any[] {
    return this.resultQueue.map(r => r.result)
  }
}
```

---

### When to Use Parallel vs Sequential

| Task Combination | Pattern | Rationale |
|------------------|---------|-----------|
| Research + Canvas | **Parallel** | Independent: gathering info vs creating diagrams |
| Research + Memory | **Parallel** | Independent: gathering info vs recalling context |
| Canvas (multiple visualizations) | **Parallel** | Multiple independent tool calls |
| Reasoning → Canvas | **Sequential** | Canvas needs equations from Reasoning |
| Research → Reasoning | **Sequential** | Reasoning needs context from Research |
| Reasoning → Verification | **Sequential** | Verification needs Reasoning output |
| Memory (save) + Canvas | **Parallel** | Independent: saving context vs visualizing |

---

## Memory Agent: Proactive Context Management

### Why Memory Agent?

**Problem**: LLM context windows are limited (200K tokens for Claude). Long conversations exceed capacity.

**Solution**: Memory Agent **proactively** manages long-term memory:
- Compresses old messages when context reaches 75%
- Saves important concepts to database
- Recalls relevant information when needed
- Tracks user preferences and learning goals

---

### Memory Agent Triggers (Automatic)

```mermaid
graph TD
    Trigger1[Context Window<br/>75% Full] --> MemoryAgent
    Trigger2[Professor Synthesis<br/>Complete] --> MemoryAgent
    Trigger3[User States<br/>Preference] --> MemoryAgent
    Trigger4[Complex Concept<br/>Explained] --> MemoryAgent
    Trigger5[User Sets<br/>Learning Goal] --> MemoryAgent
    
    MemoryAgent[Memory Agent] --> Decision{What action?}
    
    Decision -->|Trigger 1| Compress[Compress Messages<br/>Free context space]
    Decision -->|Trigger 2| Save[Save Concepts<br/>to DB]
    Decision -->|Trigger 3| Config[Update User<br/>Config]
    Decision -->|Trigger 4| Remember[Save Explanation<br/>for recall]
    Decision -->|Trigger 5| Todo[Create Learning<br/>Goal]
    
    Compress --> DB[(Long-term<br/>Memory DB)]
    Save --> DB
    Config --> DB
    Remember --> DB
    Todo --> DB
    
    DB --> Continue[Professor continues<br/>teaching]
```

---

### Memory Agent Proactive Compression

**Scenario**: Context window reaches 78% capacity after 50 messages.

```mermaid
sequenceDiagram
    participant Professor
    participant Memory as Memory Agent
    participant DB as Database
    participant Context as Context Window
    
    Note over Context: 78% full (156K/200K tokens)
    
    Context->>Memory: TRIGGER: Context > 75%
    
    Note over Memory: Analyzes messages 1-30<br/>(older messages)
    
    Memory->>Memory: Identify important messages:<br/>- User breakthroughs (msg 10, 15)<br/>- Key concepts (msg 5, 20)<br/>- Rest can be compressed
    
    Memory->>DB: save_memory({<br/>  type: "concept",<br/>  topics: ["Backprop", "Gradient descent"],<br/>  key_insights: [...],<br/>  importance: "high"<br/>})
    
    Memory->>DB: compress_messages({<br/>  range: [1, 30],<br/>  keep: [5, 10, 15, 20],<br/>  summary: "Intro to neural networks..."<br/>})
    
    Note over Memory: Freed 45K tokens
    
    Memory-->>Context: Context now 65% (130K/200K)
    
    Memory-->>Professor: "Compression complete,<br/>45K tokens freed"
    
    Note over Professor: Continues teaching<br/>with more context space
```

---

### Memory Agent Operations

```typescript
interface MemoryOperations {
  // Save to long-term memory
  save_memory(type: 'concept' | 'preference' | 'goal' | 'explanation', content: any): Promise<void>
  
  // Recall from long-term memory (vector similarity search)
  recall_memory(query: string, limit: number): Promise<Memory[]>
  
  // Update user configuration
  update_config(key: string, value: any): Promise<void>
  
  // Create learning goal/todo
  create_todo(task: string, priority: 'high' | 'medium' | 'low'): Promise<void>
  
  // Compress old messages
  compress_messages(startId: string, endId: string, keepMessages: string[]): Promise<{
    summary: string
    tokensFreed: number
  }>
}
```

**Storage**:
- **PostgreSQL**: Long-term memories, user config, todos
- **Redis**: Recently recalled memories (cache)
- **Vector DB** (Phase 2): Semantic search for memories

---

### Memory Agent Example: User Preference

**User says**: "I prefer using ∇ notation instead of ∂/∂x"

```mermaid
sequenceDiagram
    participant User
    participant Professor
    participant Memory as Memory Agent
    participant DB as Database
    
    User->>Professor: "I prefer ∇ notation"
    
    Note over Professor: Detects preference statement
    
    Professor->>Memory: TRIGGER: User stated preference
    
    Memory->>DB: update_config({<br/>  key: "gradient_notation",<br/>  value: "nabla",<br/>  reason: "User prefers ∇"<br/>})
    
    Memory->>DB: save_memory({<br/>  type: "preference",<br/>  content: {...},<br/>  importance: "medium"<br/>})
    
    Memory-->>Professor: "Preference saved"
    
    Professor->>User: "Got it! I'll use ∇ notation<br/>from now on."
    
    Note over Professor: Future equations use ∇
```

**Result**: Professor remembers this preference across sessions!

---

## Tool Calling Flow (Canvas Agent)

```mermaid
sequenceDiagram
    participant Professor
    participant Canvas as Canvas Agent
    participant Registry as Tool Registry
    participant Tool as Tool (render_latex)
    participant DB as Database
    
    Professor->>Canvas: "Create visualizations:<br/>1. Network diagram<br/>2. Chain rule equation<br/>3. Gradient flow"
    
    Note over Canvas: Decides which tools to call
    
    Canvas->>Registry: Get tool: render_diagram
    Registry-->>Canvas: Tool definition + execute()
    
    Canvas->>Tool: execute({type: "architecture", spec: "..."})
    Tool->>DB: Create ToolInvocation record
    Tool-->>Canvas: {success: true, data: {...}, pageId: "page-123"}
    
    Canvas->>Registry: Get tool: render_latex
    Registry-->>Canvas: Tool definition + execute()
    
    Canvas->>Tool: execute({equation: "...", display_mode: true})
    Tool->>DB: Create ToolInvocation record
    Tool-->>Canvas: {success: true, data: {...}, pageId: "page-123"}
    
    Note over Canvas: All tools executed successfully
    
    Canvas-->>Professor: Tool results: [<br/> {id: "inv-1", type: "diagram", success: true},<br/> {id: "inv-2", type: "latex", success: true}<br/>]
    
    Note over Professor: Uses tool results<br/>in synthesis
```

**Key**: Canvas Agent is the **tool-calling specialist**. Other agents don't call visualization tools directly.

---

## State Management

### State Schema

```mermaid
classDiagram
    class TeachingState {
        +string userMessage
        +Message[] messages
        +string currentAgent
        +any researchResults
        +any reasoningOutput
        +any canvasOutput
        +string professorPlan
        +string userLevel
        +boolean verified
        +number retryCount
        +string sessionId
    }
    
    class Message {
        +string role
        +string content
        +ToolCall[] toolCalls
        +timestamp
    }
    
    class ToolCall {
        +string name
        +any arguments
        +string id
    }
    
    TeachingState --> Message
    Message --> ToolCall
```

### State Flow Through Nodes

```mermaid
stateDiagram-v2
    [*] --> ProfessorPlanning: User message
    
    ProfessorPlanning --> ResearchAgent: needs_research
    ProfessorPlanning --> ReasoningAgent: needs_reasoning
    ProfessorPlanning --> CanvasAgent: needs_canvas
    ProfessorPlanning --> ProfessorSynthesis: ready_to_teach
    
    ResearchAgent --> ProfessorPlanning: Update state.researchResults
    ReasoningAgent --> ProfessorPlanning: Update state.reasoningOutput
    CanvasAgent --> ProfessorPlanning: Update state.canvasOutput
    
    ProfessorSynthesis --> Verification: needs_verification
    ProfessorSynthesis --> [*]: complete
    
    Verification --> ProfessorPlanning: failed && retry < 3
    Verification --> [*]: verified || retry >= 3
    
    note right of ProfessorPlanning
        State accumulates sub-agent results:
        - researchResults (from Research)
        - reasoningOutput (from Reasoning)
        - canvasOutput (from Canvas)
        Professor uses these for synthesis
    end note
```

---

## Frontend Rendering Pipeline

```mermaid
graph TD
    SSE[SSE Stream from Backend] --> EventParser[Parse SSE Events]
    
    EventParser -->|"event: token"| Token[Token Event<br/>Append to message]
    EventParser -->|"event: tool-call"| ToolCall[Tool Call Event<br/>Show loading spinner]
    EventParser -->|"event: tool-result"| ToolResult[Tool Result Event<br/>Render visualization]
    EventParser -->|"event: agent-change"| AgentChange[Agent Change Event<br/>Show "Calling Research Agent..."]
    EventParser -->|"event: complete"| Complete[Complete Event<br/>Finalize message]
    
    Token --> UpdateUI[Update UI<br/>useSSE hook]
    ToolCall --> UpdateUI
    ToolResult --> RenderTool[Render Tool Output]
    AgentChange --> UpdateUI
    Complete --> UpdateUI
    
    RenderTool -->|"type: latex"| KaTeX[KaTeX Renderer]
    RenderTool -->|"type: diagram"| Mermaid[Mermaid Renderer]
    RenderTool -->|"type: code"| Monaco[Monaco Editor]
    RenderTool -->|"type: plot"| GeoGebra[GeoGebra Renderer]
    
    KaTeX --> CanvasStore[Canvas Store<br/>Zustand]
    Mermaid --> CanvasStore
    Monaco --> CanvasStore
    GeoGebra --> CanvasStore
    
    CanvasStore --> Display[Display on Canvas]
    
    style SSE fill:#4caf50,color:#fff
    style RenderTool fill:#2196f3,color:#fff
    style CanvasStore fill:#9c27b0,color:#fff
    style Display fill:#4caf50,color:#fff
```

### SSE Event Examples

```typescript
// Token event (Professor speaking)
event: token
data: {"type": "token", "content": "Let me explain backpropagation "}

// Agent change event
event: agent-change
data: {"type": "agent-change", "from": "professor", "to": "research", "reason": "Gathering context"}

// Tool call event (Canvas Agent calling tool)
event: tool-call
data: {"type": "tool-call", "tool": "render_latex", "arguments": {"equation": "...", "display_mode": true}}

// Tool result event
event: tool-result
data: {"type": "tool-result", "tool": "render_latex", "success": true, "pageId": "page-123", "invocationId": "inv-456"}

// Complete event
event: complete
data: {"type": "complete", "sessionId": "sess-789", "cost": 0.0042}
```

---

## Cost Tracking Flow

```mermaid
graph TD
    Start[LangGraph Node Execution] --> PreCall[Before LLM Call]
    PreCall --> LogTokens[Log Input Tokens]
    
    LogTokens --> LLMCall[LLM API Call]
    LLMCall --> Response[LLM Response]
    
    Response --> LogResponse[Log Output Tokens]
    LogResponse --> Calculate[Calculate Cost<br/>tokens × model_price]
    
    Calculate --> UpdateDB[Update Database]
    UpdateDB --> SessionCost[Update Session.totalCost]
    UpdateDB --> MessageCost[Save Message.cost]
    UpdateDB --> AgentBreakdown[Update CostBreakdown.agents]
    
    AgentBreakdown -->|"Professor"| ProfCost[breakdown.professor += cost]
    AgentBreakdown -->|"Research"| ResCost[breakdown.research += cost]
    AgentBreakdown -->|"Reasoning"| ReasCost[breakdown.reasoning += cost]
    AgentBreakdown -->|"Canvas"| CanvasCost[breakdown.canvas += cost]
    
    style Start fill:#4caf50,color:#fff
    style Calculate fill:#ff9800,color:#fff
    style UpdateDB fill:#2196f3,color:#fff
```

### Cost Breakdown Structure

```typescript
interface CostBreakdown {
  sessionId: string
  agents: {
    professor: number      // Professor planning + synthesis
    research: number       // Research Agent calls
    reasoning: number      // Reasoning Agent calls
    canvas: number         // Canvas Agent calls
    memory: number         // Memory Agent calls
    verification: number   // Verification Agent calls
  }
  tools: number           // Tool execution costs (usually $0)
  total: number           // Sum of all costs
}
```

**Target**: `total < $0.01` per interaction

---

## Error Handling & Recovery

```mermaid
stateDiagram-v2
    [*] --> ProfessorPlanning
    
    ProfessorPlanning --> SubAgent: Call sub-agent
    
    SubAgent --> CheckSuccess: Sub-agent returns
    
    CheckSuccess --> Success: Result OK
    CheckSuccess --> Retry: Error (< 3 retries)
    CheckSuccess --> Escalate: Error (>= 3 retries)
    
    Retry --> SubAgent: Try again
    
    Success --> ProfessorSynthesis
    Escalate --> FallbackResponse: Log error, continue
    
    ProfessorSynthesis --> StreamToUser
    FallbackResponse --> StreamToUser
    
    StreamToUser --> [*]
    
    note right of Retry
        Retry with:
        - Different prompt phrasing
        - Simpler request
        - Fallback model (Haiku → GPT-4o)
    end note
    
    note right of FallbackResponse
        If all retries fail:
        - Log error to DB
        - Return partial result
        - Inform user: "I had trouble with X, 
          but here's what I can explain..."
    end note
```

### Error Types & Handling

| Error Type | Cause | Recovery Strategy |
|------------|-------|-------------------|
| **LLM Timeout** | Model API slow | Retry with shorter timeout, fallback model |
| **Tool Execution Failure** | Tool crashed (e.g., invalid LaTeX) | Return error to Canvas Agent, ask to fix |
| **Invalid Sub-Agent Response** | Sub-agent returns malformed JSON | Retry with stricter prompt |
| **Cost Limit Exceeded** | Session cost > threshold | Stop sub-agent calls, use cached results |
| **Verification Failed** | Answer incorrect | Retry with Reasoning Agent, use GPT-4o |

---

## Session Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Created: User starts session
    
    Created --> Active: First message sent
    
    Active --> Active: User sends messages
    Active --> Paused: User idle > 5 minutes
    Active --> Completed: User ends session
    
    Paused --> Active: User returns
    Paused --> Expired: Idle > 24 hours
    
    Completed --> [*]: Archive session
    Expired --> [*]: Archive session
    
    note right of Created
        Session record created:
        - sessionId generated
        - userId (if logged in)
        - createdAt timestamp
    end note
    
    note right of Active
        LangGraph state persisted:
        - In Redis (hot storage)
        - Checkpoints saved
        - Can resume from any point
    end note
    
    note right of Completed
        Final metrics saved:
        - Total cost
        - Message count
        - Concepts covered
        - User feedback
    end note
```

---

## Database Entity Relationships

```mermaid
erDiagram
    Session ||--o{ Message : contains
    Session ||--o{ Page : has
    Message ||--o{ ToolInvocation : triggers
    Page ||--o{ ToolInvocation : displays
    Session ||--|| CostBreakdown : tracks
    
    Session {
        string id PK
        string userId FK
        enum status
        datetime createdAt
        datetime updatedAt
        float totalCost
        json metadata
    }
    
    Message {
        string id PK
        string sessionId FK
        enum role
        string content
        enum agentType
        float cost
        datetime createdAt
    }
    
    Page {
        string id PK
        string sessionId FK
        int order
        string title
        datetime createdAt
    }
    
    ToolInvocation {
        string id PK
        string sessionId FK
        string messageId FK
        string pageId FK
        string toolName
        json arguments
        json result
        boolean success
        string error
        datetime createdAt
    }
    
    CostBreakdown {
        string id PK
        string sessionId FK
        float professorCost
        float researchCost
        float reasoningCost
        float canvasCost
        float verificationCost
        float toolsCost
        float total
    }
```

### Key Relationships

1. **Session → Messages**: One session contains many messages (conversation history)
2. **Session → Pages**: One session has multiple pages (canvas organization)
3. **Message → ToolInvocations**: One message can trigger multiple tool calls
4. **Page → ToolInvocations**: Tool invocations are displayed on specific pages
5. **Session → CostBreakdown**: Each session has one cost breakdown (agent-level costs)

---

## Key Takeaways

### 1. Professor is the Hub

All sub-agents return to Professor for next decision. Professor decides:
- Which sub-agents to call
- **Parallel or sequential execution**
- When to stop and synthesize

Results are collected in a **result queue** as sub-agents complete.

### 2. Parallel Execution for Performance

**NEW**: Professor can launch multiple sub-agents in parallel when tasks are independent.

**Example**: Research + Canvas run simultaneously → Results append to queue → Professor synthesizes

**Benefits**:
- Reduced latency (parallel tasks run at same time)
- Better resource utilization
- Faster teaching responses

### 3. Functional Specialization

Sub-agents specialize by **function** (research, reasoning, visualization, memory), not domain (math, physics).

Professor handles **any STEM topic** by combining the right functional capabilities.

### 4. Canvas Agent = Tool-Calling Specialist

Canvas Agent calls ALL visualization tools:
- render_latex (equations)
- render_diagram (diagrams)
- render_code (code display)
- plot_math (interactive plots)

Other agents don't call visualization tools directly.

### 5. Memory Agent = Proactive Context Management

**NEW**: Memory Agent runs **automatically** in the background to:
- Compress old messages when context window >75% full
- Save important concepts to long-term memory
- Track user preferences and learning goals
- Recall relevant information when needed

**Key**: User doesn't see Memory Agent work—it's transparent background management.

### 6. Cost-Optimized Multi-Model

- **Professor**: Claude Haiku (balanced)
- **Research**: GPT-4o-mini (cheap retrieval)
- **Reasoning**: Claude Haiku (good reasoning)
- **Canvas**: Claude Haiku (good tool calling)
- **Memory**: GPT-4o-mini (cheap for memory ops)
- **Verification**: GPT-4o-mini (fast verification)

Target: <$0.01 per interaction

### 7. Extensible by Design

- Add new functional sub-agents (Code Execution, Memory, etc.)
- Add new tools to Tool Registry
- Professor automatically discovers and uses them
- No changes to core LangGraph workflow

---

## Next Steps

1. Implement Professor Planning Node with parallel execution (Week 1)
2. Implement Canvas Agent + Tool Registry (Week 1)
3. Add Research Agent (Week 2)
4. Add Reasoning Agent (Week 2)
5. Add Memory Agent (Week 3)
6. Add Verification Agent (Week 3)
7. Test full orchestration flow + parallel execution (Week 4)

See `implementation-plan.md` for detailed timeline.

---

**Architecture Complete!** 🚀

This Professor + Sub-agents design gives us:
- ✅ Flexible orchestration (any STEM topic)
- ✅ **Parallel sub-agent execution** (reduced latency)
- ✅ **Proactive memory management** (context window optimization)
- ✅ Clear separation of concerns (functional specialization)
- ✅ Cost-optimized multi-model strategy
- ✅ Extensible tool system
- ✅ Real-time streaming with visualizations
