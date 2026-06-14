# SmartHire AI - LangGraph Candidate Screening Pipeline

An intelligent, full-stack recruitment screening pipeline. The application leverages **LangGraph**, **LangChain**, and local **Ollama** (`llama3.2`) models to analyze candidate experience and skill suitability, and routes them through a deterministic decision-making workflow. Recruiters can interact with this pipeline via a modern, glassmorphic **React 19 Dashboard** that visualizes the graph execution path in real time.

---

## 🚀 Key Features

*   **LangGraph Decision Workflow**: A stateful decision graph that orchestrates LLM analysis and dynamically routes applications.
*   **Local LLM Integration**: Uses `llama3.2` hosted locally via Ollama to ensure complete candidate data privacy, zero API costs, and low latency.
*   **FastAPI Backend Service**: A high-performance Python API that exposes the screening graph with validation via Pydantic and CORS compatibility.
*   **Premium React 19 Dashboard**:
    *   **Live Workflow Visualizer**: Interactive flowchart that highlights nodes and decision paths in real time as the backend processes evaluations.
    *   **Interactive Progress Stepper**: Shows which agent node is running (experience analysis, technical matching, final action).
    *   **Quick Presets**: Single-click testing cards pre-filled with candidate profiles.
    *   **Session History Log**: Remembers past candidate evaluations to allow side-by-side comparison.
*   **Built-in Verification**: CLI test cases and a programmatic Python test suite (`unittest`) to verify agent logic.

---

## 📂 Codebase Directory Structure

```
SmartHire-LangGraph/
├── README.md                # Main project description & interview prep guide
├── .gitignore               # Excludes caches, virtual environments, and local variables
├── backend/                 # Python backend service
│   ├── app/
│   │   ├── graph.py         # Compiles nodes and edges into a StateGraph
│   │   ├── node.py          # Node actions calling local Ollama (Llama 3.2)
│   │   ├── prompt.py        # System and human prompt templates
│   │   ├── routes.py        # Router conditions for conditional branches
│   │   └── state.py         # Shared workflow State definition (TypedDict)
│   ├── main.py              # FastAPI server entry point (port 8000)
│   ├── requirements.txt     # Python backend dependencies
│   └── tests/
│       ├── sample_data.py   # Empty test resource file
│       └── test_pipeline.py # Unit/Integration tests for pipeline assertion
└── frontend/                # React Vite frontend project
    ├── src/
    │   ├── App.tsx          # Main dashboard logic & API client
    │   ├── App.css          # Glassmorphic component styles & animations
    │   ├── index.css        # Theme variables & global scrollbars
    │   └── main.tsx         # React entry point
    ├── index.html           # HTML container
    ├── package.json         # NPM packages and build tools
    └── vite.config.ts       # Vite config
```

---

## 🧠 Interview Revision Guide (Core Concepts)

Prepare for questions about the project architecture, design choices, and technical terms:

### 1. What is LangGraph, and why use it over a simple LangChain pipeline?
*   **LangGraph** is an extension of LangChain designed for creating stateful, multi-actor applications with loops and branches (cycles).
*   **Why use it?** A standard LangChain chain executes in a rigid, linear sequence. In contrast, LangGraph lets us model workflows as **state machines** (using graphs). It excels at agentic workflows where:
    *   Decisions must be made dynamically (e.g., routing based on criteria).
    *   Cycles or loops are required (e.g., if an LLM generates code, compiles it, finds an error, and loops back to correct it).
    *   State must be shared and mutated incrementally across multiple separate steps.

### 2. How does State Management work in LangGraph?
*   The graph operates on a shared **State** object (defined in `app/state.py` as a Python `TypedDict`).
*   When a node executes, it accepts the current state as an input argument and returns a dictionary of updates.
*   LangGraph automatically merges these updates back into the central state. Nodes don't need to know about each other; they only read from and write to the shared state.

### 3. Explain Nodes, Edges, and Conditional Edges in this project.
*   **Nodes**: Python functions (or runnables) representing the work units.
    *   `categorize_experience`: Calls Ollama to categorize candidate years of experience into `Entry-level`, `Mid-level`, or `Senior-level`.
    *   `assess_skillset`: Prompts Ollama to search for `Python` and return `Match` or `No Match`.
    *   `schedule_hr_interview`, `escalate_to_recruiter`, and `reject_application`: Action nodes that determine the final message response.
*   **Edges**: Define the static transition flow.
    *   `START` ➔ `categorize_experience`
    *   `categorize_experience` ➔ `assess_skillset`
*   **Conditional Edges**: Dynamic routing decisions based on a router function.
    *   `route_application` evaluates the state variables `skill_match` and `experience_level` to route the candidate to either `schedule_hr_interview`, `escalate_to_recruiter`, or `reject_application`.

### 4. What are the advantages of running a Local LLM (Ollama / Llama 3.2)?
*   **Data Privacy & Compliance**: Candidate resumes and profiles contain PII (Personally Identifiable Information). Local execution ensures this data never leaves the server, complying with strict privacy standards (GDPR, HIPAA).
*   **Cost Efficiency**: Calls to local models are completely free, eliminating recurring token charges from API providers.
*   **Latency & Reliability**: Removes internet network round-trip times and protects the app against external API downtime or rate-limiting.
*   **Determinism**: By setting `temperature=0` in `ChatOllama`, the model acts deterministically, making evaluations predictable and consistent.

### 5. What role does FastAPI play here?
*   **FastAPI** is a modern, high-performance web framework for building APIs in Python.
*   In this project, it exposes our LangGraph pipeline as an HTTP POST endpoint (`/api/screen`).
*   It uses **Pydantic** to enforce validation rules for request payloads and automatically handles **CORS (Cross-Origin Resource Sharing)** middleware so the React frontend running on port 5173 can securely communicate with the backend on port 8000.

### 6. How does the React UI reflect the LangGraph pipeline?
*   The dashboard runs a step-by-step progress visualizer when a scan is triggered.
*   Once the API returns the result, the React application maps the outcome state (`response`) to a specific CSS class (`shortlist`, `escalate`, or `reject`).
*   This class dynamically lights up the corresponding nodes and branches in a custom HTML/CSS flowchart, giving users a direct visual representation of the path the candidate took through the graph.

---

## 🛠️ Verification & Test Cases

You can verify the correctness of the LangGraph pipeline using three built-in test methods:

### Method 1: Programmatic Test Suite (`unittest`)
We have created a Python test suite that invokes the compiled graph directly, checks state outputs, and asserts correct routing outcomes.

To run the test suite:
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Run the tests:
   ```bash
   ../.venv/bin/python -m unittest tests/test_pipeline.py
   ```
3. **Expected Output**:
   ```
   [TEST] Running: Entry Experience, No Skill Match...
   Categorizing the experience level of candidate : 
   Experience Level : Entry-level
   Assessing the skillset of candidate : 
   Skill Match : No Match
   Sending rejecting email
    -> SUCCESS: Correctly rejected.
   .
   [TEST] Running: Mid Experience, Skill Match (Python)...
   Categorizing the experience level of candidate : 
   Experience Level : Mid-level
   Assessing the skillset of candidate : 
   Skill Match : Match
   Scheduling the interview : 
    -> SUCCESS: Correctly shortlisted for interview.
   .
   [TEST] Running: Senior Experience, No Skill Match...
   Categorizing the experience level of candidate : 
   Experience Level : Senior-level
   Assessing the skillset of candidate : 
   Skill Match : No Match
   Escalating to recruiter
    -> SUCCESS: Correctly escalated to recruiter.
   .
   ----------------------------------------------------------------------
   Ran 3 tests in 15.654s

   OK
   ```

### Method 2: CLI Test Script
Run the backend file with the `--test` argument to print results directly in the terminal:
```bash
cd backend
../.venv/bin/python main.py --test
```

### Method 3: HTTP API Client (cURL)
You can directly query the backend API using curl:
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"application": "I have experience in software engineering with expertise in Python"}' \
  http://localhost:8000/api/screen
```
**Expected Response**:
```json
{
  "experience_level": "Mid-level",
  "skill_match": "Match",
  "response": "Candidate has been shortlisted for an HR interview."
}
```

---

## ⚙️ Installation and Setup

### Prerequisites
*   Python 3.10+
*   Node.js (v18+) & npm
*   Ollama installed and running (`ollama run llama3.2`)

### Step 1: Install Python Backend Dependencies
```bash
cd backend
../.venv/bin/python -m pip install -r requirements.txt
```

### Step 2: Install Node.js Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 3: Run the Services
1.  **Backend API**:
    ```bash
    cd backend
    ../.venv/bin/python main.py
    ```
    (Runs on `http://localhost:8000`)
2.  **Frontend Dashboard**:
    ```bash
    cd frontend
    npm run dev
    ```
    (Runs on `http://localhost:5173`)
