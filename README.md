# Knowledge-Board - AI-Powered STEM Teaching Platform

> **Personal AI tutor for university-level STEM that teaches through interactive visualizations.**
> 
> **Architecture**: Professor + Functional Sub-agents | Parallel Execution | Memory Agent | LangGraph-first

---

## 📁 Specification Documents

This repository contains complete architectural specifications for building Knowledge-Board from scratch.

### Core Documents

1. **[agent.md](./agent.md)** (v3.0) - Agent System Design
   - **Professor + Functional Sub-agents** (Research, Reasoning, Canvas, Memory, Verification)
   - Parallel sub-agent execution with result queue
   - Memory Agent for proactive context management
   - Cost-optimized multi-model strategy (<$0.01 per interaction)
   - Prompt engineering templates
   - General STEM focus (Math, Physics, CS, Bio, Chem)

2. **[spec.md](./spec.md)** (v3.0) - Technical Specification
   - System architecture (Express.js + TanStack Start + LangGraph)
   - **Tool calling architecture** (LLM function calling, not block parsing)
   - Complete Prisma database schema (with ToolInvocation + Memory models)
   - REST API contracts with SSE streaming (tool calls + results + agent routing)
   - Frontend architecture (React + Zustand)
   - Docker Compose infrastructure

3. **[tools.md](./tools.md)** (v2.0) - Tool Ecosystem Design
   - **Tool calling with JSON Schema** (render_latex, render_diagram, render_code, plot_math)
   - **Tool Registry pattern** (extensible, dynamic discovery)
   - General STEM visualization priorities
   - Complete tool definitions with execute() handlers
   - Phase 2 tools (Judge0 code execution, Mafs, SymPy)

4. **[implementation-plan.md](./implementation-plan.md)** (v3.0) - Development Roadmap
   - 6-8 week MVP timeline (full-time development)
   - **Professor + Sub-agents in Week 1** (not Supervisor)
   - **Parallel execution in Week 4** (Promise.all pattern)
   - **Memory Agent in Week 3** (proactive compression)
   - Week-by-week breakdown with tool calling workflow
   - Day 1 getting started checklist (includes LangGraph setup)
   - Success metrics
   - Post-MVP roadmap

---

## 🎯 Project Overview

### What Is Knowledge-Board?

An AI teaching assistant that explains university-level STEM concepts (Math, Physics, CS, Biology, Chemistry) through:
- **Interactive visualizations** (equations, diagrams, interactive plots, code)
- **Mathematical rigor** (LaTeX equations, step-by-step derivations)
- **Adaptive scaffolding** (worked examples → faded examples → Socratic questioning)
- **Streaming responses** (real-time teaching as LLM generates)
- **Multi-agent intelligence** (Specialist agents for each domain)

### Design Philosophy

Knowledge-Board uses a **LangGraph-first architecture** with:
- **Cost optimization** (Haiku primary, GPT-4o sparingly - <$0.01/interaction)
- **Multi-agent orchestration** (Supervisor routes to domain specialists)
- **Tool calling** (LLM-native function calling, not block parsing)
- **General STEM** (not limited to specific domains)
- **Research-backed pedagogy** (Socratic method, adaptive scaffolding)
- **Production-ready** (PostgreSQL, Redis, multi-provider LLMs, Docker)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 22 LTS
- **Docker** + Docker Compose
- **API Keys**: Anthropic (Claude), OpenAI (GPT-4o-mini)
- **Dev Environment**: VSCode recommended

### Day 1 Setup (1-2 hours)

```bash
# 1. Clone repository
git clone <your-repo-url>
cd knowledge-board

# 2. Create environment file
cp .env.example .env
# Add your API keys:
# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...

# 3. Start infrastructure
docker-compose up -d

# 4. Setup backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev

# 5. Setup frontend
cd ../frontend
npm install
npm run dev

# 6. Open browser
open http://localhost:3000
```

Full setup guide: **[implementation-plan.md#getting-started](./implementation-plan.md#getting-started)**

---

## 📊 Project Specifications

### Tech Stack

**Frontend**:
- TanStack Start (React 19 SSR)
- Zustand (state management)
- TanStack Query (server state)
- Tailwind CSS + shadcn/ui
- KaTeX, Mermaid, Monaco, GeoGebra

**Backend**:
- Express.js + TypeScript
- **LangGraph.js** (multi-agent orchestration)
- Prisma ORM + PostgreSQL (with ToolInvocation + Memory models)
- Redis (session cache + graph state)
- Server-Sent Events (SSE streaming)

**AI/LLM**:
- **LangGraph multi-agent system** (Professor + functional sub-agents)
- Anthropic Claude Haiku (Professor, Reasoning, Canvas - 60%)
- OpenAI GPT-4o-mini (Research, Memory, Verification - 40%)
- **Tool calling** (LLM-native function calling)
- **Parallel execution** (independent tasks run simultaneously)
- Multi-provider abstraction
- Cost tracking (<$0.01 avg per interaction)

**Infrastructure**:
- Docker Compose (local dev)
- Railway/Fly.io (production - Phase 2)

### Architecture Highlights

```mermaid
graph TD
    Start([User Question]) --> Professor[Professor Agent<br/>Main Orchestrator]
    
    Professor --> Decision{Plan:<br/>Parallel or Sequential?}
    
    Decision -->|Parallel| Parallel[Launch Multiple<br/>Sub-agents]
    Decision -->|Sequential| Sequential[Launch One<br/>Sub-agent]
    
    Parallel --> Research[Research Agent]
    Parallel --> Canvas[Canvas Agent]
    Parallel --> Memory[Memory Agent]
    
    Sequential --> Reasoning[Reasoning Agent]
    
    Research --> Queue[Result Queue]
    Canvas --> Queue
    Memory --> Queue
    Reasoning --> Queue
    
    Queue --> Synthesis[Professor Synthesizes]
    Synthesis --> Stream[Stream to User]
```

**Key Features**:
- ✅ **Professor + Sub-agents** (not domain specialists)
- ✅ **Parallel execution** (independent tasks run simultaneously, 7s → 5s)
- ✅ **Memory Agent** (proactive compression at 75% context)
- ✅ **Tool calling** (LLM function calling, not block parsing)
- ✅ Cost optimization (tier-based model selection)
- ✅ Adaptive scaffolding (adjust to user level)
- ✅ Rich visualizations (math, diagrams, code, interactive graphs)
- ✅ Session persistence (PostgreSQL with ToolInvocation tracking)
- ✅ **General STEM** (not limited to specific domains)

---

## 📅 Development Timeline

### Phase 1: MVP (Weeks 1-6)

| Week | Focus | Deliverables |
|------|-------|-------------|
| 1 | Foundation + Professor Agent | Docker, Prisma, Professor + Canvas, Tool Registry, SSE, Result Queue |
| 2 | Sub-Agents + Tool Calling | Research + Reasoning agents, Cost tracking, Chat UI |
| 3 | Visualization + Memory Agent | render_diagram, render_code, Memory Agent (proactive compression) |
| 4 | Parallel Execution + Workflow | Promise.all pattern, Result queue, Verification, Full StateGraph |
| 5 | plot_math + Polish | GeoGebra, Memory recall, Parallel optimization, Error handling |
| 6 | Testing + Docs | Unit Tests, E2E Tests (parallel + Memory), Documentation |

**MVP Success Criteria**:
- Can teach 10+ STEM concepts with visualizations (across Math, Physics, CS, Bio, Chem)
- <$0.01 average cost per interaction
- <3 second first token latency
- 4+ star rating from user testers
- Parallel execution reduces latency (7s → 5s)
- Memory Agent compresses effectively (saves 45K tokens)

### Phase 2: Production (Weeks 7-12)

- **Weeks 7-8**: Advanced features (Memory optimization, learning paths, parallel analytics)
- **Weeks 9-10**: Code execution (Judge0)
- **Weeks 11-12**: User accounts + Production deployment

**Note**: Professor + sub-agents architecture completed in Phase 1 (Week 1-6)

Full timeline: **[implementation-plan.md#weekly-breakdown](./implementation-plan.md#weekly-breakdown)**

---

## 🧠 Agent Design Highlights

### Professor + Sub-Agents Architecture

**Professor Agent** (Main Orchestrator):
- Analyzes user questions
- Decides which sub-agents to invoke (parallel or sequential)
- Collects results in result queue
- Synthesizes final teaching response
- Adapts to user level

**Functional Sub-Agents**:
- **Research Agent**: Gathers information, searches knowledge bases
- **Reasoning Agent**: Problem-solving, derivations, proofs
- **Canvas Agent**: ALL visualizations (render_latex, render_diagram, render_code, plot_math)
- **Memory Agent**: Proactive context management (auto-compress at 75%)
- **Verification Agent**: Checks correctness (optional)

**Parallel Execution**:
- Independent tasks run simultaneously (Research + Canvas)
- Results append to queue as agents complete
- Reduces latency: 7s sequential → 5s parallel

**Memory Agent**:
- Runs automatically in background
- Compresses old messages when context >75% full
- Saves important concepts to long-term memory
- Tracks user preferences across sessions

### Cost Optimization Strategy

| Agent | Model | Cost | Usage |
|-------|-------|------|-------|
| Professor | Claude Haiku | $0.001/1K | Orchestration + teaching (60%) |
| Research | GPT-4o-mini | $0.00015/1K | Information retrieval (10%) |
| Reasoning | Claude Haiku | $0.001/1K | Problem-solving (15%) |
| Canvas | Claude Haiku | $0.001/1K | Tool calling (10%) |
| Memory | GPT-4o-mini | $0.00015/1K | Context management (5%) |
| Verification | GPT-4o-mini | $0.00015/1K | Verification (<5%) |

**Target**: <$0.01 average per interaction

### Adaptive Scaffolding

- **Beginner** → Worked examples (full solutions)
- **Intermediate** → Faded examples (guided completion)
- **Advanced** → Socratic questioning (discovery-based)

Full details: **[agent.md](./agent.md)**

---

## 🛠️ Tool Ecosystem

### Phase 1 Tools (MVP)

1. **render_latex** - LaTeX math rendering (KaTeX)
   - Equations, derivations, formulas
   - Inline and display mode
   - Custom macros for STEM notation
   - Tool calling with JSON Schema

2. **render_diagram** - Diagram rendering (Mermaid)
   - System diagrams, flowcharts
   - Molecular structures, network architectures
   - Computational graphs
   - Tool calling with Mermaid syntax

3. **render_code** - Code display (Monaco, read-only)
   - Python, JavaScript, TypeScript, Java, C++, etc.
   - Syntax highlighting
   - Display-only in Phase 1
   - Tool calling with language specification

4. **plot_math** - Interactive math (GeoGebra)
   - Function plotting, 2D/3D graphs
   - Interactive manipulations
   - Geometry, vectors, calculus
   - Tool calling with GeoGebra commands

5. **Memory Tools** (Memory Agent):
   - **save_memory**: Save concepts to long-term memory
   - **recall_memory**: Retrieve concepts from past sessions
   - **compress_messages**: Summarize old messages (saves tokens)
   - **update_config**: Update user preferences
   - **create_todo**: Create learning goals

### Phase 2 Tools

- **execute_code** - Code execution sandbox (Judge0)
- **Mafs** - React-native math viz (alternative to GeoGebra)
- **SymPy** - Symbolic math verification

Full details: **[tools.md](./tools.md)**

---

## 📖 Documentation Structure

### For Developers

1. **Start Here**: [implementation-plan.md](./implementation-plan.md)
   - Day 1 setup checklist
   - Week-by-week tasks
   - Risk mitigation

2. **Architecture**: [spec.md](./spec.md)
   - Database schema
   - API contracts
   - Frontend architecture

3. **Tools**: [tools.md](./tools.md)
   - Integration patterns
   - Code examples
   - Testing strategy

### For AI/Pedagogy

1. **Agent Design**: [agent.md](./agent.md)
   - Teaching workflow
   - System prompts
   - Cost optimization

---

## 🎓 Research Foundations

This project is informed by research on:

**AI Teaching Tools** (2025):
- ChatGPT Study Mode (Socratic method, hard reveal)
- Khanmigo (Khan Academy AI tutor)
- Interactive Sketchpad (code interpreter for visualizations)
- Socratic Math Tutor (2+ reasoning steps before answers)

**Learning Science**:
- Adaptive scaffolding (Stanford 2025 study)
- Cognitive efficiency scoring
- Worked examples → Faded examples → Problem solving
- Zone of Proximal Development

**Architecture Patterns**:
- **LangGraph.js** multi-agent orchestration (StateGraph with parallel edges)
- **Professor + Sub-agents** (functional specialization, not domain)
- **Parallel execution** (Promise.all for independent tasks)
- **Memory Agent** (proactive context management)
- Server-Sent Events (SSE) for streaming
- **Tool calling** (LLM-native function calling, not block parsing)
- Tool registry for pluggable renderers
- Multi-provider LLM abstraction

---

## 📈 Success Metrics

### Technical

- ✅ <$0.01 average cost per interaction
- ✅ <3 second first token latency
- ✅ 80%+ code coverage on critical paths
- ✅ 90%+ workflow completion rate
- ✅ Parallel execution reduces latency (7s → 5s, 28% improvement)
- ✅ Memory Agent saves 45K tokens per session

### User Experience

- ✅ Can teach 10+ STEM concepts with visualizations (across 5 domains)
- ✅ 4+ star rating (out of 5)
- ✅ Users prefer over ChatGPT for STEM learning
- ✅ >50% engagement rate (follow-up questions)

### Learning Outcomes (Phase 2)

- Concept retention after 1 week
- Ability to apply concepts (transfer tasks)
- Preference for visual explanations

---

## 🚧 Current Status

**Project Phase**: Specification Complete ✅  
**Next Step**: Development Setup (Week 1, Day 1)

**Completed**:
- ✅ Architecture design (Professor + Sub-agents from Day 1)
- ✅ Database schema (with ToolInvocation + Memory models)
- ✅ API contracts (tool calling + agent routing SSE events)
- ✅ Agent workflow design (StateGraph with parallel edges)
- ✅ Tool definitions (JSON Schema with execute handlers + Memory tools)
- ✅ Implementation plan (Weeks 1-6 detailed, includes parallel execution + Memory Agent)

**Ready to Build**:
- Follow [implementation-plan.md](./implementation-plan.md)
- Start with Day 1 checklist (Professor Agent + Canvas Agent + Result Queue)
- Estimated MVP delivery: 6-8 weeks (full-time)

---

## 🤝 Contributing

This is currently a personal project for learning and experimentation.

**Future Plans**:
- Open-source after MVP validation (Week 6)
- Community contributions (Phase 2)
- Plugin system for custom tools (Phase 3)

---

## 📄 License

MIT License - See [LICENSE](./LICENSE)

---

## 📞 Contact

**Author**: Haolong  
**Repository**: https://github.com/haolongs/Knowledge-Board  
**Built with**: Research, planning, and specifications by AI (Sisyphus/Claude)

---

## 🙏 Acknowledgments

**Inspiration**:
- **LangGraph** - Multi-agent orchestration framework
- **ChatTutor** - Streaming architecture inspiration
- **Khanmigo** - Production AI teaching system
- **Interactive Sketchpad** - Code interpreter for visualizations

**Research**:
- Stanford adaptive scaffolding study (2025)
- Socratic Math Tutor (Nov 2025)
- ChatGPT Study Mode pedagogy (July 2025)
- LLM tool calling best practices

---

**Ready to build something amazing! 🚀**

Start with: **[implementation-plan.md#getting-started](./implementation-plan.md#getting-started)**
