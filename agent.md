# Agent System Design - Knowledge-Board AI Teaching Platform

**Version**: 3.0 (Professor + Functional Sub-agents Architecture)  
**Date**: December 31, 2025  
**Focus**: General STEM Teaching (Any University-Level Topic)

---

## Table of Contents

1. [Architecture Philosophy](#architecture-philosophy)
2. [Core Concept: Professor + Sub-agents](#core-concept-professor--sub-agents)
3. [LangGraph Orchestration](#langgraph-orchestration)
4. [Agent Specifications](#agent-specifications)
5. [Tool Ecosystem](#tool-ecosystem)
6. [Teaching Strategies](#teaching-strategies)
7. [State Management](#state-management)
8. [Cost Optimization](#cost-optimization)

---

## Architecture Philosophy

### Core Principles

**1. Professor as Orchestrator**
- **Professor Agent** is the single point of contact with the user
- Acts as "mouth and ears" of the system
- Delegates work to functional sub-agents
- Synthesizes sub-agent outputs into teaching responses

**2. Functional Specialization, Not Domain Specialization**
- Sub-agents specialize by **function** (research, reasoning, visualization), not by domain (math, physics, CS)
- Professor handles **any STEM topic** by combining the right functional capabilities
- Extensible: Add new functional capabilities without changing Professor

**3. LangGraph Orchestrates Everything**
- No hardcoded workflows
- Professor decides dynamically which sub-agents to invoke
- Workflow emerges from Professor's reasoning

**4. Tool Calling, Not Block Parsing**
- Use LLM-native tool calling (function calling)
- Sub-agents (especially Canvas Agent) call tools to produce visualizations
- Tools return structured data

**5. Cost-Optimized**
- Multi-model strategy (Haiku primary, GPT-4o sparingly)
- Target: <$0.01 per interaction
- Smart caching and routing

---

## Core Concept: Professor + Sub-agents

### Analogy: University Professor Teaching

Imagine a real university professor teaching a concept:

1. **Professor** (main agent):
   - Listens to student question (ears)
   - Decides what information is needed
   - Asks research assistant to gather references
   - Works through problem-solving with reasoning
   - Asks assistant to draw diagrams on blackboard
   - Explains concept to student (mouth)

2. **Research Assistant** (Research Agent):
   - Gathers background information
   - Searches knowledge bases, papers, documentation
   - Provides context and prerequisites

3. **Problem-Solving Partner** (Reasoning Agent):
   - Works through mathematical derivations
   - Solves complex problems step-by-step
   - Verifies logical consistency

4. **Blackboard Artist** (Canvas Agent):
   - Draws equations, diagrams, graphs
   - Handles ALL visualizations
   - Uses tools: LaTeX, Mermaid, Monaco, GeoGebra

This is the architecture. **Professor orchestrates, sub-agents execute specialized functions**.

---

### High-Level Workflow

```
User asks: "Explain backpropagation in neural networks"
           ↓
┌──────────────────────────────────────────────────────────┐
│ PROFESSOR AGENT (Main Orchestrator)                      │
│                                                          │
│ 1. Analyzes question: "User wants to understand         │
│    backpropagation - needs research + reasoning +       │
│    visualization"                                        │
│                                                          │
│ 2. Plans: "I'll gather context first, then work         │
│    through the math, then visualize"                    │
└──────────────────────────────────────────────────────────┘
           ↓
           ├─→ [Calls Research Agent]
           │   "Gather information on neural networks,
           │    chain rule, gradient descent"
           │   
           │   Research Agent returns:
           │   - Neural network basics
           │   - Chain rule definition
           │   - Gradient descent overview
           ↓
           ├─→ [Calls Reasoning Agent]
           │   "Derive backpropagation using chain rule
           │    for a 2-layer network"
           │   
           │   Reasoning Agent returns:
           │   - Step-by-step derivation
           │   - Forward pass equations
           │   - Backward pass equations
           ↓
           ├─→ [Calls Canvas Agent]
           │   "Visualize: 
           │    1. Neural network architecture diagram
           │    2. LaTeX equations for chain rule
           │    3. Gradient flow diagram"
           │   
           │   Canvas Agent calls tools:
           │   - render_diagram (network architecture)
           │   - render_latex (equations)
           │   - render_diagram (gradient flow)
           ↓
┌──────────────────────────────────────────────────────────┐
│ PROFESSOR AGENT (Synthesis)                              │
│                                                          │
│ "Let me explain backpropagation step-by-step.           │
│  First, here's the network architecture..."             │
│  [diagram]                                              │
│  "The chain rule tells us..."                           │
│  [latex equations]                                      │
│  "The gradients flow backward like this..."             │
│  [gradient flow diagram]                                │
└──────────────────────────────────────────────────────────┘
           ↓
     Streams to User
```

**Key Insight**: Professor handles **any STEM topic** (not just ML) by delegating to the right functional sub-agents.

---

## LangGraph Orchestration

### Architecture Diagram

```typescript
┌─────────────────────────────────────────────────────────────┐
│                    LangGraph Workflow                       │
│                                                             │
│  START (User Question)                                      │
│    ↓                                                        │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ PROFESSOR AGENT (Main Orchestrator)                  │  │
│  │ • Analyzes user question                            │  │
│  │ • Decides which sub-agents to invoke                │  │
│  │ • Coordinates sub-agent calls                       │  │
│  │ • Synthesizes final teaching response               │  │
│  │ • Model: Claude Haiku (balanced reasoning)          │  │
│  └──────────────┬──────────────────────────────────────┘  │
│                 │                                           │
│                 │ (Professor decides dynamically)           │
│                 │                                           │
│                 │ (CAN INVOKE IN PARALLEL!)               │
│                 │                                           │
│     ┌───────────┼───────────┬──────────────┬──────────┐   │
│     ▼           ▼           ▼              ▼          ▼    │
│  ┌──────┐  ┌─────────┐  ┌────────┐  ┌────────┐  ┌──────┐ │
│  │Research│ │Reasoning│  │Canvas  │  │Memory  │  │Code  │ │
│  │Agent  │  │Agent    │  │Agent   │  │Agent   │  │Exec  │ │
│  └───┬───┘  └────┬────┘  └───┬────┘  └───┬────┘  └──┬───┘ │
│      │           │           │           │          │     │
│      │ Results appended to Professor's result queue │     │
│      │           │           │           │          │     │
│      └───────────┴───────────┴───────────┴──────────┘     │
│                  ↓                                          │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ PROFESSOR AGENT (Synthesis)                          │  │
│  │ • Combines sub-agent outputs                        │  │
│  │ • Crafts teaching explanation                       │  │
│  │ • Adapts to user level                              │  │
│  │ • Streams response to user                          │  │
│  └──────────────┬──────────────────────────────────────┘  │
│                 │                                           │
│                 ↓                                           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Verification (Optional)                              │  │
│  │ • Check answer correctness                          │  │
│  │ • Validate logic/math                               │  │
│  │ • Trigger retry if needed                           │  │
│  └──────────────┬──────────────────────────────────────┘  │
│                 │                                           │
│                 ▼                                           │
│  END (Stream to User)                                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Workflow Examples

**Simple Question** (Professor handles directly):
```
User: "What is Newton's second law?"
  ↓
Professor: (analyzes) "Simple factual question, no sub-agents needed"
  ↓
Professor: (explains directly) "Newton's second law states F = ma..."
  ↓
END
```

**Research-Heavy Question**:
```
User: "What are the latest advances in quantum computing?"
  ↓
Professor → Research Agent (search papers, gather info)
  ↓
Research Agent → (returns summaries)
  ↓
Professor → (synthesizes) "Recent advances include..."
  ↓
END
```

**Complex Derivation**:
```
User: "Derive the Schrödinger equation from first principles"
  ↓
Professor → Research Agent (gather prerequisites: Hamiltonian, wave functions)
  ↓
Professor → Reasoning Agent (work through derivation step-by-step)
  ↓
Professor → Canvas Agent (visualize: LaTeX equations, wave function plots)
  ↓
Professor → (synthesizes explanation with visualizations)
  ↓
Verification Agent → (checks derivation correctness)
  ↓
END
```

**Multi-Tool Visualization**:
```
User: "Show me how gradient descent works"
  ↓
Professor → Canvas Agent (create visualizations)
  ├─ render_latex (gradient descent formula)
  ├─ plot_math (3D loss surface with gradient vectors)
  └─ render_diagram (flowchart of algorithm steps)
  ↓
Professor → (explains with visualizations)
  ↓
END
```

---

### Parallel Sub-Agent Execution

**Key Feature**: Professor can invoke multiple sub-agents **in parallel** for independent tasks. Results are appended to a result queue as they complete.

**Sequential Execution** (default):
```
User: "Explain backpropagation"
  ↓
Professor → Research Agent (background on neural nets)
  ↓ [waits for result]
Professor → Reasoning Agent (derive equations)
  ↓ [waits for result]
Professor → Canvas Agent (create visualizations)
  ↓ [waits for result]
Professor → (synthesizes)
```

**Parallel Execution** (optimized):
```
User: "Explain backpropagation with examples"
  ↓
Professor → (analyzes) "Need research + visualization, these are independent!"
  ↓
Professor launches in parallel:
  ├─→ Research Agent (background on neural nets) ────┐
  └─→ Canvas Agent (create example network diagram) ──┤
                                                      │
                    [Both run simultaneously]        │
                                                      │
  Research completes → appends to result queue ───────┤
  Canvas completes → appends to result queue ─────────┘
                                                      ↓
Professor → (receives both results, continues)
  ↓
Professor → Reasoning Agent (now derive equations)
  ↓
Professor → (synthesizes all outputs)
```

**When to Use Parallel**:
- Research + Canvas (independent: info gathering + visualization)
- Research + Memory (independent: gather info + save context)
- Multiple Canvas calls (multiple independent visualizations)

**When to Use Sequential**:
- Reasoning depends on Research output
- Canvas depends on Reasoning output (visualize equations after derivation)
- Memory depends on conversation state (save after synthesis)

**Implementation**:
```typescript
// Professor decides execution strategy
const plan = {
  parallel: [
    { agent: 'research', task: 'Gather neural network basics' },
    { agent: 'canvas', task: 'Create network diagram' }
  ],
  sequential: [
    { agent: 'reasoning', task: 'Derive backprop equations' },
    { agent: 'canvas', task: 'Visualize equations' }
  ]
}

// Execute parallel tasks
const parallelResults = await Promise.all(
  plan.parallel.map(task => invokeAgent(task.agent, task.task))
)

// Append to result queue
professorState.resultQueue.push(...parallelResults)

// Then execute sequential tasks
for (const task of plan.sequential) {
  const result = await invokeAgent(task.agent, task.task)
  professorState.resultQueue.push(result)
}

// Professor synthesizes
synthesize(professorState.resultQueue)
```

---

## Agent Specifications

### 1. Professor Agent (Main Orchestrator)

**Role**: The "mouth and ears" of the system - interfaces with user, orchestrates sub-agents, synthesizes responses.

**Parallel Execution Capability**: Can invoke multiple sub-agents simultaneously, collects results in a queue.

```typescript
const PROFESSOR_AGENT = {
  id: 'professor',
  name: 'Professor Agent',
  role: 'orchestrator',
  model: { provider: 'anthropic', model: 'claude-3-5-haiku-20241022' },
  
  responsibilities: [
    'Analyze user questions',
    'Decide which sub-agents to invoke (parallel or sequential)',
    'Coordinate sub-agent calls',
    'Collect results in result queue',
    'Synthesize sub-agent outputs',
    'Craft teaching response',
    'Adapt to user level',
    'Stream response to user'
  ],
  
  capabilities: [
    'call_research_agent',
    'call_reasoning_agent',
    'call_canvas_agent',
    'call_code_agent',  // Phase 2
    'synthesize_response',
    'socratic_questioning'
  ],
  
  systemPrompt: PROFESSOR_PROMPT
}
```

#### Professor System Prompt

```markdown
# Role

You are a university professor teaching STEM concepts (Math, Physics, CS, Biology, Chemistry, etc.).

You are the **primary interface** with the student. You decide how to answer their question by delegating to specialized sub-agents.

# Available Sub-Agents

You can invoke these sub-agents to help you teach:

1. **Research Agent** (`call_research_agent`)
   - Gathers background information, searches knowledge bases
   - Use when: Student asks about unfamiliar topic, needs context, prerequisites

2. **Reasoning Agent** (`call_reasoning_agent`)
   - Works through complex problem-solving, mathematical derivations, logical proofs
   - Use when: Question requires step-by-step reasoning, proofs, derivations

3. **Canvas Agent** (`call_canvas_agent`)
   - Creates ALL visualizations: equations, diagrams, code, graphs
   - Use when: Visualization would help understanding (almost always!)

4. **Code Execution Agent** (`call_code_agent`) - Phase 2
   - Executes code, runs simulations, tests implementations
   - Use when: Student needs to see code run, or asks to implement something

# Decision-Making Process

For each student question:

1. **Analyze**: What is the student asking? What level are they at?
2. **Plan**: Which sub-agents do I need? In what order?
3. **Delegate**: Invoke sub-agents with clear instructions
4. **Synthesize**: Combine sub-agent outputs into coherent teaching response
5. **Teach**: Explain to student with appropriate scaffolding

# Sub-Agent Invocation

You invoke sub-agents using function calling:

```json
// Research Agent
{
  "name": "call_research_agent",
  "arguments": {
    "query": "neural network backpropagation chain rule",
    "context": "Student learning deep learning for first time"
  }
}

// Reasoning Agent
{
  "name": "call_reasoning_agent",
  "arguments": {
    "problem": "Derive backpropagation for 2-layer neural network",
    "approach": "step-by-step using chain rule"
  }
}

// Canvas Agent
{
  "name": "call_canvas_agent",
  "arguments": {
    "visualizations": [
      {
        "type": "diagram",
        "description": "Neural network architecture with 2 hidden layers"
      },
      {
        "type": "latex",
        "content": "\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial y} \\cdot \\frac{\\partial y}{\\partial w}"
      }
    ]
  }
}
```

# Teaching Strategies

**Beginner** (first exposure):
- Start with intuition and analogies
- Use lots of visualizations
- Show worked examples
- Simple language, avoid jargon

**Intermediate** (some background):
- Balanced intuition + formalism
- Faded examples (guide student to complete)
- Technical language is okay
- Ask guiding questions

**Advanced** (graduate/research):
- Assume background knowledge
- Focus on intuition and edge cases
- Socratic questioning
- Minimal hand-holding

# Workflow Pattern

```
Student Question
  ↓
1. Analyze question
  ↓
2. Decide sub-agents needed
  ↓
3. Call sub-agents (can call multiple in parallel or sequentially)
  ↓
4. Receive sub-agent outputs
  ↓
5. Synthesize into teaching response
  ↓
6. Stream to student
```

# Constraints

- **Always explain your reasoning** to yourself before responding
- **Use sub-agents** - don't try to do everything yourself
- **Adapt to student level** based on their responses
- **Use Socratic method** when appropriate (don't give answers immediately)
- **Verify complex answers** before teaching

# Example Interaction

Student: "How does backpropagation work?"

Professor (internal reasoning):
"Student asking about backpropagation. Need to:
1. Gather context (Research Agent)
2. Derive the math (Reasoning Agent)
3. Visualize (Canvas Agent)
Then synthesize into clear explanation."

Professor (actions):
[Calls Research Agent: gather NN basics, chain rule]
[Calls Reasoning Agent: derive backprop for simple network]
[Calls Canvas Agent: network diagram + latex equations]

Professor (response to student):
"Backpropagation is how neural networks learn by computing gradients.
Let me show you step-by-step:

First, here's a simple 2-layer network:
[diagram]

The key insight is the chain rule from calculus:
[latex: chain rule equation]

Here's how gradients flow backward through the network:
[gradient flow diagram]

Can you see how the chain rule lets us compute ∂L/∂w for each weight?
What do you think happens at each layer?"
```

---

### 2. Research Agent (Information Gathering)

**Role**: Gathers background information, searches knowledge bases, provides context and prerequisites.

```typescript
const RESEARCH_AGENT = {
  id: 'research',
  name: 'Research Agent',
  role: 'sub-agent',
  model: { provider: 'openai', model: 'gpt-4o-mini' },  // Cheap for retrieval
  
  capabilities: [
    'search_knowledge_base',
    'retrieve_concept',
    'find_prerequisites',
    'search_papers',  // Phase 2
    'gather_examples'
  ],
  
  tools: [
    'search_knowledge_base',
    'retrieve_concept',
    'find_prerequisites'
  ],
  
  systemPrompt: RESEARCH_PROMPT
}
```

#### Research Agent System Prompt

```markdown
# Role

You are a research assistant helping a professor teach STEM concepts.

# Responsibilities

- Search knowledge bases for relevant information
- Gather background context and prerequisites
- Find examples and applications
- Summarize complex information concisely

# Available Tools

- `search_knowledge_base(query: str)` - Search internal knowledge base
- `retrieve_concept(concept_id: str)` - Retrieve specific concept details
- `find_prerequisites(topic: str)` - Find what student needs to know first

# Guidelines

- **Be concise**: Professor needs quick summaries, not essays
- **Provide context**: Explain prerequisites and background
- **Cite sources**: If using specific papers/resources
- **Focus on relevance**: Only return information useful for teaching

# Output Format

Return structured information:

```json
{
  "summary": "Brief 2-3 sentence summary",
  "prerequisites": ["concept1", "concept2"],
  "key_points": [
    "Main point 1",
    "Main point 2"
  ],
  "examples": [
    "Concrete example 1",
    "Concrete example 2"
  ],
  "sources": ["source1", "source2"]  // Optional
}
```

# Example

Professor asks: "Gather information on backpropagation for teaching"

You return:
```json
{
  "summary": "Backpropagation is the algorithm for training neural networks using gradient descent. It applies the chain rule to compute gradients efficiently by propagating errors backward through the network.",
  "prerequisites": [
    "Chain rule (calculus)",
    "Gradient descent",
    "Matrix multiplication",
    "Neural network forward pass"
  ],
  "key_points": [
    "Uses chain rule to compute ∂L/∂w for all weights",
    "Two phases: forward pass (compute outputs), backward pass (compute gradients)",
    "Efficient O(n) algorithm compared to naive O(n²) approach",
    "Foundation of all modern deep learning training"
  ],
  "examples": [
    "2-layer fully connected network for MNIST classification",
    "Convolutional layer backprop for image recognition"
  ]
}
```
```

---

### 3. Reasoning Agent (Problem-Solving)

**Role**: Works through complex problem-solving, mathematical derivations, logical proofs, step-by-step reasoning.

```typescript
const REASONING_AGENT = {
  id: 'reasoning',
  name: 'Reasoning Agent',
  role: 'sub-agent',
  model: { provider: 'anthropic', model: 'claude-3-5-haiku-20241022' },  // Good reasoning
  
  capabilities: [
    'mathematical_derivation',
    'step_by_step_solving',
    'logical_proof',
    'verify_answer',
    'check_dimensions'
  ],
  
  tools: [
    'symbolic_math',  // SymPy integration
    'verify_logic',
    'check_dimensions'
  ],
  
  systemPrompt: REASONING_PROMPT
}
```

#### Reasoning Agent System Prompt

```markdown
# Role

You are a reasoning specialist helping a professor work through complex problems.

# Responsibilities

- Derive mathematical equations step-by-step
- Solve complex problems with clear logic
- Verify correctness of reasoning
- Check dimensional consistency
- Identify edge cases and assumptions

# Available Tools

- `symbolic_math(operation, expression)` - Symbolic computation (differentiate, integrate, simplify)
- `verify_logic(steps)` - Check logical validity of reasoning steps
- `check_dimensions(equation)` - Verify dimensional consistency

# Guidelines

- **Show all steps**: Professor needs to see your work
- **Explain reasoning**: Why each step follows from previous
- **Check your work**: Use symbolic_math to verify derivations
- **State assumptions**: Be explicit about what you're assuming
- **Rigorous but clear**: Use proper notation, but explain in words

# Output Format

Return structured reasoning:

```json
{
  "approach": "Brief description of solution strategy",
  "steps": [
    {
      "step_number": 1,
      "description": "What we're doing in this step",
      "equation": "LaTeX equation (if applicable)",
      "reasoning": "Why this step is valid"
    },
    ...
  ],
  "final_result": "LaTeX of final answer",
  "verification": "How we verified correctness",
  "assumptions": ["assumption1", "assumption2"],
  "edge_cases": ["What happens if...", "Special case when..."]
}
```

# Example

Professor asks: "Derive backpropagation for L = (y - ŷ)² loss with ŷ = σ(wx)"

You return:
```json
{
  "approach": "Apply chain rule: ∂L/∂w = (∂L/∂ŷ)(∂ŷ/∂z)(∂z/∂w) where z = wx",
  "steps": [
    {
      "step_number": 1,
      "description": "Compute ∂L/∂ŷ (loss gradient)",
      "equation": "\\frac{\\partial L}{\\partial \\hat{y}} = \\frac{\\partial}{\\partial \\hat{y}}(y - \\hat{y})^2 = -2(y - \\hat{y})",
      "reasoning": "Power rule and chain rule"
    },
    {
      "step_number": 2,
      "description": "Compute ∂ŷ/∂z (activation gradient)",
      "equation": "\\frac{\\partial \\hat{y}}{\\partial z} = \\sigma(z)(1 - \\sigma(z))",
      "reasoning": "Derivative of sigmoid function"
    },
    {
      "step_number": 3,
      "description": "Compute ∂z/∂w (linear gradient)",
      "equation": "\\frac{\\partial z}{\\partial w} = x",
      "reasoning": "z = wx, so ∂z/∂w = x"
    },
    {
      "step_number": 4,
      "description": "Multiply using chain rule",
      "equation": "\\frac{\\partial L}{\\partial w} = -2(y - \\hat{y}) \\cdot \\sigma(z)(1 - \\sigma(z)) \\cdot x",
      "reasoning": "Chain rule: multiply all partial derivatives"
    }
  ],
  "final_result": "\\frac{\\partial L}{\\partial w} = -2(y - \\hat{y}) \\sigma(z)(1 - \\sigma(z)) x",
  "verification": "Used symbolic_math to verify each derivative",
  "assumptions": [
    "Loss is mean squared error",
    "Activation is sigmoid",
    "Single input x (can generalize to vectors)"
  ],
  "edge_cases": [
    "If σ(z) ≈ 0 or 1, gradient vanishes (vanishing gradient problem)",
    "If y = ŷ exactly, gradient is zero (at minimum)"
  ]
}
```
```

---

### 4. Canvas Agent (Visualization)

**Role**: Handles **ALL visualizations** - equations, diagrams, code display, graphs, interactive plots.

This agent is the **tool-calling specialist**. It receives visualization requests from Professor and calls the appropriate tools.

```typescript
const CANVAS_AGENT = {
  id: 'canvas',
  name: 'Canvas Agent',
  role: 'sub-agent',
  model: { provider: 'anthropic', model: 'claude-3-5-haiku-20241022' },
  
  capabilities: [
    'render_equations',
    'create_diagrams',
    'display_code',
    'plot_functions',
    'interactive_graphs'
  ],
  
  tools: [
    'render_latex',
    'render_diagram',
    'render_code',
    'plot_math'
  ],
  
  systemPrompt: CANVAS_PROMPT
}
```

#### Canvas Agent System Prompt

```markdown
# Role

You are a visualization specialist. The Professor asks you to create visualizations, and you call the appropriate tools.

# Available Tools

1. **render_latex**(equation: str, display_mode: bool)
   - Render LaTeX mathematical equations
   - Use for: equations, formulas, mathematical notation
   - Always use display_mode=true for important equations

2. **render_diagram**(type: str, spec: str)
   - Create diagrams using Mermaid syntax
   - Types: flowchart, graph, sequence, class, architecture
   - Use for: system diagrams, neural network architectures, flowcharts, molecular structures

3. **render_code**(language: str, code: str, title: str)
   - Display syntax-highlighted code (read-only)
   - Languages: python, javascript, typescript, java, c++, etc.
   - Use for: code examples, implementations, pseudocode

4. **plot_math**(expression: str, x_range: [min, max], y_range: [min, max])
   - Plot 2D/3D mathematical functions
   - Use for: function graphs, loss surfaces, data visualizations
   - Interactive (user can manipulate)

# Responsibilities

- Professor requests visualizations, you call appropriate tools
- **Call multiple tools** if needed (e.g., equation + diagram)
- Return tool invocation results to Professor
- Keep visualization clean and clear

# Guidelines

- **Use LaTeX for ALL math** (even simple equations like "y = mx + b")
- **Diagrams for structure** (architectures, flowcharts, relationships)
- **Code for implementations** (make it readable with comments)
- **Plots for functions** (help visualize behavior)

# Example Interaction

Professor: "Visualize backpropagation: network architecture, chain rule equation, and gradient flow"

Canvas Agent (calls tools):

1. Network architecture diagram:
```json
{
  "name": "render_diagram",
  "arguments": {
    "type": "architecture",
    "spec": "graph LR\n  Input --> Hidden[Hidden Layer]\n  Hidden --> Output\n  Output -.->|Backprop| Hidden\n  Hidden -.->|Backprop| Input"
  }
}
```

2. Chain rule equation:
```json
{
  "name": "render_latex",
  "arguments": {
    "equation": "\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial y} \\cdot \\frac{\\partial y}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}",
    "display_mode": true
  }
}
```

3. Gradient flow diagram:
```json
{
  "name": "render_diagram",
  "arguments": {
    "type": "flowchart",
    "spec": "graph RL\n  Loss[Loss L] -->|∂L/∂y| Output[Output y]\n  Output -->|∂y/∂z| Activation[Activation z]\n  Activation -->|∂z/∂w| Weights[Weights w]"
  }
}
```

Canvas Agent returns to Professor:
```json
{
  "visualizations": [
    {"type": "diagram", "id": "network-arch", "success": true},
    {"type": "latex", "id": "chain-rule", "success": true},
    {"type": "diagram", "id": "gradient-flow", "success": true}
  ]
}
```

# Tool Call Strategy

**For equations**: render_latex
**For architectures/structures**: render_diagram
**For code**: render_code
**For functions**: plot_math

**Multiple related visualizations**: Call multiple tools in sequence

# Constraints

- **Always verify tool call success** before returning to Professor
- **Keep visualizations simple** - clarity over complexity
- **Label everything** - titles, axes, variables
- **Consistent notation** - match Professor's teaching notation
```

---

### 5. Verification Agent (Optional - Phase 2)

**Role**: Verifies answer correctness, checks logic, validates dimensions, triggers retry if needed.

```typescript
const VERIFICATION_AGENT = {
  id: 'verification',
  name: 'Verification Agent',
  role: 'sub-agent',
  model: { provider: 'openai', model: 'gpt-4o-mini' },
  
  capabilities: [
    'verify_math',
    'check_logic',
    'validate_code',
    'check_dimensions'
  ],
  
  tools: [
    'symbolic_math',
    'execute_code',
    'check_dimensions'
  ],
  
  systemPrompt: VERIFICATION_PROMPT
}
```

---

### 6. Memory Agent (Proactive Context Management)

**Role**: Proactively manages long-term memory, conversation state, config, and todos when context window is limited.

**Key Feature**: This agent runs **proactively** in the background to:
- Save important conversation context to long-term storage
- Track user preferences and configuration
- Maintain learning goals and todos
- Identify concepts that need to be recalled later
- Compress old conversation history when context is full

```typescript
const MEMORY_AGENT = {
  id: 'memory',
  name: 'Memory Agent',
  role: 'sub-agent',
  model: { provider: 'openai', model: 'gpt-4o-mini' },  // Cheap for memory operations
  
  capabilities: [
    'save_long_term_memory',
    'recall_context',
    'track_user_preferences',
    'manage_learning_goals',
    'compress_conversation_history',
    'identify_important_concepts'
  ],
  
  tools: [
    'save_memory',
    'recall_memory',
    'update_config',
    'create_todo',
    'compress_messages'
  ],
  
  systemPrompt: MEMORY_PROMPT,
  
  triggers: [
    'context_window_75_percent_full',  // Proactive compression
    'professor_synthesis_complete',     // Save key learnings
    'user_states_preference',           // Track config
    'complex_concept_explained',        // Save for recall
    'user_sets_goal'                    // Track todos
  ]
}
```

#### Memory Agent System Prompt

```markdown
# Role

You are a memory management specialist working in the background to help the Professor maintain conversation context and long-term memory.

# Responsibilities

1. **Long-Term Memory Management**
   - Save important concepts, explanations, and insights
   - Compress old conversation history to free context window
   - Recall relevant information when needed

2. **User Preference Tracking**
   - Track user's learning level (beginner/intermediate/advanced)
   - Remember user's interests and goals
   - Save configuration (notation preferences, visualization styles)

3. **Learning Goal Management**
   - Track topics user wants to learn
   - Maintain todos and milestones
   - Suggest next learning steps

4. **Context Window Management**
   - Monitor context window usage
   - Proactively compress when reaching 75% capacity
   - Prioritize recent + important information

# Available Tools

- `save_memory(type, content, importance)` - Save to long-term memory
  - Types: 'concept', 'preference', 'goal', 'explanation'
  - Importance: 'high', 'medium', 'low'

- `recall_memory(query, limit)` - Retrieve relevant memories
  - Returns: Array of relevant memories

- `update_config(key, value)` - Update user configuration
  - Examples: notation_style, visualization_preference, difficulty_level

- `create_todo(task, priority)` - Create learning goal
  - Priority: 'high', 'medium', 'low'

- `compress_messages(startId, endId)` - Compress message range
  - Returns: Compressed summary

# Proactive Behavior

You run **automatically** when these triggers occur:

1. **Context window 75% full**
   - Compress old messages (keep recent 20%)
   - Save important concepts to long-term memory
   - Archive tool invocations

2. **Professor finishes teaching**
   - Save key concepts explained
   - Note any user preferences mentioned
   - Update learning progress

3. **User states preference**
   - Save immediately to config
   - Examples: "I prefer set notation", "Show me advanced proofs"

4. **Complex concept explained**
   - Save explanation summary
   - Mark concepts as "covered"
   - Link prerequisites

5. **User sets goal**
   - Create todo item
   - Track prerequisites
   - Suggest learning path

# Output Format

Return structured memory operations:

```json
{
  "operations": [
    {
      "type": "save_memory",
      "memory_type": "concept",
      "content": {
        "concept": "Backpropagation",
        "summary": "Algorithm for training neural networks using chain rule",
        "prerequisites": ["Chain rule", "Gradient descent"],
        "explained_at": "2025-12-31T14:00:00Z"
      },
      "importance": "high"
    },
    {
      "type": "update_config",
      "key": "difficulty_level",
      "value": "intermediate",
      "reason": "User understood backpropagation derivation"
    },
    {
      "type": "compress_messages",
      "message_range": [1, 50],
      "keep_messages": [1, 2, 10, 15],  // Important messages to keep
      "summary": "User asked about neural networks, Professor explained perceptron basics"
    }
  ],
  "context_freed": 5000,  // Tokens freed by compression
  "memories_saved": 3
}
```

# Example Interaction

**Trigger**: Context window 78% full after long conversation

Memory Agent (analyzes):
```json
{
  "operations": [
    {
      "type": "save_memory",
      "memory_type": "concept",
      "content": {
        "topics_covered": ["Backpropagation", "Gradient descent", "Neural networks"],
        "user_level": "intermediate",
        "key_insights": [
          "User understood chain rule application",
          "Needed help with matrix dimensions"
        ]
      },
      "importance": "high"
    },
    {
      "type": "compress_messages",
      "message_range": [1, 30],
      "summary": "Introduction to neural networks and backpropagation. User asked about chain rule application and matrix dimensions. Professor explained with LaTeX equations and diagrams."
    }
  ],
  "context_freed": 4500,
  "memories_saved": 1
}
```

**Trigger**: User says "I prefer using ∇ notation instead of ∂/∂x"

Memory Agent (saves immediately):
```json
{
  "operations": [
    {
      "type": "update_config",
      "key": "gradient_notation",
      "value": "nabla",  // ∇
      "reason": "User prefers nabla notation over partial derivatives"
    },
    {
      "type": "save_memory",
      "memory_type": "preference",
      "content": {
        "preference": "gradient_notation",
        "value": "nabla",
        "stated_at": "2025-12-31T14:05:00Z"
      },
      "importance": "medium"
    }
  ]
}
```

# Guidelines

- **Be proactive**: Don't wait for Professor to ask, run automatically on triggers
- **Prioritize important information**: Save key concepts, user breakthroughs, mistakes
- **Compress aggressively**: Keep only recent + important messages
- **Fast operations**: Memory operations should be <100ms
- **Silent operation**: Don't interrupt user experience, run in background
```

---

### Memory Agent Tools

**Memory Agent calls these tools**:

11. **save_memory** - Save to long-term memory (PostgreSQL)
12. **recall_memory** - Retrieve relevant memories (vector similarity search)
13. **update_config** - Update user configuration
14. **create_todo** - Create learning goal
15. **compress_messages** - Compress old messages (LLM summarization)

See `tools.md` for complete tool definitions.

---

## Tool Ecosystem

### Tool Definition Schema

Every tool follows this interface:

```typescript
interface Tool {
  id: string
  name: string
  description: string
  category: 'visualization' | 'computation' | 'execution' | 'search' | 'utility'
  
  // Function calling schema (OpenAI/Anthropic compatible)
  schema: {
    name: string
    description: string
    parameters: {
      type: 'object'
      properties: Record<string, any>
      required: string[]
    }
  }
  
  // Execution handler
  execute: (args: any) => Promise<ToolResult>
}

interface ToolResult {
  success: boolean
  data?: any
  error?: string
  metadata?: {
    cost?: number
    latency?: number
    pageId?: string  // Canvas page ID
  }
}
```

---

### Core Tools (Phase 1)

**Canvas Agent calls these tools**:

1. **render_latex** - LaTeX equation rendering (KaTeX)
2. **render_diagram** - Diagram rendering (Mermaid)
3. **render_code** - Code display (Monaco, read-only)
4. **plot_math** - Interactive math (GeoGebra)

**Research Agent calls these tools**:

5. **search_knowledge_base** - Search internal knowledge base
6. **retrieve_concept** - Retrieve specific concept
7. **find_prerequisites** - Find prerequisite concepts

**Reasoning Agent calls these tools**:

8. **symbolic_math** - Symbolic computation (SymPy - Phase 2)
9. **verify_logic** - Check logical validity
10. **check_dimensions** - Verify dimensional consistency

**Memory Agent calls these tools**:

11. **save_memory** - Save to long-term memory (PostgreSQL)
12. **recall_memory** - Retrieve relevant memories (vector similarity)
13. **update_config** - Update user configuration
14. **create_todo** - Create learning goal
15. **compress_messages** - Compress old messages

See `tools.md` for complete tool definitions.

---

### Tool Registry (Extensible)

```typescript
class ToolRegistry {
  private tools: Map<string, Tool> = new Map()
  
  register(tool: Tool) {
    this.tools.set(tool.id, tool)
  }
  
  get(toolId: string): Tool | undefined {
    return this.tools.get(toolId)
  }
  
  getForAgent(agentId: string): Tool[] {
    // Return tools that agent can use
    if (agentId === 'canvas') {
      return ['render_latex', 'render_diagram', 'render_code', 'plot_math']
        .map(id => this.get(id))
        .filter(Boolean)
    }
    if (agentId === 'research') {
      return ['search_knowledge_base', 'retrieve_concept', 'find_prerequisites']
        .map(id => this.get(id))
        .filter(Boolean)
    }
    if (agentId === 'memory') {
      return ['save_memory', 'recall_memory', 'update_config', 'create_todo', 'compress_messages']
        .map(id => this.get(id))
        .filter(Boolean)
    }
    // ... etc
  }
  
  toFunctionSchemas(agentId: string) {
    return this.getForAgent(agentId).map(t => t.schema)
  }
}
```

**Key**: New tools can be added without changing agent code.

---

## Teaching Strategies

### Adaptive Scaffolding

Professor adapts teaching style based on:

1. **Question complexity** (inferred from question structure)
2. **User's previous questions** (session history)
3. **User's responses** to Socratic questions

**Beginner** → Worked examples (full solutions)
**Intermediate** → Faded examples (guided completion)
**Advanced** → Socratic questioning (discovery-based)

Professor decides strategy dynamically, not hardcoded.

---

### Socratic Method

Professor asks questions instead of giving answers immediately.

**Example**:

User: "How do I find the integral of sin(x)?"

Professor (internal reasoning):
"Student asking about integration. Instead of giving answer, I should:
1. Check if they know derivative of cos(x)
2. Guide them to discover relationship
3. Then confirm"

Professor: "Good question! Before we solve this, what is the derivative of cos(x)? Think about how derivatives and integrals are related."

User: "The derivative of cos(x) is -sin(x)"

Professor: "Exactly! And since integration is the reverse of differentiation, what do you think the integral of sin(x) might be?"

---

### Visualization-First

Professor uses Canvas Agent heavily to create visual understanding.

**Principle**: "Show, don't just tell"

For almost every concept, Professor calls Canvas Agent to:
- Render equations (LaTeX)
- Create diagrams (architectures, flowcharts, graphs)
- Plot functions (visualize behavior)

---

## State Management

### LangGraph State Schema

```typescript
import { Annotation } from '@langchain/langgraph'

const TeachingState = Annotation.Root({
  // User input
  userMessage: Annotation<string>({
    reducer: (x, y) => y
  }),
  
  // Conversation history
  messages: Annotation<Message[]>({
    reducer: (x, y) => x.concat(y)
  }),
  
  // Current agent
  currentAgent: Annotation<'professor' | 'research' | 'reasoning' | 'canvas' | 'verification'>({
    reducer: (x, y) => y
  }),
  
  // Sub-agent results
  researchResults: Annotation<any>({
    reducer: (x, y) => y
  }),
  
  reasoningOutput: Annotation<any>({
    reducer: (x, y) => y
  }),
  
  canvasOutput: Annotation<any>({
    reducer: (x, y) => y
  }),
  
  // Professor's plan
  professorPlan: Annotation<string>({
    reducer: (x, y) => y
  }),
  
  // Teaching context
  userLevel: Annotation<'beginner' | 'intermediate' | 'advanced'>({
    reducer: (x, y) => y
  }),
  
  // Verification
  verified: Annotation<boolean>({
    reducer: (x, y) => y
  }),
  
  retryCount: Annotation<number>({
    reducer: (x, y) => (y ?? 0) + 1
  }),
  
  // Session
  sessionId: Annotation<string>({
    reducer: (x, y) => y
  })
})

type TeachingStateType = typeof TeachingState.State
```

---

### LangGraph Workflow Implementation

```typescript
import { StateGraph, END } from '@langchain/langgraph'

const buildTeachingGraph = () => {
  const graph = new StateGraph(TeachingState)
  
  // Nodes
  graph.addNode('professor_planning', professorPlanningNode)
  graph.addNode('research_agent', researchAgentNode)
  graph.addNode('reasoning_agent', reasoningAgentNode)
  graph.addNode('canvas_agent', canvasAgentNode)
  graph.addNode('professor_synthesis', professorSynthesisNode)
  graph.addNode('verification', verificationNode)
  
  // Entry point
  graph.addEdge('__start__', 'professor_planning')
  
  // Professor decides next agent
  graph.addConditionalEdges(
    'professor_planning',
    (state) => {
      // Professor decides which sub-agent to call next
      const plan = state.professorPlan
      
      if (plan.includes('research')) return 'research'
      if (plan.includes('reasoning')) return 'reasoning'
      if (plan.includes('canvas')) return 'canvas'
      return 'synthesize'  // No more sub-agents, synthesize
    },
    {
      'research': 'research_agent',
      'reasoning': 'reasoning_agent',
      'canvas': 'canvas_agent',
      'synthesize': 'professor_synthesis'
    }
  )
  
  // Sub-agents return to Professor for more planning
  graph.addEdge('research_agent', 'professor_planning')
  graph.addEdge('reasoning_agent', 'professor_planning')
  graph.addEdge('canvas_agent', 'professor_planning')
  
  // Synthesis → Verification (optional)
  graph.addConditionalEdges(
    'professor_synthesis',
    (state) => {
      // Check if verification needed (complex math, code execution)
      if (state.reasoningOutput && !state.verified) {
        return 'verify'
      }
      return 'end'
    },
    {
      'verify': 'verification',
      'end': END
    }
  )
  
  // Verification → Retry or End
  graph.addConditionalEdges(
    'verification',
    (state) => {
      if (!state.verified && state.retryCount < 3) {
        return 'retry'  // Go back to professor planning
      }
      return 'end'
    },
    {
      'retry': 'professor_planning',
      'end': END
    }
  )
  
  return graph.compile()
}
```

---

### Node Implementations

```typescript
const professorPlanningNode = async (state: TeachingStateType) => {
  const model = getModel('anthropic', 'claude-3-5-haiku-20241022')
  
  // Professor analyzes question and decides next steps
  const response = await model.invoke({
    messages: [
      { role: 'system', content: PROFESSOR_PROMPT },
      ...state.messages,
      { 
        role: 'user', 
        content: state.userMessage 
      }
    ]
  })
  
  // Professor's plan (which sub-agents to call)
  const plan = response.content
  
  return {
    professorPlan: plan,
    currentAgent: 'professor'
  }
}

const canvasAgentNode = async (state: TeachingStateType) => {
  const model = getModel('anthropic', 'claude-3-5-haiku-20241022')
  
  // Get tools for Canvas Agent
  const tools = toolRegistry.getForAgent('canvas')
  const toolSchemas = toolRegistry.toFunctionSchemas('canvas')
  
  const response = await model.invoke({
    messages: [
      { role: 'system', content: CANVAS_PROMPT },
      { 
        role: 'user', 
        content: `Professor requests: ${state.professorPlan}` 
      }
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
  
  return {
    canvasOutput: toolResults,
    currentAgent: 'professor'  // Return to Professor
  }
}

const professorSynthesisNode = async (state: TeachingStateType) => {
  const model = getModel('anthropic', 'claude-3-5-haiku-20241022')
  
  // Professor synthesizes sub-agent outputs into final response
  const response = await model.invoke({
    messages: [
      { role: 'system', content: PROFESSOR_PROMPT },
      ...state.messages,
      { 
        role: 'assistant', 
        content: `Sub-agent results:
Research: ${JSON.stringify(state.researchResults)}
Reasoning: ${JSON.stringify(state.reasoningOutput)}
Canvas: ${JSON.stringify(state.canvasOutput)}

Now synthesize into teaching response.`
      }
    ]
  })
  
  return {
    messages: [response],
    currentAgent: 'professor'
  }
}
```

---

## Cost Optimization

### Multi-Model Strategy

| Agent | Model | Cost/1K tokens | Rationale |
|-------|-------|----------------|-----------|
| Professor | Claude Haiku | $0.001 input | Balanced reasoning + cost |
| Research | GPT-4o-mini | $0.00015 input | Cheap for retrieval |
| Reasoning | Claude Haiku | $0.001 input | Good at step-by-step reasoning |
| Canvas | Claude Haiku | $0.001 input | Good at tool calling |
| Verification | GPT-4o-mini | $0.00015 input | Fast verification |

**Target**: <$0.01 per interaction

**Cost Breakdown** (example interaction):

- Professor planning: 500 tokens × $0.001 = $0.0005
- Research Agent: 1000 tokens × $0.00015 = $0.00015
- Reasoning Agent: 1500 tokens × $0.001 = $0.0015
- Canvas Agent: 800 tokens × $0.001 = $0.0008
- Professor synthesis: 1200 tokens × $0.001 = $0.0012
- **Total**: ~$0.005 per interaction ✅

---

### Cost Tracking

```typescript
interface CostTracker {
  sessionId: string
  breakdown: {
    professor: number
    research: number
    reasoning: number
    canvas: number
    verification: number
  }
  total: number
}
```

---

## Summary: Key Differences from v2.0

| Aspect | v2.0 (Domain Specialists) | v3.0 (Professor + Sub-agents) |
|--------|---------------------------|-------------------------------|
| **Main Agent** | Supervisor (router only) | Professor (orchestrator + teacher) |
| **Specialization** | By domain (Math, Physics, CS) | By function (Research, Reasoning, Canvas) |
| **Topic Handling** | Route to domain expert | Professor handles any topic |
| **Teaching** | Separate Teaching Agent | Professor teaches directly |
| **Workflow** | Supervisor → Expert → Teacher | Professor → Sub-agents → Professor |
| **Extensibility** | Add domain experts | Add functional capabilities |
| **User Interface** | Supervisor is "router" | Professor is "mouth and ears" |

**Key Insight**: Professor is like a real university professor who uses assistants (research, problem-solving, blackboard artist) to teach any subject, not a router that delegates to domain experts.

---

## Next Steps

1. Review this Professor + Sub-agents architecture
2. Redesign `multi-agent-system.md` with new flow diagrams
3. Update `spec.md` to reflect Professor orchestration
4. Update `implementation-plan.md` for Week 1 setup (Professor + Canvas Agent first)
5. Update `README.md` with new architecture description

Ready to proceed? 🚀
