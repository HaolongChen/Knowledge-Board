# Frontend Specification - Knowledge-Board

**Architecture**: TanStack Start + React 19 + Zustand + TanStack Query + Tailwind CSS

---

## Directory Structure

```
frontend/
├── app/
│   ├── routes/
│   │   ├── index.tsx         # Chat page (main)
│   │   ├── sessions.tsx      # Session list
│   │   └── session.$id.tsx   # Session detail
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatInterface.tsx    # Main chat container
│   │   │   ├── MessageList.tsx      # Message display
│   │   │   ├── MessageInput.tsx     # User input
│   │   │   └── AgentStatus.tsx      # Agent routing indicator
│   │   ├── canvas/
│   │   │   ├── CanvasContainer.tsx  # Multi-page container
│   │   │   ├── CanvasPage.tsx       # Single page
│   │   │   └── ToolRenderer.tsx     # Renders tool invocations
│   │   ├── renderers/
│   │   │   ├── LatexRenderer.tsx    # KaTeX integration
│   │   │   ├── MermaidRenderer.tsx  # Mermaid diagrams
│   │   │   ├── CodeRenderer.tsx     # Monaco editor
│   │   │   └── GeoGebraRenderer.tsx # GeoGebra applet
│   │   └── ui/
│   │       ├── Button.tsx           # shadcn/ui button
│   │       ├── Card.tsx             # shadcn/ui card
│   │       └── Input.tsx            # shadcn/ui input
│   ├── hooks/
│   │   ├── useSSE.ts                # Server-Sent Events hook
│   │   ├── useChat.ts               # Chat logic
│   │   └── useSession.ts            # Session management
│   ├── stores/
│   │   ├── chatStore.ts             # Message state (Zustand)
│   │   ├── sessionStore.ts          # Session state
│   │   └── canvasStore.ts           # Canvas pages/tools
│   ├── lib/
│   │   ├── api.ts                   # Backend API client
│   │   └── utils.ts                 # Utilities
│   └── styles/
│       └── globals.css              # Tailwind CSS
├── public/
│   ├── favicon.ico
│   └── geogebra/                    # GeoGebra assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vitest.config.ts
└── SPEC.md (this file)
```

---

## Tech Stack

- **Framework**: TanStack Start (React 19 SSR framework)
- **State Management**: Zustand (lightweight, no boilerplate)
- **Server State**: TanStack Query (caching, refetching)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Visualization**:
  - KaTeX (LaTeX math)
  - Mermaid (diagrams)
  - Monaco Editor (code display)
  - GeoGebra (interactive math)
- **Testing**: Vitest + Testing Library
- **Build**: Vite

---

## Key Features

### 1. Real-Time Chat with SSE Streaming

**SSE Hook**:
```typescript
const useSSE = (sessionId: string) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [currentAgent, setCurrentAgent] = useState<string>('professor')
  
  useEffect(() => {
    const eventSource = new EventSource(`/api/chat/stream/${sessionId}`)
    
    eventSource.addEventListener('token', (e) => {
      const data = JSON.parse(e.data)
      // Append token to current message
    })
    
    eventSource.addEventListener('agent-routing', (e) => {
      const data = JSON.parse(e.data)
      setCurrentAgent(data.to)
    })
    
    eventSource.addEventListener('tool-call', (e) => {
      const data = JSON.parse(e.data)
      // Add tool call to canvas
    })
    
    eventSource.addEventListener('tool-result', (e) => {
      const data = JSON.parse(e.data)
      // Render tool result in canvas
    })
    
    return () => eventSource.close()
  }, [sessionId])
  
  return { messages, currentAgent }
}
```

### 2. Agent Status Indicator

**Shows current agent + parallel execution**:
```tsx
<AgentStatus>
  <AgentTimeline>
    {agentEvents.map(event => (
      <AgentNode key={event.id} active={event.agent === currentAgent}>
        {event.agent === 'professor' && <ProfessorIcon />}
        {event.agent === 'research' && <ResearchIcon />}
        {event.agent === 'reasoning' && <ReasoningIcon />}
        {event.agent === 'canvas' && <CanvasIcon />}
        {event.agent === 'memory' && <MemoryIcon />}
      </AgentNode>
    ))}
  </AgentTimeline>
  
  {executionMode === 'parallel' && (
    <ParallelIndicator>
      <Badge>Parallel Execution</Badge>
      <span>Running {parallelCount} agents simultaneously</span>
    </ParallelIndicator>
  )}
</AgentStatus>
```

### 3. Canvas System (Multi-Page)

**Canvas Container**:
```tsx
<CanvasContainer>
  <Tabs>
    {pages.map(page => (
      <TabsTrigger key={page.id}>{page.title}</TabsTrigger>
    ))}
  </Tabs>
  
  {pages.map(page => (
    <TabsContent key={page.id}>
      <CanvasPage page={page}>
        {page.toolInvocations.map(invocation => (
          <ToolRenderer key={invocation.id} invocation={invocation} />
        ))}
      </CanvasPage>
    </TabsContent>
  ))}
</CanvasContainer>
```

**Tool Renderer** (dispatches to specific renderer):
```tsx
const ToolRenderer = ({ invocation }: { invocation: ToolInvocation }) => {
  switch (invocation.toolId) {
    case 'render_latex':
      return <LatexRenderer equation={invocation.parameters.equation} />
    case 'render_diagram':
      return <MermaidRenderer diagram={invocation.parameters.diagram} />
    case 'render_code':
      return <CodeRenderer code={invocation.parameters.code} language={invocation.parameters.language} />
    case 'plot_math':
      return <GeoGebraRenderer commands={invocation.parameters.commands} />
    default:
      return <div>Unknown tool: {invocation.toolId}</div>
  }
}
```

### 4. Visualization Renderers

**LatexRenderer** (KaTeX):
```tsx
import katex from 'katex'

const LatexRenderer = ({ equation, displayMode = true }) => {
  const html = katex.renderToString(equation, {
    displayMode,
    throwOnError: false
  })
  
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
```

**MermaidRenderer**:
```tsx
import mermaid from 'mermaid'

const MermaidRenderer = ({ diagram }) => {
  const [svg, setSvg] = useState('')
  
  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: 'default' })
    mermaid.render('mermaid-' + Date.now(), diagram)
      .then(result => setSvg(result.svg))
  }, [diagram])
  
  return <div dangerouslySetInnerHTML={{ __html: svg }} />
}
```

**CodeRenderer** (Monaco):
```tsx
import Editor from '@monaco-editor/react'

const CodeRenderer = ({ code, language }) => {
  return (
    <Editor
      height="400px"
      language={language}
      value={code}
      theme="vs-dark"
      options={{
        readOnly: true,
        minimap: { enabled: false },
        lineNumbers: 'on'
      }}
    />
  )
}
```

**GeoGebraRenderer**:
```tsx
const GeoGebraRenderer = ({ commands }) => {
  const appletRef = useRef(null)
  
  useEffect(() => {
    const params = {
      appName: "classic",
      width: 800,
      height: 600,
      showToolBar: true
    }
    
    const applet = new window.GGBApplet(params, true)
    applet.inject('ggb-element')
    
    applet.registerClientListener((event) => {
      if (event.type === 'appLoaded') {
        commands.forEach(cmd => applet.evalCommand(cmd))
      }
    })
    
    appletRef.current = applet
  }, [commands])
  
  return <div id="ggb-element" />
}
```

### 5. State Management (Zustand)

**Chat Store**:
```typescript
interface ChatState {
  messages: Message[]
  currentAgent: string
  executionMode: 'parallel' | 'sequential'
  parallelCount: number
  addMessage: (message: Message) => void
  setAgent: (agent: string) => void
  setExecutionMode: (mode: 'parallel' | 'sequential', count?: number) => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  currentAgent: 'professor',
  executionMode: 'sequential',
  parallelCount: 0,
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  setAgent: (agent) => set({ currentAgent: agent }),
  setExecutionMode: (mode, count = 0) => set({ executionMode: mode, parallelCount: count })
}))
```

**Canvas Store**:
```typescript
interface CanvasState {
  pages: Page[]
  activePageId: string | null
  addPage: (page: Page) => void
  addToolInvocation: (pageId: string, invocation: ToolInvocation) => void
  setActivePage: (pageId: string) => void
}

export const useCanvasStore = create<CanvasState>((set) => ({
  pages: [],
  activePageId: null,
  addPage: (page) => set((state) => ({
    pages: [...state.pages, page]
  })),
  addToolInvocation: (pageId, invocation) => set((state) => ({
    pages: state.pages.map(p => 
      p.id === pageId 
        ? { ...p, toolInvocations: [...p.toolInvocations, invocation] }
        : p
    )
  })),
  setActivePage: (pageId) => set({ activePageId: pageId })
}))
```

---

## Testing Strategy

### Component Tests

**Renderers**:
- LatexRenderer: Valid/invalid LaTeX, display modes
- MermaidRenderer: Async rendering, error handling
- CodeRenderer: Multi-language support, read-only mode
- GeoGebraRenderer: Command execution, interactive manipulation

**Chat Components**:
- ChatInterface: Message display, input handling
- MessageList: Message rendering, scrolling
- AgentStatus: Agent transitions, parallel indicator

**Canvas Components**:
- CanvasContainer: Multi-page tabs, page switching
- ToolRenderer: Dispatches to correct renderer

### Integration Tests

**SSE Streaming**:
- Receives tokens and updates message
- Handles agent routing events
- Renders tool calls in canvas
- Displays tool results

**State Management**:
- Zustand stores update correctly
- State persists across component remounts

---

## Development Workflow

### TDD Approach

1. **Write component test first**
   ```typescript
   describe('LatexRenderer', () => {
     it('should render valid LaTeX equation', () => {
       render(<LatexRenderer equation="E = mc^2" />)
       expect(screen.getByText(/E = mc/)).toBeInTheDocument()
     })
   })
   ```

2. **Implement component to pass test**
3. **Run tests**: `npm test`
4. **Fix failures immediately**
5. **Refactor if needed**

### Test Commands

```bash
# Run all tests
npm test

# Run specific suite
npm test -- components/renderers

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

---

## UI Design (Tailwind + shadcn/ui)

**Theme**:
- Dark mode default
- Accent color: Indigo
- Rounded corners: medium
- Spacing: consistent 4px grid

**Components**:
- Button: shadcn/ui with loading states
- Card: shadcn/ui for canvas pages
- Input: shadcn/ui with validation
- Badge: for agent status, execution mode
- Tabs: for canvas pages

---

## Next Steps

1. Initialize frontend project (TanStack Start)
2. Install dependencies (Zustand, TanStack Query, Tailwind, shadcn/ui)
3. Setup KaTeX + Mermaid + Monaco
4. Implement SSE hook (Week 1 Day 5)
5. Implement chat interface (Week 1 Day 5)
6. Implement agent status (Week 1 Day 5)
7. Implement canvas system (Week 3 Day 5)
8. Implement all renderers (Week 3 Days 3-4, Week 5 Days 1-2)

**Status**: Ready for Week 1 Days 1-2 (Project Setup)
