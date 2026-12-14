## Why frameworks exist

In Lessons 29–34 you built everything with the plain Claude SDK: prompts, tool loops, RAG, chatbots. That's the best way to *understand* AI apps. But you'll see these names in almost every AI job post:

| Framework | Main job | Think of it as |
|---|---|---|
| **LangChain** | connect models, prompts, tools and parsers into pipelines and agents | "Lego bricks for LLM apps" |
| **LlamaIndex** | load, index and search *your data* for RAG | "a search engine kit for your documents" |
| **LangGraph** | agents and workflows as graphs with loops and state | Lesson 36 |
| **CrewAI** | teams of role-playing agents | Lesson 37 |

What frameworks give you:

- **Ready-made parts**: 100+ document loaders (PDF, Word, Notion, websites), vector store connectors, output parsers, retry logic.
- **One interface for many models**: switch Claude ↔ another provider by changing one line.
- **Tracing tools** (like LangSmith) to see every step an agent took.

What they cost you:

- **Extra layers**: when something breaks you debug *their* code too.
- **Fast change**: APIs change between versions. Tutorials from a year ago often don't run.
- **Less control** than plain code over exactly what is sent to the model.

> **Tip:** the professional approach: **understand the plain SDK first** (you already do), then use a framework when it saves real work, such as loading 20 file types or building a complex graph. Many production systems use no framework at all. In interviews, explaining *when not* to use LangChain impresses more than knowing every class.

> **Note:** framework code here is marked "run on your computer". These libraries change quickly: if an import fails, check the version you installed and the official docs. Always pin versions in `requirements.txt`.

## The big idea behind LangChain: pipes

LangChain's core idea is the **runnable**: any step that takes an input and returns an output. Steps are joined with `|`, like pipes in a terminal:

```text
chain = prompt | model | parser
chain.invoke({"topic": "APIs"})
→ prompt fills in {topic} → model writes a reply → parser turns the reply into a string
```

Here is a tiny version of that idea in plain Python, so you can see there's no magic. Python calls `__or__` when you write `a | b`:

```python
class Step:
    def __init__(self, func, name):
        self.func, self.name = func, name

    def __or__(self, other):                  # called for:  self | other
        return Step(lambda x: other.func(self.func(x)), f"{self.name} | {other.name}")

    def invoke(self, x):
        return self.func(x)

# Three "bricks"
prompt = Step(lambda d: f"Explain {d['topic']} to a {d['level']} in one sentence.", "prompt")
model  = Step(lambda text: {"role": "assistant", "content": f"[model reply to: {text}]"}, "model")
parser = Step(lambda msg: msg["content"].upper(), "parser")

chain = prompt | model | parser
print("chain:", chain.name)
print(chain.invoke({"topic": "APIs", "level": "beginner"}))
```

That's LangChain Expression Language (LCEL) in 15 lines. The real library adds streaming, batching, async, retries and tracing to every step.

## LangChain with Claude

Install (in a virtual environment):

```text
pip install langchain langchain-anthropic python-dotenv
```

### 1. A model, a prompt template and a parser

```py-local
from dotenv import load_dotenv
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()                                   # reads ANTHROPIC_API_KEY
model = ChatAnthropic(model="claude-opus-5-5", max_tokens=1000)

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a translator. Translate the user's text into {language}. Reply with the translation only."),
    ("human", "{text}"),
])

chain = prompt | model | StrOutputParser()

print(chain.invoke({"language": "Tamil", "text": "Your order has shipped."}))

# Run many inputs at once (in parallel):
print(chain.batch([
    {"language": "Sinhala", "text": "Thank you for your order."},
    {"language": "Arabic", "text": "Thank you for your order."},
]))

# Stream the answer word by word:
for piece in chain.stream({"language": "French", "text": "See you tomorrow."}):
    print(piece, end="", flush=True)
```

### 2. Structured output with Pydantic

```py-local
from pydantic import BaseModel, Field

class Lead(BaseModel):
    name: str
    company: str | None = Field(description="Company name, or null if not mentioned")
    budget: int | None = Field(description="Budget in USD as a number, or null")
    interested_in: list[str]

extractor = ChatPromptTemplate.from_messages([
    ("system", "Extract sales lead details from the email."),
    ("human", "{email}"),
]) | model.with_structured_output(Lead)

lead = extractor.invoke({"email": "Hi, I'm Sara from BrightMart. We have about $5,000 for a chatbot and email automation."})
print(lead)            # a real Lead object: lead.name, lead.budget ...
```

### 3. Tools and an agent

LangChain turns a normal Python function into a tool. The **docstring** becomes the tool description and the **type hints** become the input schema:

```py-local
from langchain_core.tools import tool
from langchain.agents import create_agent

ORDERS = {"4471": "shipped, arriving Friday", "5120": "processing"}

@tool
def get_order_status(order_id: str) -> str:
    """Look up the shipping status of an order by its order number."""
    return ORDERS.get(order_id, "no such order")

@tool
def shipping_cost(weight_kg: float) -> str:
    """Return the delivery cost in LKR for a parcel of the given weight in kg."""
    return f"{450 + 120 * weight_kg:.0f} LKR"

agent = create_agent(
    model=model,
    tools=[get_order_status, shipping_cost],
    system_prompt="You are PhoneHub's assistant. Use tools for facts; never guess.",
)

result = agent.invoke({"messages": [{"role": "user", "content": "Where's order 4471, and what does a 2.5 kg parcel cost?"}]})
print(result["messages"][-1].text)
```

`create_agent` runs the same loop you wrote by hand in Lesson 30: model → tool calls → results → model → final answer.

### What each LangChain piece maps to

| LangChain | What you did by hand |
|---|---|
| `ChatAnthropic(...)` | `anthropic.Anthropic()` + `client.messages.create(...)` |
| `ChatPromptTemplate` | an f-string that builds `system` and `messages` |
| `StrOutputParser()` | picking the `text` block from `response.content` |
| `with_structured_output(Model)` | structured outputs + Pydantic validation (Lesson 33) |
| `@tool` | writing the tool's JSON schema yourself |
| `create_agent` | your `while stop_reason == "tool_use"` loop (Lesson 30) |

## LlamaIndex: RAG made fast

In Lesson 31 you built RAG by hand: chunk → embed → store → search → answer. LlamaIndex does all of that in a few lines and adds loaders for PDFs, Word files, web pages and databases.

The main ideas:

| Concept | Meaning |
|---|---|
| **Document** | one loaded file or page, with text and metadata (file name, date…) |
| **Node** | a chunk of a document (LlamaIndex splits documents for you) |
| **Index** | the searchable store of nodes, usually a vector index |
| **Retriever** | finds the top-k most relevant nodes for a question |
| **Query engine** | retriever + LLM: answers a question from the retrieved nodes |
| **Chat engine** | a query engine that remembers the conversation |

The same pipeline in miniature, using word overlap instead of embeddings so it runs here:

```python
import re

class Document:
    def __init__(self, text, metadata):
        self.text, self.metadata = text, metadata

class MiniIndex:
    def __init__(self, docs, chunk_words=12):
        self.nodes = []
        for d in docs:
            words = d.text.split()
            for i in range(0, len(words), chunk_words):
                self.nodes.append({"text": " ".join(words[i:i + chunk_words]), "meta": d.metadata})

    def retrieve(self, question, top_k=2):
        q = set(re.findall(r"\w+", question.lower()))
        scored = [(len(q & set(re.findall(r"\w+", n["text"].lower()))), n) for n in self.nodes]
        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [n for score, n in scored[:top_k] if score > 0]

    def query(self, question):
        hits = self.retrieve(question)
        context = "\n".join(f"[{h['meta']['file']}] {h['text']}" for h in hits)
        return f"PROMPT SENT TO THE LLM:\nAnswer using only these sources:\n{context}\n\nQuestion: {question}"

docs = [
    Document("Returns are accepted within 14 days of delivery if the phone is unused and in its box.", {"file": "returns.txt"}),
    Document("Standard delivery takes 2 to 4 working days. Express delivery arrives the next day in Colombo.", {"file": "delivery.txt"}),
    Document("All phones include a one year warranty covering manufacturing faults but not water damage.", {"file": "warranty.txt"}),
]
index = MiniIndex(docs)
print(index.query("How many days do I have for returns?"))
```

### The real LlamaIndex

```text
pip install llama-index-core llama-index-llms-anthropic llama-index-embeddings-huggingface
```

```py-local
from dotenv import load_dotenv
from llama_index.core import (VectorStoreIndex, SimpleDirectoryReader, Settings,
                              StorageContext, load_index_from_storage)
from llama_index.llms.anthropic import Anthropic
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
import os

load_dotenv()
Settings.llm = Anthropic(model="claude-opus-5-5", max_tokens=1000)
# A free embedding model that runs on your own computer (downloads once, ~130 MB)
Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")

if os.path.exists("storage"):
    # Load the saved index: no re-embedding, starts in seconds
    index = load_index_from_storage(StorageContext.from_defaults(persist_dir="storage"))
else:
    docs = SimpleDirectoryReader("company_docs").load_data()   # PDFs, .docx, .txt, .md ...
    index = VectorStoreIndex.from_documents(docs)
    index.storage_context.persist(persist_dir="storage")

query_engine = index.as_query_engine(similarity_top_k=3)
response = query_engine.query("What is our return policy for opened phones?")
print(response)
for node in response.source_nodes:                 # where the answer came from
    print(f"  {node.score:.2f}  {node.node.metadata.get('file_name')}")

# A chatbot over your documents, with memory:
chat = index.as_chat_engine(chat_mode="condense_plus_context")
print(chat.chat("Do you deliver to Jaffna?"))
print(chat.chat("How long does it take?"))           # understands "it" from the last turn
```

> **Note:** if LlamaIndex says it doesn't know the model name, upgrade the package: `pip install -U llama-index-llms-anthropic`. New models need a recent version.

## Which one when?

| You need to… | Use |
|---|---|
| answer questions over many company files (PDF, Word, Notion) | **LlamaIndex** |
| a pipeline: extract → classify → draft → check | **LangChain** (or plain SDK) |
| a simple agent with a few tools | plain SDK or LangChain `create_agent` |
| an agent with loops, branches, approvals, memory | **LangGraph** (next lesson) |
| a team of specialist agents | **CrewAI** or LangGraph (Lesson 37) |
| maximum control, fewest dependencies, easiest debugging | **plain Claude SDK** |

LangChain and LlamaIndex also work **together**: a LlamaIndex retriever can be a tool inside a LangChain or LangGraph agent.

## Common problems

| Problem | Cause and fix |
|---|---|
| `ImportError` from a tutorial | the code is for an older version; check the current docs and pin versions |
| answers ignore your documents | `similarity_top_k` too low, or chunks too big; inspect `source_nodes` |
| slow startup every run | you re-embed every time; `persist()` once, then `load_index_from_storage` |
| hard to see what the agent did | turn on tracing (LangSmith for LangChain and LangGraph) or log every step |
| a huge `requirements.txt` | install only the integration packages you use (`langchain-anthropic`, not everything) |

```exercise
id: frameworks-1
title: Build your own pipe operator
Complete `Step` so steps can be joined with `|`. `a | b` must return a new `Step` whose function runs `a`'s function, then passes the result to `b`'s function. `invoke(x)` runs the function. Joining three steps must work too: `(a | b | c).invoke(x)`.
---starter
class Step:
    def __init__(self, func):
        self.func = func

    def __or__(self, other):
        pass

    def invoke(self, x):
        pass

double = Step(lambda x: x * 2)
add_one = Step(lambda x: x + 1)
print((double | add_one).invoke(5))
---hint
`return Step(lambda x: other.func(self.func(x)))`, and `invoke` returns `self.func(x)`.
---solution
class Step:
    def __init__(self, func):
        self.func = func

    def __or__(self, other):
        return Step(lambda x: other.func(self.func(x)))

    def invoke(self, x):
        return self.func(x)

double = Step(lambda x: x * 2)
add_one = Step(lambda x: x + 1)
print((double | add_one).invoke(5))
---tests
_d, _a = Step(lambda x: x * 2), Step(lambda x: x + 1)
assert (_d | _a).invoke(5) == 11, "double then add one: 5*2+1 = 11"
assert (_a | _d).invoke(5) == 12, "order matters: (5+1)*2 = 12"
assert isinstance(_d | _a, Step), "joining returns a Step"
_s = Step(str.upper)
assert (_d | _a | Step(str)).invoke(3) == "7" and (Step(str.strip) | _s).invoke("  hi ") == "HI", "three steps and string steps work"
```

```exercise
id: frameworks-2
title: A prompt template with checks
Write `fill(template, values)`. It replaces every `{name}` in `template` with `values[name]`. If the template needs a name that isn't in `values`, raise `KeyError` with a message listing the missing names in sorted order, like `"missing: language, text"`. Extra values that the template doesn't use are fine.
---starter
import re

def fill(template, values):
    pass

print(fill("Translate {text} into {language}.", {"text": "hi", "language": "Tamil"}))
---hint
`needed = set(re.findall(r"\{(\w+)\}", template))`, then `missing = sorted(needed - values.keys())`. If none are missing, `template.format(**values)` does the replacing.
---solution
import re

def fill(template, values):
    needed = set(re.findall(r"\{(\w+)\}", template))
    missing = sorted(needed - values.keys())
    if missing:
        raise KeyError("missing: " + ", ".join(missing))
    return template.format(**values)

print(fill("Translate {text} into {language}.", {"text": "hi", "language": "Tamil"}))
---tests
assert fill("Translate {text} into {language}.", {"text": "hi", "language": "Tamil"}) == "Translate hi into Tamil.", "both names are filled"
assert fill("Hello {name}!", {"name": "Fazil", "extra": 1}) == "Hello Fazil!", "extra values are ignored"
try:
    fill("{text} to {language} for {user}", {"user": "x"})
    assert False, "missing names must raise KeyError"
except KeyError as e:
    assert "missing: language, text" in str(e), "the message lists the missing names in sorted order"
```

```quiz
? In LangChain, what does `prompt | model | parser` create?
+ A chain where each step's output becomes the next step's input
- Three separate API calls that run at the same time
- A Python syntax error
= The | operator joins runnables into a pipeline (LCEL).
? What is LlamaIndex mainly for?
- Drawing charts
+ Loading, indexing and searching your own data for RAG
- Running Python in the browser
= LlamaIndex specialises in connecting LLMs to your documents and data.
? You load 500 PDFs into a LlamaIndex index. How do you avoid re-embedding them every time the app starts?
+ Persist the index to disk once and load it with load_index_from_storage
- Use a bigger model
- Set similarity_top_k to 0
= Embedding costs time and money; save the index and reload it.
? When is the plain Claude SDK a better choice than a framework?
+ When you want maximum control, few dependencies and easy debugging
- Never: frameworks are always better
- Only for chatbots
= Frameworks save work for some jobs but add layers and version churn.
```
