## The problem RAG solves

An LLM doesn't know **your** documents: your company's policies, product manuals, contracts or past tickets. And you can't paste 2,000 pages into every prompt. **Retrieval-Augmented Generation (RAG)** fixes this:

```text
INDEX (once):    documents → split into chunks → embed each chunk → store vectors
ASK (each time): question → embed → find the most similar chunks → send them + question to the LLM
```

The model answers **from the retrieved text**, so answers are grounded and can cite sources.

## Step 1: chunking

Split documents into pieces small enough to be specific but big enough to make sense, typically **200–800 words**, often with a little **overlap** so a sentence cut at the edge isn't lost.

```python
def chunk_words(text: str, size: int = 40, overlap: int = 10) -> list[str]:
    words = text.split()
    chunks, start = [], 0
    while start < len(words):
        chunks.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
        start += size - overlap
    return chunks

doc = " ".join(f"word{i}" for i in range(100))
for c in chunk_words(doc):
    print(c.split()[0], "…", c.split()[-1], f"({len(c.split())} words)")
```

> **Tip:** split on natural boundaries when you can: headings, paragraphs, FAQ entries. Keep metadata with every chunk (source file, page, section) so answers can cite where they came from.

## Step 2: embeddings

An **embedding** turns text into a list of numbers (a vector) so that **similar meanings get similar vectors**. "Refund policy" and "how do I get my money back" end up close together even with no shared words.

Embedding models come from providers such as **Voyage AI** (recommended by Anthropic), OpenAI or Cohere, or open-source libraries like `sentence-transformers` that run on your own machine.

```py-local
# pip install sentence-transformers
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
vectors = model.encode(["How do I get a refund?", "Our return policy lasts 30 days."])
print(vectors.shape)     # (2, 384): two texts, 384 numbers each
```

## Step 3: similarity search

Compare vectors with **cosine similarity**: 1 means the same direction (same meaning), 0 means unrelated. Here's a complete mini search engine using simple word-count vectors, which runs right here:

```python
#! name: search
import math, re
from collections import Counter

DOCS = [
    {"id": "returns", "text": "Items can be returned within 30 days of delivery for a full refund. Refunds go to the original payment method within 5 business days."},
    {"id": "shipping", "text": "Standard shipping takes 3 to 5 business days. Express shipping arrives the next day if ordered before 2pm."},
    {"id": "warranty", "text": "All electronics include a one year warranty covering manufacturing defects but not accidental damage."},
    {"id": "payment", "text": "We accept credit cards, UPI and net banking. Cash on delivery is available for orders under 5000 rupees."},
]

def vec(text):
    return Counter(re.findall(r"[a-z0-9]+", text.lower()))

def cosine(a, b):
    dot = sum(a[w] * b[w] for w in a.keys() & b.keys())
    norm = math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values()))
    return dot / norm if norm else 0.0

INDEX = [(d["id"], d["text"], vec(d["text"])) for d in DOCS]

def search(question, k=2):
    q = vec(question)
    scored = sorted(((cosine(q, v), i, t) for i, t, v in INDEX), reverse=True)
    return scored[:k]

for score, doc_id, text in search("how many days do refunds take"):
    print(f"{score:.2f}  {doc_id}: {text[:60]}…")
```

Real embeddings understand meaning, not just shared words, but the search step is exactly this: **score every chunk, keep the top k**.

## Step 4: vector databases

For thousands or millions of chunks, store vectors in a **vector database**, which searches them quickly:

| Option | Notes |
|---|---|
| Chroma | easy, runs locally, great for learning |
| pgvector (Postgres / Supabase) | vectors inside your normal database |
| Pinecone, Qdrant, Weaviate | managed or self-hosted, built for scale |

```py-local
# pip install chromadb
import chromadb

client = chromadb.PersistentClient(path="./kb")
col = client.get_or_create_collection("policies")
col.add(ids=[d["id"] for d in DOCS], documents=[d["text"] for d in DOCS])  # Chroma embeds for you
hits = col.query(query_texts=["how long do refunds take?"], n_results=2)
print(hits["ids"], hits["documents"])
```

## Step 5: generate a grounded answer

Put the retrieved chunks in the prompt, and tell the model to answer **only** from them and cite sources:

```python
#! uses: search
def build_rag_prompt(question, hits):
    sources = "\n\n".join(f'<source id="{doc_id}">\n{text}\n</source>' for _, doc_id, text in hits)
    return f"""Answer the question using ONLY the sources below.
Cite the source id in square brackets after each fact, like [returns].
If the sources don't contain the answer, say "I don't know based on our documents."

{sources}

Question: {question}"""

print(build_rag_prompt("How long do refunds take?", search("how long do refunds take")))
```

```py-local
reply = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=400,
    messages=[{"role": "user", "content": build_rag_prompt(question, hits)}],
)
answer = next(b.text for b in reply.content if b.type == "text")
```

## Making RAG good

| Problem | Fix |
|---|---|
| the right chunk isn't retrieved | better chunking, more results (k), **hybrid search** (keywords + vectors), rerank the top results |
| the answer ignores the sources | stricter instructions, ask for citations |
| outdated answers | re-index when documents change; store dates in metadata |
| answers mix up customers or teams | filter by metadata (customer ID, department) **before** searching |
| you can't tell if it's working | build a small test set of questions with known answers and measure it |

> **In automation:** RAG powers internal help bots ("what's our leave policy?"), support assistants that answer from the help centre, and tools that draft replies using past tickets. For small document sets (a few dozen pages), you may not need RAG at all: just put the whole document in the prompt, with prompt caching.

```exercise
id: rag-1
title: Chunk with overlap
Write `chunk(words, size, overlap)` taking a **list** of words and returning a list of lists. Each chunk has up to `size` words; each new chunk starts `size - overlap` words after the previous one; stop once a chunk reaches the end.
---starter
def chunk(words, size, overlap):
    pass

print(chunk(list("abcdefghij"), 4, 1))
---hint
`step = size - overlap`; loop `start` from 0 by `step`, append `words[start:start + size]`, and `break` when `start + size >= len(words)`.
---solution
def chunk(words, size, overlap):
    out, start, step = [], 0, size - overlap
    while start < len(words):
        out.append(words[start:start + size])
        if start + size >= len(words):
            break
        start += step
    return out

print(chunk(list("abcdefghij"), 4, 1))
---tests
assert chunk(list("abcdefghij"), 4, 1) == [list("abcd"), list("defg"), list("ghij")], "10 letters, size 4, overlap 1 → abcd, defg, ghij"
assert chunk(list("abcde"), 10, 2) == [list("abcde")], "a short list gives one chunk"
assert chunk([], 3, 1) == [], "an empty list gives no chunks"
```

```exercise
id: rag-2
title: Top-k retrieval
Write `top_k(query_vec, index, k)` where `index` is a list of `(doc_id, vector)` pairs and vectors are lists of numbers. Return the `k` doc ids with the highest cosine similarity to `query_vec`, best first.
---starter
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

def top_k(query_vec, index, k):
    pass

index = [("refunds", [0.9, 0.1, 0.0]), ("shipping", [0.1, 0.9, 0.1]), ("returns", [0.8, 0.2, 0.1])]
print(top_k([1.0, 0.0, 0.0], index, 2))
---hint
`scored = sorted(index, key=lambda item: cosine(query_vec, item[1]), reverse=True)` then take the ids of the first k.
---solution
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

def top_k(query_vec, index, k):
    scored = sorted(index, key=lambda item: cosine(query_vec, item[1]), reverse=True)
    return [doc_id for doc_id, _ in scored[:k]]

index = [("refunds", [0.9, 0.1, 0.0]), ("shipping", [0.1, 0.9, 0.1]), ("returns", [0.8, 0.2, 0.1])]
print(top_k([1.0, 0.0, 0.0], index, 2))
---tests
_ix = [("refunds", [0.9, 0.1, 0.0]), ("shipping", [0.1, 0.9, 0.1]), ("returns", [0.8, 0.2, 0.1])]
assert top_k([1.0, 0.0, 0.0], _ix, 2) == ["refunds", "returns"], "the closest two are refunds, then returns"
assert top_k([0.0, 1.0, 0.0], _ix, 1) == ["shipping"], "a shipping-like query finds shipping"
```

```quiz
? What does an embedding represent?
+ The meaning of a text as a list of numbers
- A compressed copy of the file
- The number of words
= Similar meanings get similar vectors.
? Why add overlap between chunks?
+ So information cut at a chunk boundary isn't lost
- To make the index bigger
- It's required by vector databases
= Overlap keeps context that would otherwise be split.
? How do you stop the model from inventing answers in RAG?
+ Tell it to answer only from the provided sources, cite them, and say "I don't know" otherwise
- Make the answers longer
- Send no sources
= Grounding instructions plus citations keep answers honest.
```
