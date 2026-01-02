# Tool Ecosystem Design - Knowledge-Board AI Teaching Platform

**Version**: 2.0  
**Date**: December 31, 2025  
**Focus**: General STEM Teaching | Tool Calling Architecture | Extensible Tool Registry

> **⚠️ MIGRATION STATUS**: This document has been partially updated for v2.0 (tool calling architecture).
> 
> **✅ Completed**:
> - Tool Calling Architecture section (new)
> - Tool Registry Pattern (new)
> - render_latex tool definition with JSON Schema
> - Tool Priorities updated for general STEM
> 
> **🚧 Remaining (lower priority)**:
> - Update remaining tool examples (Mermaid, Monaco, GeoGebra) to tool calling format
> - Remove all block parser syntax references
> - Add JSON Schema definitions for all Phase 1 tools
> 
> **Key Changes from v1.0**:
> - **Removed**: Block parser syntax (```` ```latex[id;title] ````)
> - **Added**: Tool calling with JSON Schema
> - **Added**: Tool Registry pattern for extensibility
> - **Changed**: Tools now have `execute()` handlers on backend
> - **Changed**: Frontend receives pre-rendered results (not raw content)
>
> For implementation, follow the patterns established in:
> - **Tool Calling Architecture** section (how tools work)
> - **Tool Registry Pattern** section (how to register tools)
> - **render_latex** example (complete tool implementation)

---

## Table of Contents

1. [Tool Calling Architecture](#tool-calling-architecture)
2. [Tool Registry Pattern](#tool-registry-pattern)
3. [Core Tools (Phase 1)](#core-tools-phase-1)
4. [Production Tools (Phase 2)](#production-tools-phase-2)
5. [Tool Integration Examples](#tool-integration-examples)
6. [Testing Strategy](#testing-strategy)
7. [Future Tools (Phase 3)](#future-tools-phase-3)

---

## Tool Calling Architecture

### Overview

Knowledge-Board uses **LLM-native tool calling** (function calling) instead of block parsing. Agents dynamically discover and invoke tools through JSON Schema definitions.

**Flow**:
```
User Question → LangGraph Agent → Decides to use tool → LLM returns tool call
→ Backend executes tool → Returns result → LLM continues with result in context
→ Streams to frontend → Frontend renders tool result
```

### Tool Interface

Every tool implements this interface:

```typescript
interface Tool {
  // Unique identifier (e.g., 'render_latex', 'plot_function')
  id: string
  
  // Human-readable name
  name: string
  
  // Description for LLM (guides when to use this tool)
  description: string
  
  // JSON Schema for tool parameters (OpenAI function calling format)
  schema: {
    type: 'object'
    properties: Record<string, JSONSchemaProperty>
    required?: string[]
  }
  
  // Execution handler
  execute: (params: Record<string, any>) => Promise<ToolResult>
}

interface ToolResult {
  success: boolean
  data?: any
  error?: string
  pageId?: string  // Which canvas page to render on
  html?: string    // Rendered HTML (optional, for display)
}
```

### Example: render_latex Tool

```typescript
const renderLatexTool: Tool = {
  id: 'render_latex',
  name: 'render_latex',
  description: 'Render LaTeX mathematical equations. Use for formulas, equations, matrices, calculus notation, etc.',
  
  schema: {
    type: 'object',
    properties: {
      math: {
        type: 'string',
        description: 'The LaTeX math expression to render (e.g., "\\frac{\\partial L}{\\partial w}")'
      },
      displayMode: {
        type: 'boolean',
        description: 'If true, renders as block equation (centered). If false, renders inline.',
        default: false
      },
      pageId: {
        type: 'string',
        description: 'Canvas page ID to render on (e.g., "eq-1", "derivation-1")'
      }
    },
    required: ['math', 'pageId']
  },
  
  execute: async (params) => {
    try {
      // Server-side KaTeX rendering
      const html = katex.renderToString(params.math, {
        displayMode: params.displayMode || false,
        throwOnError: false
      })
      
      return {
        success: true,
        data: { html, math: params.math, displayMode: params.displayMode },
        pageId: params.pageId,
        html
      }
    } catch (error) {
      return {
        success: false,
        error: `KaTeX rendering failed: ${error.message}`
      }
    }
  }
}
```

### How LLMs See Tools

When agents call LLMs, tools are passed in OpenAI function calling format:

```typescript
const response = await llm.chat({
  messages: conversationHistory,
  tools: [
    {
      type: 'function',
      function: {
        name: 'render_latex',
        description: 'Render LaTeX mathematical equations. Use for formulas, equations, matrices, calculus notation, etc.',
        parameters: {
          type: 'object',
          properties: {
            math: {
              type: 'string',
              description: 'The LaTeX math expression to render'
            },
            displayMode: {
              type: 'boolean',
              description: 'If true, renders as block equation',
              default: false
            },
            pageId: {
              type: 'string',
              description: 'Canvas page ID to render on'
            }
          },
          required: ['math', 'pageId']
        }
      }
    },
    // ... other tools
  ]
})

// LLM responds with tool call
{
  role: 'assistant',
  content: null,
  tool_calls: [
    {
      id: 'call_abc123',
      type: 'function',
      function: {
        name: 'render_latex',
        arguments: '{"math": "E = mc^2", "displayMode": true, "pageId": "eq-einstein"}'
      }
    }
  ]
}
```

---

## Tool Registry Pattern

### Registry Implementation

```typescript
// backend/src/services/ToolRegistry.ts
import { Tool, ToolResult } from '../types/tools'

class ToolRegistry {
  private tools: Map<string, Tool> = new Map()
  
  /**
   * Register a new tool (called during app initialization)
   */
  register(tool: Tool): void {
    if (this.tools.has(tool.id)) {
      throw new Error(`Tool ${tool.id} already registered`)
    }
    
    this.tools.set(tool.id, tool)
    console.log(`[ToolRegistry] Registered tool: ${tool.id}`)
  }
  
  /**
   * Get a specific tool by ID
   */
  get(id: string): Tool | undefined {
    return this.tools.get(id)
  }
  
  /**
   * Get all registered tools
   */
  getAll(): Tool[] {
    return Array.from(this.tools.values())
  }
  
  /**
   * Execute a tool by ID with given parameters
   */
  async execute(toolId: string, params: Record<string, any>): Promise<ToolResult> {
    const tool = this.get(toolId)
    
    if (!tool) {
      return {
        success: false,
        error: `Tool ${toolId} not found`
      }
    }
    
    try {
      return await tool.execute(params)
    } catch (error) {
      return {
        success: false,
        error: `Tool execution failed: ${error.message}`
      }
    }
  }
  
  /**
   * Convert to OpenAI function calling format
   */
  toOpenAIFormat(): Array<{type: 'function', function: any}> {
    return this.getAll().map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.schema
      }
    }))
  }
  
  /**
   * Convert to Anthropic tool format
   */
  toAnthropicFormat(): Array<{name: string, description: string, input_schema: any}> {
    return this.getAll().map(tool => ({
      name: tool.name,
      description: tool.description,
      input_schema: tool.schema
    }))
  }
}

// Singleton instance
export const toolRegistry = new ToolRegistry()
```

### Tool Registration (App Initialization)

```typescript
// backend/src/index.ts
import { toolRegistry } from './services/ToolRegistry'
import { renderLatexTool } from './tools/renderLatex'
import { renderDiagramTool } from './tools/renderDiagram'
import { renderCodeTool } from './tools/renderCode'
import { plotMathTool } from './tools/plotMath'

// Register all tools at startup
toolRegistry.register(renderLatexTool)
toolRegistry.register(renderDiagramTool)
toolRegistry.register(renderCodeTool)
toolRegistry.register(plotMathTool)

console.log(`[App] Registered ${toolRegistry.getAll().length} tools`)
```

### Adding New Tools Dynamically

To add a new tool, simply implement the Tool interface and register it:

```typescript
// backend/src/tools/myCustomTool.ts
import { Tool } from '../types/tools'

export const myCustomTool: Tool = {
  id: 'my_custom_tool',
  name: 'my_custom_tool',
  description: 'Does something amazing',
  
  schema: {
    type: 'object',
    properties: {
      input: { type: 'string', description: 'Input parameter' }
    },
    required: ['input']
  },
  
  execute: async (params) => {
    // Your implementation here
    return { success: true, data: { result: 'amazing!' } }
  }
}

// In index.ts
toolRegistry.register(myCustomTool)
```

**No code changes needed elsewhere** - LangGraph agents will automatically discover and use the new tool.

---

## Tool Priorities

### Decision Framework

For STEM teaching, prioritize tools based on:

1. **Usage Frequency**: How often will students need this?
2. **Learning Impact**: Does it significantly improve understanding?
3. **Implementation Complexity**: Time to integrate vs. value delivered
4. **Cost**: Runtime costs (API fees, compute)
5. **Extensibility**: Can it handle multiple domains (math, physics, CS, bio, chem)?

### STEM Teaching Tool Matrix

| Tool | Usage | Impact | Complexity | Phase | Priority |
|------|-------|--------|------------|-------|----------|
| **KaTeX** | Very High | High | Low | 1 | P0 (Critical) |
| **Mermaid** | High | High | Low | 1 | P0 (Critical) |
| **Monaco Editor** | High | Medium | Low | 1 | P0 (Critical) |
| **GeoGebra** | High | Very High | Medium | 1 | P1 (Important) |
| **Judge0** | Medium | High | High | 2 | P2 (Defer) |
| **Mafs** | Medium | High | Medium | 2 | P2 (Alternative to GeoGebra) |
| **SymPy API** | Medium | Medium | Medium | 2 | P2 (Verification) |
| **Excalidraw** | Low | Medium | Low | 2 | P3 (Nice-to-have) |
| **3D Visualizer** | Low | High | High | 3 | P3 (Advanced) |

**Justification for STEM Focus**:
- **KaTeX**: Essential for all STEM domains (math notation, physics equations, chemistry formulas, biology models)
- **Mermaid**: Universal for diagrams (network architectures, molecular structures, flowcharts, system diagrams)
- **GeoGebra**: Powerful for interactive math/physics visualizations (functions, vectors, 3D geometry)
- **Monaco**: Display code implementations across languages (Python, JavaScript, Java, C++, etc.)
- **Judge0**: Deferred because Phase 1 focuses on theory/visualization (code execution comes in Phase 2)

---

## Core Tools (Phase 1)

### 1. render_latex - LaTeX Math Rendering

**Purpose**: Render mathematical equations using KaTeX (inline or display mode).

**Why KaTeX over MathJax?**:
- ✅ Faster rendering (~10x)
- ✅ No layout shift (pre-calculated dimensions)
- ✅ Smaller bundle size
- ✅ Server-side rendering support

**Installation**:
```bash
npm install katex @types/katex
```

**Tool Definition**:

```typescript
// backend/src/tools/renderLatex.ts
import katex from 'katex'
import { Tool, ToolResult } from '../types/tools'

export const renderLatexTool: Tool = {
  id: 'render_latex',
  name: 'render_latex',
  description: `Render LaTeX mathematical equations and formulas.

Use this tool for:
- Equations (quadratic formula, differential equations, integrals)
- Mathematical notation (matrices, vectors, sets, functions)
- Chemical formulas (H₂O as H_2O)
- Physics equations (F=ma, E=mc², Maxwell's equations)

Examples:
- Inline: "\\frac{1}{2}"
- Display: "\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}"
- Matrix: "\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}"`,
  
  schema: {
    type: 'object',
    properties: {
      math: {
        type: 'string',
        description: 'LaTeX math expression (e.g., "E = mc^2", "\\frac{\\partial L}{\\partial w}")'
      },
      displayMode: {
        type: 'boolean',
        description: 'If true, renders as centered block equation. If false, renders inline.',
        default: false
      },
      pageId: {
        type: 'string',
        description: 'Canvas page ID to render on (e.g., "eq-1", "formula-quadratic")'
      },
      title: {
        type: 'string',
        description: 'Optional title for the equation (e.g., "Pythagorean Theorem")'
      }
    },
    required: ['math', 'pageId']
  },
  
  execute: async (params) => {
    try {
      const html = katex.renderToString(params.math, {
        displayMode: params.displayMode || false,
        throwOnError: false,
        strict: false,
        trust: true,  // Allow \href, \url
        macros: {
          // Common STEM macros
          '\\RR': '\\mathbb{R}',
          '\\NN': '\\mathbb{N}',
          '\\ZZ': '\\mathbb{Z}',
          '\\QQ': '\\mathbb{Q}',
          '\\CC': '\\mathbb{C}',
          '\\E': '\\mathbb{E}',
          '\\Var': '\\text{Var}',
          '\\Cov': '\\text{Cov}',
          '\\grad': '\\nabla',
          '\\div': '\\nabla \\cdot',
          '\\curl': '\\nabla \\times',
          '\\laplacian': '\\nabla^2',
          '\\pdv': '\\frac{\\partial #1}{\\partial #2}',
          '\\dv': '\\frac{d #1}{d #2}',
          '\\loss': '\\mathcal{L}',
        }
      })
      
      return {
        success: true,
        data: {
          html,
          math: params.math,
          displayMode: params.displayMode || false,
          title: params.title
        },
        pageId: params.pageId,
        html
      }
    } catch (error) {
      return {
        success: false,
        error: `KaTeX rendering failed: ${error.message}\nInput: ${params.math}`
      }
    }
  }
}
```

**Frontend Renderer** (receives tool result):

```typescript
// frontend/app/components/canvas/renderers/LatexRenderer.tsx
import { useEffect, useRef } from 'react'
import 'katex/dist/katex.min.css'

interface LatexRendererProps {
  html: string        // Pre-rendered HTML from backend
  title?: string
  displayMode?: boolean
  className?: string
}

export const LatexRenderer = ({ 
  html, 
  title,
  displayMode = false,
  className = '' 
}: LatexRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (!containerRef.current) return
    
    // Insert pre-rendered HTML from backend
    containerRef.current.innerHTML = html
  }, [html])
  
  return (
    <div className={`latex-container ${className}`}>
      {title && (
        <div className="text-sm font-semibold text-gray-700 mb-2">
          {title}
        </div>
      )}
      <div 
        ref={containerRef} 
        className={displayMode ? 'text-center my-4' : 'inline-block'}
        aria-label="Mathematical equation"
      />
    </div>
  )
}
```

**LLM Usage Example**:

```typescript
// Agent decides to explain quadratic formula
const messages = [
  { role: 'user', content: 'Explain the quadratic formula' },
  {
    role: 'assistant',
    content: null,
    tool_calls: [
      {
        id: 'call_123',
        type: 'function',
        function: {
          name: 'render_latex',
          arguments: JSON.stringify({
            math: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
            displayMode: true,
            pageId: 'eq-quadratic',
            title: 'Quadratic Formula'
          })
        }
      }
    ]
  }
]
```

**Common STEM Patterns**:
```latex
% Calculus
\int_{a}^{b} f(x) dx = F(b) - F(a)
\lim_{x \to 0} \frac{\sin x}{x} = 1
\frac{d}{dx} e^x = e^x

% Linear Algebra
A\mathbf{x} = \mathbf{b}
\det(A) = \sum_{i=1}^{n} a_{ij} C_{ij}
\|\mathbf{v}\|_2 = \sqrt{\sum_{i=1}^{n} v_i^2}

% Physics
F = ma
E = mc^2
\nabla \cdot \mathbf{E} = \frac{\rho}{\epsilon_0}

% Chemistry
2H_2 + O_2 \rightarrow 2H_2O
\Delta G = \Delta H - T\Delta S

% Probability
P(A \cap B) = P(A) \cdot P(B|A)
\E[X] = \sum_{x} x \cdot P(X=x)
```

**Testing**:
```typescript
describe('renderLatexTool', () => {
  it('renders quadratic formula', async () => {
    const result = await renderLatexTool.execute({
      math: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      displayMode: true,
      pageId: 'eq-1'
    })
    
    expect(result.success).toBe(true)
    expect(result.html).toContain('katex')
  })
  
  it('handles syntax errors gracefully', async () => {
    const result = await renderLatexTool.execute({
      math: '\\frac{incomplete',
      pageId: 'eq-error'
    })
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('rendering failed')
  })
})
```

---

### 2. Mermaid - Diagram Rendering

**Purpose**: Render network architectures, computational graphs, training pipelines.

**Installation**:
```bash
npm install mermaid
```

**Integration**:

```typescript
// frontend/app/components/canvas/renderers/MermaidRenderer.tsx
import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'

// Initialize Mermaid with theme
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  themeVariables: {
    primaryColor: '#3b82f6',    // Blue
    primaryTextColor: '#1e293b', // Dark gray
    primaryBorderColor: '#64748b',
    lineColor: '#64748b',
    fontSize: '14px',
    fontFamily: 'Inter, sans-serif'
  }
})

interface MermaidRendererProps {
  content: string
  className?: string
}

export const MermaidRenderer = ({ content, className = '' }: MermaidRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const renderDiagram = async () => {
      try {
        setError(null)
        
        // Generate unique ID for mermaid element
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`
        
        // Render diagram
        const { svg } = await mermaid.render(id, content)
        
        if (containerRef.current) {
          containerRef.current.innerHTML = svg
        }
      } catch (err) {
        console.error('Mermaid rendering error:', err)
        setError(err instanceof Error ? err.message : 'Rendering failed')
      }
    }
    
    renderDiagram()
  }, [content])
  
  if (error) {
    return (
      <div className="border border-red-300 bg-red-50 p-4 rounded">
        <p className="text-red-600 font-semibold">Diagram Error</p>
        <p className="text-red-500 text-sm font-mono">{error}</p>
      </div>
    )
  }
  
  return (
    <div 
      ref={containerRef} 
      className={`mermaid-container ${className}`}
      aria-label="Diagram"
    />
  )
}
```

**ML-Specific Diagram Types**:

```mermaid
# Neural Network Architecture
```mermaid[arch-1;ResNet Block]
graph LR
    X[Input x] --> Conv1[Conv 3x3]
    X --> Skip[Skip Connection]
    Conv1 --> BN1[BatchNorm]
    BN1 --> ReLU1[ReLU]
    ReLU1 --> Conv2[Conv 3x3]
    Conv2 --> BN2[BatchNorm]
    BN2 --> Add((+))
    Skip --> Add
    Add --> ReLU2[ReLU]
    ReLU2 --> Output[Output]
    
    style X fill:#e3f2fd
    style Output fill:#e8f5e9
    style Skip stroke:#f57c00,stroke-width:3px
```

# Training Pipeline
```mermaid[pipeline-1;Training Loop]
graph TD
    Start([Start Training]) --> LoadBatch[Load Batch]
    LoadBatch --> Forward[Forward Pass]
    Forward --> ComputeLoss[Compute Loss]
    ComputeLoss --> Backward[Backward Pass]
    Backward --> UpdateWeights[Update Weights]
    UpdateWeights --> CheckEpoch{Epoch Complete?}
    CheckEpoch -->|No| LoadBatch
    CheckEpoch -->|Yes| Validate[Validation]
    Validate --> CheckConverge{Converged?}
    CheckConverge -->|No| LoadBatch
    CheckConverge -->|Yes| End([End Training])
    
    style Start fill:#4caf50
    style End fill:#f44336
    style ComputeLoss fill:#ff9800
    style UpdateWeights fill:#2196f3
```

# Computational Graph (Backprop)
```mermaid[compgraph-1;Backpropagation]
graph LR
    x((x)) --> mul1[*]
    w1((w1)) --> mul1
    mul1 --> h((h))
    h --> sigma[σ]
    sigma --> z((z))
    z --> mul2[*]
    w2((w2)) --> mul2
    mul2 --> y((ŷ))
    y --> loss[Loss]
    ytrue((y_true)) --> loss
    
    loss -.∂L/∂ŷ.-> y
    y -.∂L/∂w2.-> w2
    y -.∂L/∂z.-> z
    z -.∂L/∂h.-> h
    h -.∂L/∂w1.-> w1
    
    style loss fill:#f44336,color:#fff
    style mul1 fill:#2196f3,color:#fff
    style mul2 fill:#2196f3,color:#fff
    style sigma fill:#4caf50,color:#fff
```

# Attention Mechanism
```mermaid[attention-1;Self-Attention]
graph TD
    X[Input Sequence] --> Q[Query W_Q]
    X --> K[Key W_K]
    X --> V[Value W_V]
    
    Q --> Matmul1[Q·K^T]
    K --> Matmul1
    
    Matmul1 --> Scale[/√d_k]
    Scale --> Softmax[Softmax]
    Softmax --> Matmul2[×V]
    V --> Matmul2
    
    Matmul2 --> Output[Attention Output]
    
    style X fill:#e3f2fd
    style Output fill:#e8f5e9
    style Softmax fill:#ff9800
```
```

**Backend Parser**:
```typescript
const MERMAID_BLOCK_REGEX = /```mermaid\[([^;]+);([^\]]+)\]([\s\S]*?)```/g

const parseMermaidBlock = (content: string): Action[] => {
  const actions: Action[] = []
  let match: RegExpExecArray | null
  
  while ((match = MERMAID_BLOCK_REGEX.exec(content)) !== null) {
    const [_, pageId, title, diagram] = match
    
    actions.push({
      type: 'SET_MERMAID',
      page: pageId.trim(),
      content: diagram.trim(),
      config: {
        title: title.trim()
      }
    })
  }
  
  return actions
}
```

---

### 3. Monaco Editor - Code Display

**Purpose**: Display code with syntax highlighting, type hints, and proper formatting.

**Note**: Phase 1 is **display-only**. No execution, no editing (yet). This keeps complexity low.

**Installation**:
```bash
npm install @monaco-editor/react monaco-editor
```

**Integration**:

```typescript
// frontend/app/components/canvas/renderers/CodeRenderer.tsx
import Editor from '@monaco-editor/react'

interface CodeRendererProps {
  content: string
  language: 'python' | 'javascript' | 'typescript'
  readOnly?: boolean
  lineNumbers?: boolean
  height?: string
}

export const CodeRenderer = ({ 
  content, 
  language, 
  readOnly = true,  // Phase 1: always read-only
  lineNumbers = true,
  height = '300px'
}: CodeRendererProps) => {
  return (
    <Editor
      height={height}
      language={language}
      value={content}
      theme="vs-dark"
      options={{
        readOnly,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 14,
        fontFamily: "'Fira Code', 'Courier New', monospace",
        lineNumbers: lineNumbers ? 'on' : 'off',
        renderLineHighlight: 'none',
        contextmenu: false,
        folding: false,
        automaticLayout: true
      }}
      loading={<div className="p-4 text-gray-500">Loading editor...</div>}
    />
  )
}
```

**Block Syntax**:
```python
Here's how to implement a simple linear layer:

```python[impl-1;Linear Layer Forward Pass]
import numpy as np

class LinearLayer:
    def __init__(self, input_dim: int, output_dim: int):
        # Initialize weights with Xavier/Glorot initialization
        self.W = np.random.randn(input_dim, output_dim) * np.sqrt(2.0 / input_dim)
        self.b = np.zeros(output_dim)
        
    def forward(self, X: np.ndarray) -> np.ndarray:
        """
        X: (batch_size, input_dim)
        Returns: (batch_size, output_dim)
        """
        return X @ self.W + self.b
        
    def backward(self, X: np.ndarray, grad_output: np.ndarray):
        """
        Compute gradients for backpropagation.
        
        grad_output: (batch_size, output_dim)
        Returns: grad_input of shape (batch_size, input_dim)
        """
        # Gradient w.r.t input
        grad_input = grad_output @ self.W.T
        
        # Gradient w.r.t weights
        self.grad_W = X.T @ grad_output
        
        # Gradient w.r.t bias
        self.grad_b = grad_output.sum(axis=0)
        
        return grad_input
\```
```

**ML Code Patterns**:

```python
# Backpropagation
def backward_pass(self, grad_loss):
    # Compute local gradients
    grad_activation = grad_loss * self.activation_derivative(self.z)
    
    # Gradients for parameters
    self.grad_W = self.input.T @ grad_activation
    self.grad_b = grad_activation.sum(axis=0)
    
    # Pass gradient to previous layer
    grad_input = grad_activation @ self.W.T
    return grad_input
```

```python
# Training loop
for epoch in range(num_epochs):
    for batch_x, batch_y in dataloader:
        # Forward pass
        output = model.forward(batch_x)
        loss = criterion(output, batch_y)
        
        # Backward pass
        grad = criterion.backward()
        model.backward(grad)
        
        # Update weights
        optimizer.step()
```

```python
# Numerical gradient check
def numerical_gradient(f, x, eps=1e-5):
    """Compute gradient numerically for verification."""
    grad = np.zeros_like(x)
    
    it = np.nditer(x, flags=['multi_index'])
    while not it.finished:
        idx = it.multi_index
        
        # f(x + eps)
        x[idx] += eps
        f_plus = f(x)
        
        # f(x - eps)
        x[idx] -= 2 * eps
        f_minus = f(x)
        
        # Central difference
        grad[idx] = (f_plus - f_minus) / (2 * eps)
        
        # Reset
        x[idx] += eps
        it.iternext()
    
    return grad
```

---

### 4. GeoGebra - Interactive Math Visualization

**Purpose**: Visualize loss surfaces, gradient descent, decision boundaries, function graphs.

**Why GeoGebra?**:
- ✅ Interactive 2D/3D plotting
- ✅ Animation support (gradient descent steps)
- ✅ Geometric constructions
- ✅ JavaScript API for programmatic control

**Integration** (via GeoGebra Apps API):

```typescript
// frontend/app/components/canvas/renderers/GeoGebraRenderer.tsx
import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    GGBApplet: any
  }
}

interface GeoGebraRendererProps {
  content: string  // GeoGebra script
  width?: number
  height?: number
}

export const GeoGebraRenderer = ({ 
  content, 
  width = 800, 
  height = 600 
}: GeoGebraRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const appletRef = useRef<any>(null)
  
  useEffect(() => {
    // Load GeoGebra API
    const script = document.createElement('script')
    script.src = 'https://www.geogebra.org/apps/deployggb.js'
    script.async = true
    document.body.appendChild(script)
    
    script.onload = () => {
      if (!containerRef.current) return
      
      // Initialize GeoGebra applet
      const params = {
        appName: 'graphing',
        width,
        height,
        showToolBar: false,
        showAlgebraInput: false,
        showMenuBar: false,
        enableRightClick: false,
        enableShiftDragZoom: true,
        showResetIcon: true,
        material_id: '',  // Empty for blank canvas
      }
      
      const applet = new window.GGBApplet(params, true)
      applet.inject(containerRef.current)
      
      // Store reference for executing commands
      appletRef.current = applet
      
      // Execute GeoGebra script after applet loads
      applet.setOnLoadCallback(() => {
        const api = applet.getAppletObject()
        
        // Parse and execute commands
        const commands = content.split('\n').filter(cmd => cmd.trim())
        commands.forEach(cmd => {
          try {
            api.evalCommand(cmd)
          } catch (err) {
            console.error('GeoGebra command error:', cmd, err)
          }
        })
      })
    }
    
    return () => {
      document.body.removeChild(script)
    }
  }, [content, width, height])
  
  return (
    <div 
      ref={containerRef} 
      className="geogebra-container border rounded"
      style={{ width, height }}
    />
  )
}
```

**ML Visualization Scripts**:

```
# 1. Loss Surface (2D - Contour Plot)
```geogebra[loss-1;Quadratic Loss Surface]
# Define loss function
f(x, y) = x^2 + y^2

# Create contour plot
ContourPlot(f(x, y), 0, 100, x, -5, 5, y, -5, 5)

# Show gradient at a point
P = (2, 1)
grad = Gradient(f, P)
Vector(P, grad)

# Animate gradient descent
t = Slider(0, 1, 0.01)
DescentPath = P - t * grad
\```

# 2. Gradient Descent Animation
```geogebra[optim-1;Gradient Descent Steps]
# Loss function
f(x, y) = (x - 2)^2 + (y + 1)^2

# Starting point
P_0 = (-3, 2)

# Learning rate
lr = 0.1

# Sequence of points (gradient descent steps)
Sequence(P_0 - lr * Gradient(f, P_{n-1}), n, 1, 20)

# Draw path
Path = Polyline(P_0, P_1, P_2, ..., P_{20})

# Animate
Animate(n, 0, 20, 0.5)
\```

# 3. Decision Boundary (Classification)
```geogebra[boundary-1;Logistic Regression Boundary]
# Decision boundary: w1*x + w2*y + b = 0
w1 = 1
w2 = 0.5
b = -1

# Boundary line
Line: w1 * x + w2 * y + b = 0

# Sample points (two classes)
PositiveClass = {(1, 1), (2, 1.5), (1.5, 2)}
NegativeClass = {(-1, 0), (-2, -1), (-1, -1.5)}

# Color by class
SetColor(PositiveClass, Blue)
SetColor(NegativeClass, Red)
\```

# 4. Activation Functions
```geogebra[activation-1;Sigmoid vs ReLU vs Tanh]
# Sigmoid
sigmoid(x) = 1 / (1 + e^(-x))

# ReLU
relu(x) = If(x > 0, x, 0)

# Tanh
tanh(x) = (e^x - e^(-x)) / (e^x + e^(-x))

# Plot all three
Plot sigmoid, relu, tanh on [-5, 5]

# Show derivatives
sigmoid_prime(x) = sigmoid(x) * (1 - sigmoid(x))
relu_prime(x) = If(x > 0, 1, 0)
tanh_prime(x) = 1 - tanh(x)^2
\```
```

**Limitations**:
- ⚠️ GeoGebra's JavaScript API is somewhat clunky
- ⚠️ 3D rendering performance can be slow
- ⚠️ Limited customization for ML-specific plots

**Alternative: Mafs (Phase 2)**:
- Pure React library (better DX)
- Lighter weight
- More customizable
- Better for programmatic plots

---

## Production Tools (Phase 2)

### 5. Judge0 - Code Execution Sandbox

**Purpose**: Execute user-written code or agent-generated code safely.

**Why Phase 2?**: Significant DevOps complexity (Docker, security, resource limits).

**Architecture**:
```
┌────────────────────────────────────────┐
│  Backend API                           │
│  POST /api/execute                     │
│  ├─ Validate code                      │
│  ├─ Enforce limits (time, memory)     │
│  └─ Submit to Judge0                   │
└────────────┬───────────────────────────┘
             │
             ▼
┌────────────────────────────────────────┐
│  Judge0 Server (Docker)                │
│  ├─ Isolate execution (containers)     │
│  ├─ Run code with limits               │
│  └─ Return output + errors             │
└────────────────────────────────────────┘
```

**Integration** (conceptual):
```typescript
// backend/src/services/code-execution.ts
import axios from 'axios'

interface ExecutionResult {
  status: 'success' | 'error' | 'timeout'
  output: string
  error?: string
  executionTime: number
}

export const executeCode = async (
  code: string, 
  language: 'python' | 'javascript'
): Promise<ExecutionResult> => {
  const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358'
  
  // Language ID mapping
  const languageIds = {
    python: 71,      // Python 3.8
    javascript: 63   // Node.js
  }
  
  // Submit code for execution
  const submissionResponse = await axios.post(`${JUDGE0_URL}/submissions`, {
    source_code: Buffer.from(code).toString('base64'),
    language_id: languageIds[language],
    cpu_time_limit: 2,      // 2 seconds max
    memory_limit: 128000,    // 128 MB
    enable_network: false    // No network access
  })
  
  const token = submissionResponse.data.token
  
  // Poll for result
  let result
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const resultResponse = await axios.get(`${JUDGE0_URL}/submissions/${token}`)
    result = resultResponse.data
    
    if (result.status.id >= 3) {  // Completed
      break
    }
  }
  
  // Parse result
  if (result.status.id === 3) {  // Accepted
    return {
      status: 'success',
      output: Buffer.from(result.stdout || '', 'base64').toString(),
      executionTime: parseFloat(result.time)
    }
  } else if (result.status.id === 5) {  // Time Limit Exceeded
    return {
      status: 'timeout',
      output: '',
      error: 'Execution timed out',
      executionTime: 2.0
    }
  } else {
    return {
      status: 'error',
      output: Buffer.from(result.stdout || '', 'base64').toString(),
      error: Buffer.from(result.stderr || '', 'base64').toString(),
      executionTime: parseFloat(result.time)
    }
  }
}
```

**Security Considerations**:
- ✅ Docker container isolation
- ✅ Resource limits (CPU, memory, time)
- ✅ No network access
- ✅ No file system write access
- ✅ Rate limiting per user

---

### 6. Mafs - React Math Visualization

**Purpose**: Alternative to GeoGebra for programmatic plotting with better React integration.

**Why Mafs?**:
- ✅ Pure React (no iframe embedding)
- ✅ Lightweight
- ✅ Excellent TypeScript support
- ✅ Customizable styling

**Installation**:
```bash
npm install mafs
```

**Example Usage**:
```typescript
import { Mafs, Coordinates, Plot, Point, Vector, Line } from 'mafs'
import 'mafs/core.css'

export const LossSurfaceVisualization = () => {
  const lossFn = (x: number, y: number) => x ** 2 + y ** 2
  
  return (
    <Mafs width={600} height={600} viewBox={{ x: [-3, 3], y: [-3, 3] }}>
      <Coordinates.Cartesian />
      
      {/* Loss surface contours */}
      <Plot.Contour
        function={lossFn}
        levels={[1, 4, 9, 16, 25]}
        color="#3b82f6"
      />
      
      {/* Gradient at a point */}
      <Point x={2} y={1} />
      <Vector tail={[2, 1]} tip={[1.6, 0.8]} color="#ef4444" />
      
      {/* Gradient descent path */}
      <Polyline points={[
        [2, 1],
        [1.6, 0.8],
        [1.28, 0.64],
        // ... more points
      ]} />
    </Mafs>
  )
}
```

**When to Use Mafs vs GeoGebra**:
- **Mafs**: Programmatic plots, React-native, custom styling
- **GeoGebra**: Interactive manipulation, geometric constructions, 3D

---

### 7. SymPy API - Symbolic Math

**Purpose**: Solve equations, simplify expressions, verify derivatives symbolically.

**Architecture**:
```
┌────────────────────────────────────────┐
│  Backend API                           │
│  POST /api/sympy/solve                 │
│  POST /api/sympy/simplify              │
│  POST /api/sympy/diff                  │
└────────────┬───────────────────────────┘
             │
             ▼
┌────────────────────────────────────────┐
│  SymPy Microservice (Python)           │
│  Flask API                             │
│  ├─ Parse expression                   │
│  ├─ Execute SymPy operation            │
│  └─ Return LaTeX result                │
└────────────────────────────────────────┘
```

**Use Cases**:
- Verify gradient derivations symbolically
- Solve optimization problems analytically
- Simplify complex expressions
- Check derivative correctness

---

## Integration Architecture

### Tool Registry Pattern

```typescript
// frontend/app/lib/renderers.ts

export interface Tool {
  id: string
  name: string
  blockTypes: string[]
  capabilities: {
    render: boolean
    execute: boolean
    interactive: boolean
  }
  render: (content: string, config?: any) => JSX.Element
  execute?: (content: string) => Promise<ExecutionResult>
}

export const TOOL_REGISTRY: Record<string, Tool> = {
  'latex': {
    id: 'latex',
    name: 'LaTeX Renderer',
    blockTypes: ['latex', 'tex', 'equation'],
    capabilities: { render: true, execute: false, interactive: false },
    render: (content, config) => (
      <LatexRenderer content={content} displayMode={config?.displayMode} />
    )
  },
  
  'mermaid': {
    id: 'mermaid',
    name: 'Mermaid Diagrams',
    blockTypes: ['mermaid', 'diagram'],
    capabilities: { render: true, execute: false, interactive: false },
    render: (content) => <MermaidRenderer content={content} />
  },
  
  'python': {
    id: 'python',
    name: 'Python Code',
    blockTypes: ['python', 'py'],
    capabilities: { 
      render: true, 
      execute: false,  // Phase 1: display only
      interactive: false 
    },
    render: (content) => (
      <CodeRenderer content={content} language="python" readOnly />
    ),
    // Phase 2: add execute
    // execute: async (content) => await executeCode(content, 'python')
  },
  
  'geogebra': {
    id: 'geogebra',
    name: 'GeoGebra Interactive',
    blockTypes: ['geogebra', 'ggb'],
    capabilities: { render: true, execute: false, interactive: true },
    render: (content, config) => (
      <GeoGebraRenderer 
        content={content} 
        width={config?.width} 
        height={config?.height} 
      />
    )
  }
}

// Helper function to get renderer for block type
export const getRenderer = (blockType: string): Tool | null => {
  return Object.values(TOOL_REGISTRY).find(tool =>
    tool.blockTypes.includes(blockType)
  ) || null
}
```

### Backend Block Parser

```typescript
// backend/src/services/block-parser.ts

interface BlockMatch {
  type: string
  page: string
  title: string
  content: string
  config?: any
}

export class BlockParser {
  private buffer = ''
  private currentBlock: BlockMatch | null = null
  
  parse(chunk: string, emit: (action: Action) => void) {
    this.buffer += chunk
    
    // Look for block start: ```TYPE[page-id;title]
    const startRegex = /```(\w+)\[([^;]+);([^\]]+)\]/
    const startMatch = this.buffer.match(startRegex)
    
    if (startMatch && !this.currentBlock) {
      const [fullMatch, type, pageId, title] = startMatch
      this.currentBlock = {
        type,
        page: pageId.trim(),
        title: title.trim(),
        content: ''
      }
      
      // Remove matched part from buffer
      this.buffer = this.buffer.slice(startMatch.index! + fullMatch.length)
    }
    
    // If inside block, look for end marker
    if (this.currentBlock) {
      const endIndex = this.buffer.indexOf('```')
      
      if (endIndex !== -1) {
        // Extract block content
        this.currentBlock.content = this.buffer.slice(0, endIndex).trim()
        
        // Emit action
        emit({
          type: this.getActionType(this.currentBlock.type),
          page: this.currentBlock.page,
          content: this.currentBlock.content,
          config: {
            title: this.currentBlock.title
          }
        })
        
        // Reset
        this.buffer = this.buffer.slice(endIndex + 3)
        this.currentBlock = null
      }
    }
    
    // Emit regular text (not part of blocks)
    // ... (text emission logic)
  }
  
  private getActionType(blockType: string): ActionType {
    const mapping: Record<string, ActionType> = {
      'latex': 'SET_LATEX',
      'mermaid': 'SET_MERMAID',
      'geogebra': 'SET_GEOGEBRA',
      'python': 'SET_PYTHON'
    }
    return mapping[blockType] || 'SET_PYTHON'
  }
}
```

---

## Testing Strategy

### Unit Tests

```typescript
// Test LaTeX rendering
describe('LatexRenderer', () => {
  it('renders simple equations', () => {
    render(<LatexRenderer content="E = mc^2" />)
    expect(screen.getByRole('math')).toBeInTheDocument()
  })
  
  it('handles display mode', () => {
    render(<LatexRenderer content="\frac{1}{2}" displayMode />)
    // Check for display-mode class
  })
  
  it('shows error for invalid LaTeX', () => {
    render(<LatexRenderer content="\invalid" />)
    expect(screen.getByText(/error/i)).toBeInTheDocument()
  })
})

// Test Mermaid rendering
describe('MermaidRenderer', () => {
  it('renders flowcharts', async () => {
    const diagram = 'graph TD\n  A --> B'
    render(<MermaidRenderer content={diagram} />)
    
    // Wait for async rendering
    await waitFor(() => {
      expect(screen.getByLabelText('Diagram')).toBeInTheDocument()
    })
  })
})

// Test block parser
describe('BlockParser', () => {
  it('parses LaTeX blocks', () => {
    const parser = new BlockParser()
    const actions: Action[] = []
    
    parser.parse('```latex[eq-1;Test]\nE = mc^2\n```', (action) => {
      actions.push(action)
    })
    
    expect(actions).toHaveLength(1)
    expect(actions[0].type).toBe('SET_LATEX')
    expect(actions[0].content).toBe('E = mc^2')
  })
  
  it('handles incomplete blocks', () => {
    const parser = new BlockParser()
    const actions: Action[] = []
    
    // Partial block (no closing ```)
    parser.parse('```latex[eq-1;Test]\nE = mc^2', (action) => {
      actions.push(action)
    })
    
    expect(actions).toHaveLength(0)  // No action emitted yet
    
    // Complete block
    parser.parse('\n```', (action) => {
      actions.push(action)
    })
    
    expect(actions).toHaveLength(1)
  })
})
```

### Integration Tests

```typescript
// Test full teaching interaction with visualization
describe('Teaching Flow', () => {
  it('generates LaTeX visualization in teaching response', async () => {
    const { sendMessage } = useChat('test-session-id')
    
    // Send message
    sendMessage('Explain the loss function')
    
    // Wait for streaming to complete
    await waitFor(() => {
      const pages = useCanvasStore.getState().pages
      const latexActions = pages.flatMap(p => p.actions).filter(a => a.type === 'SET_LATEX')
      
      expect(latexActions.length).toBeGreaterThan(0)
      expect(latexActions[0].content).toContain('\\loss')
    }, { timeout: 10000 })
  })
})
```

---

## Future Tools (Phase 3)

### Advanced ML Visualizations

1. **TensorBoard.js**: Training metrics, histograms, embeddings
2. **Attention Visualizer**: Heatmaps for transformer attention
3. **3D Embedding Viewer**: t-SNE/UMAP visualizations
4. **Model Architecture Visualizer**: Interactive network graphs (vs. static Mermaid)
5. **Dataset Explorer**: Interactive data browsing

---

## Summary: Tool Priorities

**Week 1**: KaTeX + Monaco (math + code display)
**Week 2**: Mermaid (diagrams)
**Week 3**: GeoGebra (interactive math)

**Phase 2 (Week 7+)**: Judge0, Mafs, SymPy

This tool ecosystem supports **80% of ML teaching needs** with just 4 core tools in Phase 1.

---

Next: Review these tool choices, then I'll create the final implementation plan!
