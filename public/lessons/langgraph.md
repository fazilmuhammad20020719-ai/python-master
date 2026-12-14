## Why draw an agent as a graph?

The agent loop from Lesson 30 is great when the model decides everything. But real business processes have a **fixed shape** with some decisions in between:

```text
              ┌──────────┐
 email ──────►│ classify │
              └────┬─────┘
       refund ┌────┴────┐ question
              ▼         ▼
       ┌──────────┐ ┌──────────┐
       │  refund  │ │  answer  │◄────┐
       │  to human│ │  draft   │     │ rewrite (max 3 times)
       └────┬─────┘ └────┬─────┘     │
            │            ▼           │
            │       ┌──────────┐ bad │
            │       │  check   ├─────┘
            │       └────┬─────┘
            ▼            ▼ good
           END          END
```

**LangGraph** (from the LangChain team) lets you build exactly this: a **graph** of steps. It's the most popular way to build reliable agents in companies because you get:

| Feature | Why it matters |
|---|---|
| **Branches** | different paths for different cases (refund vs question) |
| **Loops** | retry or improve until a check passes, with a limit |
| **Shared state** | every step reads and updates one state object |
| **Persistence** | a conversation or job can pause and continue later, even after a restart |
| **Human-in-the-loop** | stop before risky steps and wait for a person to approve |
| **Streaming and tracing** | see each step as it runs |

## The four building blocks

| Block | What it is | In code |
|---|---|---|
| **State** | a dict shared by all steps | a `TypedDict` class |
| **Node** | a step: a function that takes the state and returns the **changes** | `def classify(state): return {"category": "refund"}` |
| **Edge** | "after node A, go to node B" | `add_edge("a", "b")` |
| **Conditional edge** | a function that looks at the state and picks the next node | `add_conditional_edges("a", router)` |

Plus two special nodes: `START` (where it begins) and `END` (where it stops).

## Build a mini LangGraph (runs here)

The best way to understand a framework is to build a tiny one. This engine has the same ideas as LangGraph: nodes, edges, conditional edges, state updates and a step limit.

```python
#! name: minigraph
START, END = "__start__", "__end__"

class MiniGraph:
    def __init__(self):
        self.nodes, self.edges, self.routers = {}, {}, {}

    def add_node(self, name, func):
        self.nodes[name] = func

    def add_edge(self, a, b):
        self.edges[a] = b

    def add_conditional_edges(self, a, router):
        self.routers[a] = router

    def invoke(self, state, max_steps=25):
        state = dict(state)
        current = self.edges[START]
        for step in range(max_steps):
            if current == END:
                return state
            changes = self.nodes[current](state) or {}
            state.update(changes)                       # nodes return only what changed
            print(f"step {step + 1}: {current:<9} → {changes}")
            current = self.routers[current](state) if current in self.routers else self.edges[current]
        raise RuntimeError("Step limit reached: the graph may be looping forever")

print("MiniGraph is ready")
```

Now the support workflow from the diagram, with fake model calls:

```python
#! uses: minigraph
def classify(state):
    text = state["email"].lower()
    return {"category": "refund" if "refund" in text or "money back" in text else "question"}

def refund(state):
    return {"reply": "A team member will review your refund within 24 hours.", "needs_human": True}

def draft(state):
    attempt = state.get("attempts", 0) + 1
    # Pretend the first draft is too long and the second one is fine:
    reply = "Thanks for writing! " * (4 if attempt == 1 else 1) + "Delivery takes 2-4 days."
    return {"reply": reply, "attempts": attempt}

def check(state):
    return {"ok": len(state["reply"]) <= 60}

def route_category(state):
    return "refund" if state["category"] == "refund" else "draft"

def route_check(state):
    if state["ok"] or state["attempts"] >= 3:
        return END
    return "draft"                                      # loop back and try again

g = MiniGraph()
g.add_node("classify", classify)
g.add_node("refund", refund)
g.add_node("draft", draft)
g.add_node("check", check)
g.add_edge(START, "classify")
g.add_conditional_edges("classify", route_category)
g.add_edge("refund", END)
g.add_edge("draft", "check")
g.add_conditional_edges("check", route_check)

print("--- question email ---")
final = g.invoke({"email": "How long does delivery take?"})
print("REPLY:", final["reply"])
print("\n--- refund email ---")
final = g.invoke({"email": "I want my money back"})
print("REPLY:", final["reply"], "| human needed:", final["needs_human"])
```

Notice the loop: the first draft failed the check, so the graph went back to `draft`. The `attempts` counter and `max_steps` stop it from looping forever.

## The same workflow in real LangGraph

```text
pip install langgraph langchain-anthropic python-dotenv
```

```py-local
from typing import Literal, TypedDict
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_anthropic import ChatAnthropic
from langgraph.graph import StateGraph, START, END

load_dotenv()
model = ChatAnthropic(model="claude-opus-5-5", max_tokens=1000)

class TicketState(TypedDict, total=False):
    email: str
    category: str
    reply: str
    ok: bool
    attempts: int
    feedback: str

class Category(BaseModel):
    category: Literal["refund", "question"]

class Review(BaseModel):
    ok: bool
    feedback: str

def classify(state: TicketState):
    result = model.with_structured_output(Category).invoke(
        f"Is this email asking for a refund, or a question? Email:\n{state['email']}")
    return {"category": result.category}

def refund(state: TicketState):
    return {"reply": "A team member will review your refund within 24 hours."}

def draft(state: TicketState):
    note = f"\nFix this problem from the reviewer: {state['feedback']}" if state.get("feedback") else ""
    msg = model.invoke(f"Write a friendly reply (max 60 words) to this customer email:\n{state['email']}{note}")
    return {"reply": msg.text, "attempts": state.get("attempts", 0) + 1}

def check(state: TicketState):
    review = model.with_structured_output(Review).invoke(
        f"Review this support reply. It must be polite, under 60 words and make no promises about refunds.\n{state['reply']}")
    return {"ok": review.ok, "feedback": review.feedback}

def route_category(state: TicketState) -> Literal["refund", "draft"]:
    return "refund" if state["category"] == "refund" else "draft"

def route_check(state: TicketState):
    return END if state["ok"] or state["attempts"] >= 3 else "draft"

builder = StateGraph(TicketState)
builder.add_node("classify", classify)
builder.add_node("refund", refund)
builder.add_node("draft", draft)
builder.add_node("check", check)
builder.add_edge(START, "classify")
builder.add_conditional_edges("classify", route_category)
builder.add_edge("refund", END)
builder.add_edge("draft", "check")
builder.add_conditional_edges("check", route_check)
graph = builder.compile()

final = graph.invoke({"email": "Hi, how long does delivery to Kandy take?"})
print(final["reply"])

# Watch it step by step:
for update in graph.stream({"email": "I want a refund for order 4471"}, stream_mode="updates"):
    print(update)
```

Compare it with the mini version: the shape of the code is the same. You now know what LangGraph does under the hood.

> **Tip:** `print(graph.get_graph().draw_mermaid())` prints your graph as a Mermaid diagram, which you can paste into any Mermaid viewer to check the wiring.

## State updates and reducers

By default, a node's returned value **replaces** that key in the state. Sometimes you want to **add** instead, for example a list of messages or log lines. LangGraph uses a **reducer** for that:

```text
from typing import Annotated
import operator

class State(TypedDict):
    log: Annotated[list[str], operator.add]     # new items are appended, not replaced
    messages: Annotated[list, add_messages]     # LangGraph's helper for chat messages
```

What a reducer does, in plain Python:

```python
import operator

REDUCERS = {"log": operator.add}          # keys that accumulate

def apply_update(state, update):
    new = dict(state)
    for key, value in update.items():
        if key in REDUCERS and key in new:
            new[key] = REDUCERS[key](new[key], value)
        else:
            new[key] = value
    return new

state = {"log": ["started"], "status": "new"}
state = apply_update(state, {"log": ["classified"], "status": "open"})
state = apply_update(state, {"log": ["replied"], "status": "done"})
print(state)
```

## An agent loop as a graph

The tool-calling agent from Lesson 30 is just a two-node graph with a loop:

```text
START → agent ──(tool calls?)──► tools ──┐
          ▲                               │
          └───────────────────────────────┘
          └──(no tool calls)──► END
```

```py-local
from langchain_core.tools import tool
from langgraph.graph import StateGraph, MessagesState, START
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.checkpoint.memory import InMemorySaver

@tool
def get_order_status(order_id: str) -> str:
    """Look up the shipping status of an order by its order number."""
    return {"4471": "shipped, arriving Friday"}.get(order_id, "no such order")

tools = [get_order_status]
model_with_tools = model.bind_tools(tools)

def agent(state: MessagesState):
    return {"messages": [model_with_tools.invoke(state["messages"])]}

builder = StateGraph(MessagesState)
builder.add_node("agent", agent)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", tools_condition)   # → "tools" if it asked for a tool, else END
builder.add_edge("tools", "agent")

# A checkpointer saves the state after every step, per conversation thread
graph = builder.compile(checkpointer=InMemorySaver())
config = {"configurable": {"thread_id": "customer-5521"}, "recursion_limit": 20}

r = graph.invoke({"messages": [{"role": "user", "content": "Hi, I'm Fazil. Where is order 4471?"}]}, config)
print(r["messages"][-1].text)
r = graph.invoke({"messages": [{"role": "user", "content": "What's my name?"}]}, config)   # remembers: same thread_id
print(r["messages"][-1].text)
```

**Persistence** is the big win: with a database checkpointer (SQLite or Postgres instead of `InMemorySaver`), a conversation survives restarts, and you can inspect every past step for debugging.

## Human-in-the-loop: pause for approval

For risky actions (sending emails, refunds, deleting data) the graph can **pause** and wait for a person:

```py-local
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command
from langgraph.checkpoint.memory import InMemorySaver

class EmailState(TypedDict, total=False):
    reply: str
    approved: bool

def write(state: EmailState):
    return {"reply": "Dear customer, your refund of 4,500 LKR has been approved."}

def approval(state: EmailState):
    answer = interrupt({"question": "Send this email?", "reply": state["reply"]})   # pauses here
    return {"approved": answer == "yes"}

def send(state: EmailState):
    print("SENDING:", state["reply"]) if state["approved"] else print("Cancelled by reviewer")
    return {}

b = StateGraph(EmailState)
b.add_node("write", write); b.add_node("approval", approval); b.add_node("send", send)
b.add_edge(START, "write"); b.add_edge("write", "approval"); b.add_edge("approval", "send"); b.add_edge("send", END)
g = b.compile(checkpointer=InMemorySaver())     # interrupts need a checkpointer

cfg = {"configurable": {"thread_id": "refund-881"}}
result = g.invoke({}, cfg)
print("Paused:", result["__interrupt__"])       # show this to a human (web page, Telegram, email)

g.invoke(Command(resume="yes"), cfg)            # later, when the human answers
```

The pause can last minutes or days: the state is saved by the checkpointer.

## Design tips

| Tip | Why |
|---|---|
| Put **deterministic logic in code**, not in the model | routing by a field you already know is free and never wrong |
| Use structured output for every decision the model makes | routers need exact values like `"refund"`, not a paragraph |
| Always limit loops (attempt counters + `recursion_limit`) | a reviewer that's never satisfied would loop forever |
| Keep nodes small: one job each | easier to test each node alone |
| Test nodes as plain functions | a node is just `state in → changes out` |
| Add approval before irreversible actions | the agent suggests, a human confirms |

```exercise
id: langgraph-1
title: Write a router
Write `route(state)` for a ticket graph. Return `"urgent"` if `state["priority"]` is 3 or more; otherwise `"billing"` if `state["category"] == "billing"`; otherwise `"general"`. If the state has `"spam": True`, return `"END"` before anything else.
---starter
def route(state):
    pass

print(route({"priority": 1, "category": "billing"}))
---hint
Check spam first with `state.get("spam")`, then priority, then category.
---solution
def route(state):
    if state.get("spam"):
        return "END"
    if state.get("priority", 0) >= 3:
        return "urgent"
    if state.get("category") == "billing":
        return "billing"
    return "general"

print(route({"priority": 1, "category": "billing"}))
---tests
assert route({"priority": 1, "category": "billing"}) == "billing", "billing with low priority"
assert route({"priority": 3, "category": "billing"}) == "urgent", "priority 3 is urgent"
assert route({"priority": 2, "category": "delivery"}) == "general", "anything else is general"
assert route({"priority": 5, "category": "billing", "spam": True}) == "END", "spam ends the graph first"
```

```exercise
id: langgraph-2
title: Apply state updates with reducers
Write `apply_update(state, update, append_keys)`. Return a **new** dict (don't change `state`). For each key in `update`: if the key is in `append_keys`, add the new list to the end of the existing list (start from an empty list if the key is missing); otherwise replace the value.
---starter
def apply_update(state, update, append_keys):
    pass

s = {"log": ["start"], "status": "new"}
print(apply_update(s, {"log": ["classified"], "status": "open"}, {"log"}))
---hint
`new = dict(state)`; in the loop: `new[k] = new.get(k, []) + v` for append keys, else `new[k] = v`.
---solution
def apply_update(state, update, append_keys):
    new = dict(state)
    for k, v in update.items():
        if k in append_keys:
            new[k] = new.get(k, []) + v
        else:
            new[k] = v
    return new

s = {"log": ["start"], "status": "new"}
print(apply_update(s, {"log": ["classified"], "status": "open"}, {"log"}))
---tests
_s = {"log": ["start"], "status": "new"}
_n = apply_update(_s, {"log": ["classified"], "status": "open"}, {"log"})
assert _n == {"log": ["start", "classified"], "status": "open"}, "log is appended, status replaced"
assert _s == {"log": ["start"], "status": "new"}, "the original state is not changed"
assert apply_update({}, {"msgs": ["hi"]}, {"msgs"}) == {"msgs": ["hi"]}, "a missing append key starts from []"
assert apply_update({"log": ["a"]}, {"log": ["b"]}, set()) == {"log": ["b"]}, "without a reducer the value is replaced"
```

```exercise
id: langgraph-3
title: Run a graph with a loop limit
Write `run(nodes, edges, state, max_steps)`. `nodes` maps names to functions that return a dict of changes. `edges` maps each node name to a function that takes the state and returns the next node name, or `"END"`. Start at `edges["START"](state)`. Run nodes, applying their changes to `state`, until the next name is `"END"`: then return the state. If you run more than `max_steps` nodes, raise `RuntimeError`.
---starter
def run(nodes, edges, state, max_steps=10):
    pass

nodes = {"inc": lambda s: {"n": s["n"] + 1}}
edges = {"START": lambda s: "inc", "inc": lambda s: "END" if s["n"] >= 3 else "inc"}
print(run(nodes, edges, {"n": 0}))
---hint
`current = edges["START"](state)`, then `for _ in range(max_steps):` — if `current == "END"` return; otherwise update the state and pick the next node. After the loop, check `"END"` once more, then raise.
---solution
def run(nodes, edges, state, max_steps=10):
    state = dict(state)
    current = edges["START"](state)
    for _ in range(max_steps):
        if current == "END":
            return state
        state.update(nodes[current](state))
        current = edges[current](state)
    if current == "END":
        return state
    raise RuntimeError("step limit reached")

nodes = {"inc": lambda s: {"n": s["n"] + 1}}
edges = {"START": lambda s: "inc", "inc": lambda s: "END" if s["n"] >= 3 else "inc"}
print(run(nodes, edges, {"n": 0}))
---tests
_nodes = {"inc": lambda s: {"n": s["n"] + 1}}
_edges = {"START": lambda s: "inc", "inc": lambda s: "END" if s["n"] >= 3 else "inc"}
assert run(_nodes, _edges, {"n": 0}) == {"n": 3}, "loops until n reaches 3"
assert run(_nodes, _edges, {"n": 0}, max_steps=3) == {"n": 3}, "exactly 3 steps is allowed"
try:
    run(_nodes, {"START": lambda s: "inc", "inc": lambda s: "inc"}, {"n": 0}, max_steps=5)
    assert False, "an endless loop must raise RuntimeError"
except RuntimeError:
    pass
_n2 = {"a": lambda s: {"path": s["path"] + "a"}, "b": lambda s: {"path": s["path"] + "b"}}
_e2 = {"START": lambda s: "a", "a": lambda s: "b", "b": lambda s: "END"}
assert run(_n2, _e2, {"path": ""}) == {"path": "ab"}, "follows edges a → b → END"
```

```quiz
? In LangGraph, what does a node function return?
- The name of the next node
+ A dict with only the parts of the state it changed
- The whole graph
= Nodes return updates; edges decide where to go next.
? What decides which node runs after a branch point?
+ A conditional edge: a router function that reads the state
- The order nodes were added in
- A random choice
= add_conditional_edges(node, router) picks the next step from the state.
? Your graph has a "draft → check → draft" loop. How do you make sure it ends?
+ Count attempts in the state and also set a recursion/step limit
- Loops end by themselves
- Use a bigger model
= Every loop needs an exit condition and a hard limit.
? What do you need to pause a graph for human approval and resume it later?
+ interrupt() inside a node, a checkpointer, and Command(resume=...) with the same thread_id
- A while True loop with input()
- Nothing: graphs can't pause
= The checkpointer saves the state, so the pause can last as long as needed.
```
