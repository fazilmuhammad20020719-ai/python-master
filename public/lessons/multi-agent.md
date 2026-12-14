## When one agent isn't enough

A **multi-agent system** splits a job between several agents, each with its own role, instructions and tools, the way a company splits work between a researcher, a writer and an editor.

Good reasons to use several agents:

| Reason | Example |
|---|---|
| **Too much reading for one context** | research 10 competitors: one agent per competitor, then combine |
| **Different skills or tools** | a SQL agent with database access, a writer agent with no tools at all |
| **Parallel work** | 5 agents check 5 documents at the same time: 5× faster |
| **A second opinion** | a reviewer agent catches the writer agent's mistakes |
| **Safety by separation** | only the "sender" agent can send emails; the agent reading untrusted web pages can't |

And reasons **not** to:

- **Cost**: 4 agents can mean 4–15× the tokens of one agent.
- **Errors multiply**: if each agent is 90% right, a chain of four is right only about 66% of the time (0.9⁴).
- **Lost context**: information gets lost when agents pass short summaries to each other.
- **Harder debugging**: which agent made the mistake?

> **Tip:** start with **one agent with good tools**. Move to multiple agents only when you can name the problem it solves (context too big, work can run in parallel, need separation). That judgement is exactly what employers look for.

## The five common patterns

| Pattern | Shape | Use it for |
|---|---|---|
| **Sequential pipeline** | A → B → C | content: research → write → edit |
| **Orchestrator–workers** | a boss plans, workers do parts, boss combines | research reports, code changes across files |
| **Parallel fan-out** | the same task on many items at once, then merge | checking 100 invoices, comparing 10 products |
| **Generator–critic** | one creates, one reviews, repeat until good | writing, code, translations |
| **Router** | a front agent sends each request to a specialist | support desk: billing agent, tech agent, sales agent |

```text
Orchestrator–workers:                 Generator–critic:

          ┌─────────────┐              ┌────────┐   draft   ┌────────┐
          │ orchestrator│              │ writer ├──────────►│ critic │
          └──┬───┬───┬──┘              └────▲───┘           └───┬────┘
     task 1  │   │   │ task 3               └───── feedback ────┘
           ┌─▼┐ ┌▼─┐ ┌▼─┐                       (until approved or N rounds)
           │W1│ │W2│ │W3│
           └─┬┘ └┬─┘ └┬─┘
             └──►combine◄┘
```

## Orchestrator–workers (runs here)

Each "agent" below is a function standing in for a model call with its own system prompt. The structure is exactly what you'd build for real:

```python
# Workers: each one has a specialty
def price_agent(product):
    prices = {"Galaxy A55": 112000, "Redmi Note 14": 68000, "iPhone 15": 245000}
    return f"{product} costs {prices.get(product, 'unknown')} LKR"

def review_agent(product):
    ratings = {"Galaxy A55": 4.5, "Redmi Note 14": 4.2, "iPhone 15": 4.7}
    return f"{product} is rated {ratings.get(product, '?')}/5"

WORKERS = {"price": price_agent, "reviews": review_agent}

def orchestrator(goal, products):
    # 1. PLAN: break the goal into small, independent tasks
    plan = [(skill, p) for p in products for skill in WORKERS]
    print(f"Plan: {len(plan)} tasks for {len(products)} products")
    # 2. DELEGATE: each task goes to the right worker (in real code these run in parallel)
    results = [WORKERS[skill](p) for skill, p in plan]
    for r in results:
        print("  worker →", r)
    # 3. COMBINE: one final answer for the user
    return f"Report for '{goal}':\n- " + "\n- ".join(results)

print(orchestrator("Compare mid-range phones", ["Galaxy A55", "Redmi Note 14"]))
```

## Generator–critic loop (runs here)

```python
def writer(topic, feedback=None):
    drafts = {
        None: "Our phones are the best phones ever made, buy now!!!",
        "too pushy": "PhoneHub offers trusted phones with a 1-year warranty and fast delivery.",
    }
    return drafts.get(feedback, drafts["too pushy"])

def critic(text):
    if "!!!" in text or "best" in text:
        return False, "too pushy"
    return True, "looks good"

def write_with_review(topic, max_rounds=3):
    feedback = None
    for round_no in range(1, max_rounds + 1):
        draft = writer(topic, feedback)
        ok, feedback = critic(draft)
        print(f"round {round_no}: {'✅' if ok else '❌'} {draft!r} ({feedback})")
        if ok:
            return draft
    return draft + "  [NEEDS HUMAN REVIEW]"

print("\nFINAL:", write_with_review("shop tagline"))
```

> **Note:** the critic must check against **clear criteria** (a checklist, tests, word limits). "Is this good?" gives random results. And always cap the rounds.

## Multi-agent with the plain Claude SDK

No framework needed: each agent is a different system prompt. This version runs the workers **in parallel** with `asyncio` (Lesson 28):

```py-local
import asyncio
import json
import anthropic
from dotenv import load_dotenv

load_dotenv()
client = anthropic.AsyncAnthropic()

async def ask(system, prompt, effort="medium", schema=None):
    extra = {"output_config": {"effort": effort}}
    if schema:
        extra["output_config"]["format"] = {"type": "json_schema", "schema": schema}
    r = await client.messages.create(
        model="claude-opus-5-5", max_tokens=8000, system=system,
        messages=[{"role": "user", "content": prompt}], **extra,
    )
    return next(b.text for b in r.content if b.type == "text")

PLAN_SCHEMA = {
    "type": "object",
    "properties": {"questions": {"type": "array", "items": {"type": "string"}}},
    "required": ["questions"],
    "additionalProperties": False,
}

async def research_report(goal):
    # 1. Orchestrator plans
    plan = json.loads(await ask(
        "You are a research lead. Split the goal into 3 independent, specific research questions.",
        goal, schema=PLAN_SCHEMA))
    print("PLAN:", plan["questions"])

    # 2. Workers run at the same time
    answers = await asyncio.gather(*[
        ask("You are a careful researcher. Answer in at most 120 words. Say when you are unsure.", q, effort="low")
        for q in plan["questions"]
    ])

    # 3. Writer combines
    notes = "\n\n".join(f"<finding question={q!r}>\n{a}\n</finding>" for q, a in zip(plan["questions"], answers))
    draft = await ask("You are a business writer. Write a one-page report from the findings only.", f"Goal: {goal}\n\n{notes}")

    # 4. Critic checks
    verdict = await ask("You are an editor. Reply APPROVED, or list concrete problems.", draft, effort="low")
    return draft, verdict

draft, verdict = asyncio.run(research_report("Should a small Sri Lankan phone shop start selling online?"))
print(draft, "\n\nEDITOR:", verdict)
```

## CrewAI: teams of role-playing agents

**CrewAI** is a popular framework built around a team metaphor. You describe:

| CrewAI concept | Meaning |
|---|---|
| **Agent** | a team member with a `role`, a `goal`, a `backstory` and optional tools |
| **Task** | a job with a `description`, an `expected_output` and the agent who does it |
| **Crew** | the team: agents + tasks + how they work together |
| **Process** | `sequential` (tasks in order) or `hierarchical` (a manager agent delegates) |

```text
pip install crewai
```

```py-local
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process, LLM

load_dotenv()                                    # ANTHROPIC_API_KEY in .env
llm = LLM(model="anthropic/claude-opus-5-5", max_tokens=4000)

researcher = Agent(
    role="Market researcher",
    goal="Find useful, accurate facts about {topic}",
    backstory="You research markets in South Asia for small businesses. You never invent numbers.",
    llm=llm,
)
writer = Agent(
    role="Content writer",
    goal="Write a clear, friendly blog post about {topic}",
    backstory="You write for small shop owners who are busy and not technical.",
    llm=llm,
)
editor = Agent(
    role="Editor",
    goal="Make the post accurate, short and easy to read",
    backstory="You remove hype and check every claim against the research notes.",
    llm=llm,
)

research = Task(
    description="Research {topic}. Focus on costs, customer habits and risks.",
    expected_output="8 bullet points of facts, each with how sure you are.",
    agent=researcher,
)
write = Task(
    description="Write a 400-word blog post about {topic} using the research.",
    expected_output="A blog post in markdown with a title and 3 sections.",
    agent=writer,
    context=[research],                          # receives the research task's output
)
edit = Task(
    description="Edit the post. Remove any claim that isn't supported by the research.",
    expected_output="The final blog post in markdown.",
    agent=editor,
    context=[research, write],
    output_file="blog_post.md",
)

crew = Crew(agents=[researcher, writer, editor], tasks=[research, write, edit],
            process=Process.sequential, verbose=True)
result = crew.kickoff(inputs={"topic": "selling phones online in Sri Lanka"})
print(result.raw)
```

Give agents tools with the `@tool` decorator:

```py-local
from crewai.tools import tool

@tool("Search product catalog")
def search_catalog(query: str) -> str:
    """Search PhoneHub's product catalog by name or brand and return matching products with prices."""
    catalog = {"Galaxy A55": 112000, "Redmi Note 14": 68000}
    return "\n".join(f"{k}: {v} LKR" for k, v in catalog.items() if query.lower() in k.lower()) or "no match"

sales_agent = Agent(role="Sales assistant", goal="Recommend phones from our catalog",
                    backstory="You only recommend products that exist in the catalog.",
                    tools=[search_catalog], llm=llm)
```

**CrewAI vs LangGraph:** CrewAI is quicker to start and reads like a job description. LangGraph gives exact control over every step, loop and approval. Many teams prototype in CrewAI and move critical flows to LangGraph or plain code.

## Passing work between agents: use a contract

The weakest point of any multi-agent system is the **hand-off**. Don't pass loose paragraphs; pass structured data with required fields, and check it:

```python
HANDOFF_FIELDS = {"task_id": str, "from_agent": str, "summary": str, "facts": list, "confidence": float}

def check_handoff(h):
    problems = [f"missing {k}" for k in HANDOFF_FIELDS if k not in h]
    problems += [f"{k} should be {t.__name__}" for k, t in HANDOFF_FIELDS.items()
                 if k in h and not isinstance(h[k], t)]
    if isinstance(h.get("confidence"), float) and not 0 <= h["confidence"] <= 1:
        problems.append("confidence must be 0-1")
    return problems

good = {"task_id": "t7", "from_agent": "researcher", "summary": "Online sales growing",
        "facts": ["68% of buyers compare prices online"], "confidence": 0.8}
bad = {"task_id": "t8", "summary": "??", "facts": "lots", "confidence": 3.0}
print("good:", check_handoff(good))
print("bad: ", check_handoff(bad))
```

## A2A: when agents from different systems talk

So far all agents lived in **your** program. But what if your shop's agent needs to talk to a courier company's agent, built by a different team in a different framework? That's what **A2A (Agent2Agent)** is for: an open protocol, started by Google in 2025 and now run as an open-source project under the Linux Foundation, for agents to discover each other and work together over HTTP.

**MCP vs A2A**, the two protocols you'll hear about most:

| | MCP (Lesson 38) | A2A |
|---|---|---|
| Connects | an agent ↔ **tools and data** | an agent ↔ **another agent** |
| The other side is | a function: get_weather, query_db | an independent agent with its own model and reasoning |
| Typical call | "run search_orders(id=4471)" | "please arrange delivery for this order and tell me when it's done" |
| Work length | usually instant | can take minutes or hours, with status updates |
| Analogy | plugging a device into a USB-C port | emailing a colleague in another company |

They work together: an agent uses MCP for its own tools and A2A to delegate to other agents.

### The main A2A ideas

| Concept | Meaning |
|---|---|
| **Agent Card** | a JSON file the agent publishes (at `/.well-known/agent-card.json` on its server) saying who it is, what skills it has, its URL and how to authenticate |
| **Task** | a unit of work with an ID and a **state**: submitted → working → (input-required) → completed / failed / canceled |
| **Message** | one turn from the client or the agent, made of **parts** (text, files, structured data) |
| **Artifact** | the result the agent produces (a document, data, an image) |
| **Transport** | JSON-RPC 2.0 over HTTPS, with streaming updates for long tasks |

An Agent Card looks like this, and a client can choose an agent by reading the skills:

```python
import json

agent_cards = [
    {"name": "QuickCourier Agent", "url": "https://agents.quickcourier.example/a2a",
     "description": "Books and tracks deliveries in Sri Lanka.",
     "skills": [{"id": "book-delivery", "name": "Book a delivery", "tags": ["delivery", "shipping"]},
                {"id": "track", "name": "Track a parcel", "tags": ["tracking", "delivery"]}]},
    {"name": "PayCheck Agent", "url": "https://agents.paycheck.example/a2a",
     "description": "Verifies payments and issues receipts.",
     "skills": [{"id": "verify-payment", "name": "Verify a payment", "tags": ["payments", "billing"]}]},
]

def find_agent(cards, tag):
    for card in cards:
        for skill in card["skills"]:
            if tag in skill["tags"]:
                return card["name"], skill["id"], card["url"]
    return None

print(find_agent(agent_cards, "tracking"))
print(find_agent(agent_cards, "billing"))

# The request a client would POST to that URL (a JSON-RPC message):
request = {
    "jsonrpc": "2.0", "id": 1, "method": "message/send",
    "params": {"message": {"role": "user", "messageId": "msg-001",
                           "parts": [{"kind": "text", "text": "Track parcel QC-88412"}]}},
}
print(json.dumps(request, indent=2))
```

> **Note:** A2A is young and its details still change between versions. Use the official SDK (`pip install a2a-sdk`) and the specification at **a2a-protocol.org** rather than hand-writing the JSON. The ideas above (cards, tasks, messages, artifacts) are what to remember.

## Pitfalls checklist

| Pitfall | Fix |
|---|---|
| agents chatting forever | max rounds, a step limit, a token budget per run |
| a worker's mistake spreads to every later step | check outputs between steps (schemas, critic, tests) |
| huge token bills | cheaper effort or models for workers; cache shared context; measure cost per completed job |
| nobody knows which agent failed | log every hand-off with the agent name, input and output |
| one agent reads untrusted web pages *and* can send emails | split the powers: the reader can't act, the actor doesn't read untrusted text |

```exercise
id: multi-agent-1
title: Delegate tasks to workers
Write `delegate(tasks, workers)`. `tasks` is a list of `(skill, item)` pairs and `workers` maps a skill to a function. Run each task with the matching worker and return a list of results in the same order. If no worker has that skill, put the string `"no worker for <skill>"` in that position instead.
---starter
def delegate(tasks, workers):
    pass

workers = {"upper": str.upper, "len": len}
print(delegate([("upper", "hi"), ("len", "hello"), ("fly", "x")], workers))
---hint
A list comprehension with `workers[skill](item) if skill in workers else f"no worker for {skill}"`.
---solution
def delegate(tasks, workers):
    return [workers[skill](item) if skill in workers else f"no worker for {skill}" for skill, item in tasks]

workers = {"upper": str.upper, "len": len}
print(delegate([("upper", "hi"), ("len", "hello"), ("fly", "x")], workers))
---tests
_w = {"upper": str.upper, "len": len}
assert delegate([("upper", "hi"), ("len", "hello"), ("fly", "x")], _w) == ["HI", 5, "no worker for fly"], "results keep the task order"
assert delegate([], _w) == [], "no tasks gives no results"
```

```exercise
id: multi-agent-2
title: Pick an agent from its Agent Card
Write `pick(cards, tag)`. Each card is a dict with `"name"` and `"skills"` (a list of dicts, each with a `"tags"` list). Return the names of **all** agents that have at least one skill with that tag, in card order, without repeats. Return an empty list if none match. Tags should match case-insensitively.
---starter
def pick(cards, tag):
    pass

cards = [
    {"name": "Courier", "skills": [{"tags": ["delivery", "tracking"]}, {"tags": ["Delivery"]}]},
    {"name": "Payments", "skills": [{"tags": ["billing"]}]},
]
print(pick(cards, "delivery"))
---hint
For each card, `any(tag.lower() in [t.lower() for t in s["tags"]] for s in card["skills"])`.
---solution
def pick(cards, tag):
    tag = tag.lower()
    return [c["name"] for c in cards
            if any(tag in [t.lower() for t in s["tags"]] for s in c["skills"])]

cards = [
    {"name": "Courier", "skills": [{"tags": ["delivery", "tracking"]}, {"tags": ["Delivery"]}]},
    {"name": "Payments", "skills": [{"tags": ["billing"]}]},
]
print(pick(cards, "delivery"))
---tests
_c = [{"name": "Courier", "skills": [{"tags": ["delivery", "tracking"]}, {"tags": ["Delivery"]}]},
      {"name": "Payments", "skills": [{"tags": ["billing"]}]},
      {"name": "Express", "skills": [{"tags": ["DELIVERY"]}]}]
assert pick(_c, "delivery") == ["Courier", "Express"], "all matching agents, once each, in order"
assert pick(_c, "Billing") == ["Payments"], "tags match without caring about case"
assert pick(_c, "cooking") == [], "no match gives an empty list"
```

```exercise
id: multi-agent-3
title: A generator–critic loop
Write `refine(generate, review, max_rounds)`. `generate(feedback)` returns a draft (feedback is `None` the first time). `review(draft)` returns `(ok, feedback)`. Loop: generate, review; if ok, return `(draft, round_number)`. After `max_rounds` failed rounds, return `(last_draft, None)`.
---starter
def refine(generate, review, max_rounds=3):
    pass

drafts = iter(["bad!!!", "ok"])
print(refine(lambda fb: next(drafts), lambda d: ("!" not in d, "too loud")))
---hint
`feedback = None`, then `for n in range(1, max_rounds + 1):` — `draft = generate(feedback)`; `ok, feedback = review(draft)`; return when ok.
---solution
def refine(generate, review, max_rounds=3):
    feedback, draft = None, None
    for n in range(1, max_rounds + 1):
        draft = generate(feedback)
        ok, feedback = review(draft)
        if ok:
            return draft, n
    return draft, None

drafts = iter(["bad!!!", "ok"])
print(refine(lambda fb: next(drafts), lambda d: ("!" not in d, "too loud")))
---tests
_d = iter(["bad!!!", "ok"])
assert refine(lambda fb: next(_d), lambda d: ("!" not in d, "too loud")) == ("ok", 2), "approved in round 2"
_seen = []
def _gen(fb):
    _seen.append(fb)
    return "x!"
assert refine(_gen, lambda d: (False, "fix " + d), 3) == ("x!", None), "never approved returns (last draft, None)"
assert _seen == [None, "fix x!", "fix x!"], "the critic's feedback is passed to the next generate call"
```

```quiz
? When is a multi-agent system a good idea?
+ When the work is too big for one context, can run in parallel, or needs separated powers
- Always: more agents are always smarter
- When you want the cheapest possible solution
= Multiple agents cost more and add failure points; use them for a clear reason.
? What is the orchestrator–workers pattern?
+ One agent plans and splits the job, workers do the parts, the results are combined
- Every agent does the same job and the fastest wins
- A single agent with many tools
= The orchestrator plans, delegates and combines.
? In CrewAI, how does the writer's task receive the researcher's output?
- Through a global variable
+ By listing the research task in the writer task's context
- It doesn't: each task is separate
= context=[research] passes earlier task outputs into a task.
? What's the difference between MCP and A2A?
+ MCP connects an agent to tools and data; A2A connects an agent to other agents
- They are two names for the same protocol
- A2A is only for chatbots
= Use MCP for tools, A2A to delegate to independent agents.
? Where does an A2A agent describe its skills?
- In its system prompt
+ In its Agent Card, a published JSON file
- In a CSV file on GitHub
= Clients read the Agent Card to discover what an agent can do and how to call it.
```
