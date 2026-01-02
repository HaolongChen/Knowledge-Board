# Week 1 Days 1-2: Project Setup Progress

**Date**: January 1, 2026  
**Status**: In Progress  
**Target**: Complete project scaffolding and infrastructure setup

---

## ✅ Completed

### 1. Monorepo Structure
- Created `backend/`, `frontend/`, `docs/specs/` directories
- Setup root `package.json` with workspace configuration
- Added npm scripts for dev, build, test, lint

### 2. Docker Compose Infrastructure
- PostgreSQL 16 (database)
- Redis 7 (caching + session state)
- Backend service (Express.js)
- Frontend service (TanStack Start)
- Health checks configured
- Volume persistence

### 3. Backend Scaffolding
- ✅ `backend/package.json` with all dependencies
  - LangGraph.js 0.2.0
  - Anthropic SDK 0.30.0
  - OpenAI SDK 4.76.0
  - Prisma ORM 5.22.0
  - Express.js 4.21.2
  - Vitest testing framework
- ✅ `backend/tsconfig.json` (strict TypeScript config)
- ✅ `backend/vitest.config.ts` (test configuration with coverage)
- ✅ `backend/SPEC.md` (complete backend specification)
- ✅ `backend/prisma/schema.prisma` (v3.0 schema with Memory models)

### 4. Environment Configuration
- ✅ `.env.example` with all required variables
- Ready for API keys (Anthropic, OpenAI)
- Database and Redis URLs configured

### 5. Prisma Schema (v3.0)
**Core Models**:
- User (learning profile)
- Session (with workflow stages)
- Message (with agentType field for Professor/Research/Reasoning/Canvas/Memory/Verification)
- Page (canvas pages for visualizations)
- ToolInvocation (tool calling architecture)

**Memory Agent Models (NEW in v3.0)**:
- Memory (long-term concept storage)
- UserConfig (user preferences)
- LearningGoal (learning todos)

**Supporting Models**:
- SessionConcept, Concept, PrerequisiteRelation
- Feedback, UsageLog (cost tracking)

**Enums**:
- AgentType: PROFESSOR, RESEARCH, REASONING, CANVAS, **MEMORY** (new), VERIFICATION
- WorkflowStage: includes **MEMORY** stage (new)
- GoalStatus: PENDING, IN_PROGRESS, COMPLETED, CANCELLED

---

## ⏳ Next Steps (Remaining in Days 1-2)

### Backend
1. Initialize npm project: `cd backend && npm install`
2. Generate Prisma client: `npx prisma generate`
3. Create Docker Compose Dockerfiles (Dockerfile.dev for backend/frontend)
4. Start Docker services: `docker-compose up -d`
5. Run Prisma migrations: `npx prisma migrate dev --name init`
6. Verify database connection

### Frontend
1. Initialize TanStack Start project
2. Create `frontend/package.json` with dependencies
3. Create `frontend/tsconfig.json`
4. Create `frontend/vitest.config.ts`
5. Create `frontend/SPEC.md` (frontend specification)
6. Setup basic routing (`app/routes/`)

### Testing
1. Verify Docker services healthy
2. Test Prisma connection
3. Create initial health check endpoint (`GET /api/health`)
4. Test frontend development server

---

## 🏗️ Architecture Decisions

### Professor + Sub-agents (v3.0)
- **Professor Agent**: Main orchestrator (Claude Haiku)
- **Research Agent**: Information retrieval (GPT-4o-mini)
- **Reasoning Agent**: Problem solving (Claude Haiku)
- **Canvas Agent**: Visualizations (Claude Haiku)
- **Memory Agent**: Proactive context management (GPT-4o-mini) ← NEW
- **Verification Agent**: Correctness checking (GPT-4o-mini)

### Parallel Execution
- Independent tasks run with `Promise.all()`
- Results collected in result queue
- Professor decides parallel vs sequential

### Memory Agent (Proactive)
**Automatic Triggers**:
1. Context >75% → compress_messages
2. Professor synthesis complete → save_memory
3. User states preference → update_config
4. Complex concept explained → save_memory
5. User sets goal → create_todo

---

## 📊 Cost Optimization Strategy

| Agent | Model | Cost/1K | Usage |
|-------|-------|---------|-------|
| Professor | Claude Haiku | $0.001 | Orchestration + teaching (60%) |
| Research | GPT-4o-mini | $0.00015 | Retrieval (10%) |
| Reasoning | Claude Haiku | $0.001 | Problem-solving (15%) |
| Canvas | Claude Haiku | $0.001 | Tool calling (10%) |
| Memory | GPT-4o-mini | $0.00015 | Memory ops (5%) |
| Verification | GPT-4o-mini | $0.00015 | Verification (<5%) |

**Target**: <$0.01 per interaction

---

## 📝 Key Files Created

```
Knowledge-Board/
├── package.json (root monorepo)
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── SPEC.md
│   └── prisma/
│       └── schema.prisma (v3.0 with Memory models)
└── frontend/
    └── SPEC.md
```

---

## 🧪 Testing Strategy

### TDD Approach (Strict)
1. Write test first
2. Implement minimal code to pass
3. Run tests: `npm test`
4. **Fix failures immediately** (no moving forward with broken tests)
5. Refactor if needed
6. Repeat

**Coverage Target**: 80%+ on critical paths

---

## 🎯 Success Criteria for Days 1-2

- [x] Monorepo structure created
- [x] Docker Compose configuration complete
- [x] Backend package.json with all dependencies
- [x] Prisma schema v3.0 with Memory models
- [x] Environment configuration ready
- [x] Backend and Frontend SPEC.md complete
- [ ] npm install successful (backend + frontend)
- [ ] Docker services running
- [ ] Prisma migrations applied
- [ ] Database connection verified
- [ ] Basic health check endpoint working

---

## 📦 Dependencies Installed (Pending npm install)

### Backend Core
- express, cors, helmet (HTTP server)
- @langchain/langgraph, @langchain/core (multi-agent orchestration)
- @langchain/anthropic, @anthropic-ai/sdk (Claude Haiku)
- @langchain/openai, openai (GPT-4o-mini)
- @prisma/client (database ORM)
- ioredis (Redis client)
- zod (validation)

### Backend Dev
- typescript, tsx (TypeScript runtime)
- vitest, @vitest/coverage-v8 (testing)
- prisma (ORM CLI)
- eslint, @typescript-eslint/* (linting)

---

## 🚀 Next Actions

1. Run `npm install` in backend (install all dependencies)
2. Run `npx prisma generate` (generate Prisma client)
3. Initialize frontend project (TanStack Start)
4. Create Dockerfiles for development
5. Start Docker Compose
6. Run database migrations
7. Verify all services healthy

**Estimated Time Remaining**: 8 hours (to complete Days 1-2)

---

**Status**: Project scaffolding 70% complete. Ready for npm install and Docker setup.
