## LLMs as a building block

A **large language model** (LLM) such as Claude reads text and writes text. Through its API, your Python code can hand it work that used to need a person: **classify** an email, **extract** fields from an invoice, **summarise** a report, **draft** a reply, **translate**. That's the heart of AI automation.

```text
your script ──▶ prompt + data ──▶ Claude API ──▶ text or JSON ──▶ your script acts on it
```

## Setup

1. Create an account at **console.anthropic.com**, add billing, and create an **API key**.
2. Put the key in `.env` as `ANTHROPIC_API_KEY=...` (never in code or Git).
3. Install the SDK:

```powershell
pip install anthropic python-dotenv
```

## Your first call

```py-local
import anthropic
from dotenv import load_dotenv

load_dotenv()                      # the SDK reads ANTHROPIC_API_KEY automatically
client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=500,
    messages=[{"role": "user", "content": "Explain what an API is in two sentences."}],
)
print(next(b.text for b in response.content if b.type == "text"))
print(response.usage.input_tokens, "in /", response.usage.output_tokens, "out")
```

> **Why not `response.content[0].text`?** `response.content` is a list of blocks. Newer Claude models often *think* before answering, so the first block can be a `thinking` block. Picking the first block whose `type` is `"text"` always gets the answer.

| Parameter | Meaning |
|---|---|
| `model` | which Claude model: bigger models are smarter, smaller ones faster and cheaper |
| `max_tokens` | the most the reply can be (a token is roughly ¾ of a word) |
| `messages` | the conversation: a list of `{"role": "user" or "assistant", "content": ...}` |
| `system` | instructions that set the role, rules and output format |
| `output_config` | e.g. `{"effort": "low"}` for quick, cheap answers or `"high"` for harder thinking (newer models no longer take `temperature`) |

> **Tip:** check the model list in Anthropic's docs. A small model (like Haiku) is ideal for high-volume classification; a larger one (Sonnet or Opus) for reasoning-heavy tasks.

## System prompts

The `system` prompt tells the model **who it is and how to behave**. It's where most of the quality comes from.

```py-local
response = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=300,
    system=(
        "You are a support assistant for an online bookshop. "
        "Reply in under 80 words, friendly and specific. "
        "If you don't know an order's status, say you'll check; never invent details."
    ),
    messages=[{"role": "user", "content": "Where is my order #4471? It's been 6 days."}],
)
print(next(b.text for b in response.content if b.type == "text"))
```

## Writing good prompts

1. **Be explicit about the task**: "Classify this email into exactly one category."
2. **Give context**: who the users are, what the categories mean.
3. **Show examples** (few-shot) of input and expected output.
4. **Specify the output format** precisely, like JSON with given keys.
5. **Separate data from instructions** with tags like `<email>...</email>`.
6. **Say what to do when unsure**: "If none fit, use `other`."

Prompts are just strings, so build them with Python:

```python
def build_prompt(email_text: str, categories: list[str]) -> str:
    cats = ", ".join(categories)
    return f"""Classify the customer email into exactly one category: {cats}.
If none fit, answer "other".

Examples:
<email>I was charged twice this month</email> → billing
<email>The app crashes when I upload a photo</email> → bug

<email>
{email_text.strip()}
</email>

Answer with only the category name."""

print(build_prompt("  Can I get a refund for my annual plan?  ", ["billing", "bug", "feature_request"]))
```

## Getting structured JSON back

Automations need data, not prose. Ask for JSON, then **parse and validate** it, because a model can occasionally return something unexpected.

```py-local
import json

SYSTEM = """Extract invoice data. Respond with ONLY a JSON object with keys:
"vendor" (string), "invoice_number" (string), "total" (number), "due_date" (YYYY-MM-DD or null)."""

def extract_invoice(text: str) -> dict:
    r = client.messages.create(
        model="claude-sonnet-5-5", max_tokens=300,
        system=SYSTEM, messages=[{"role": "user", "content": text}],
    )
    return parse_json_reply(next(b.text for b in r.content if b.type == "text"))
```

The parsing and checking part is plain Python, so you can run it here:

```python
import json, re

def parse_json_reply(reply: str) -> dict:
    """Pull the JSON object out of a model reply, even if it's wrapped in ```json fences."""
    match = re.search(r"\{.*\}", reply, flags=re.DOTALL)
    if not match:
        raise ValueError("no JSON object in reply")
    return json.loads(match.group())

def validate_invoice(d: dict) -> dict:
    required = {"vendor": str, "invoice_number": str, "total": (int, float)}
    for key, typ in required.items():
        if not isinstance(d.get(key), typ):
            raise ValueError(f"bad or missing field: {key}")
    return d

reply = 'Here you go:\n```json\n{"vendor": "Acme", "invoice_number": "INV-42", "total": 1250.5, "due_date": "2026-12-31"}\n```'
print(validate_invoice(parse_json_reply(reply)))
```

> **Tip:** for guaranteed-valid structure, Claude's API also supports **tool use** with a JSON schema (next lesson) and structured outputs. Either way, validate before you act.

## Multi-turn conversations

The API is **stateless**: it remembers nothing between calls. To have a conversation, send the whole history each time:

```py-local
history = []

def chat(user_text):
    history.append({"role": "user", "content": user_text})
    r = client.messages.create(model="claude-sonnet-5-5", max_tokens=400, messages=history)
    reply = next(b.text for b in r.content if b.type == "text")
    history.append({"role": "assistant", "content": reply})
    return reply

print(chat("My name is Asha and I sell handmade candles."))
print(chat("Suggest three product names for my shop."))   # it remembers via history
```

## Streaming long replies

```py-local
with client.messages.stream(
    model="claude-sonnet-5-5", max_tokens=800,
    messages=[{"role": "user", "content": "Write a short welcome email for new customers."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

## Cost, limits and reliability

| Concern | What to do |
|---|---|
| cost | pricing is per million input and output tokens; use a smaller model for simple tasks, keep prompts tight, and log `response.usage` |
| repeated long instructions | use **prompt caching** for long system prompts and documents you send every time |
| rate limits (429) | the SDK retries automatically; add `max_retries` and process in batches |
| bulk jobs | the **Message Batches API** processes thousands of requests at lower cost |
| wrong answers | clear instructions, examples, validation, and a human review step for important actions |
| privacy | don't send data you're not allowed to share; remove personal details where you can |

Estimating cost is simple maths:

```python
def estimate_cost(input_tokens, output_tokens, price_in_per_m, price_out_per_m):
    return input_tokens / 1e6 * price_in_per_m + output_tokens / 1e6 * price_out_per_m

emails_per_day = 500
cost = estimate_cost(emails_per_day * 600, emails_per_day * 150, price_in_per_m=3, price_out_per_m=15)
print(f"About ${cost:.2f} per day (example prices; check the current price list)")
```

> **In automation:** the winning pattern is **"AI decides, code acts"**. The model returns a category or JSON; your Python code validates it and then does the real action (label the email, update the sheet). Never let unvalidated model output trigger something irreversible.

```exercise
id: llm-apis-1
title: Build a messages payload
Write `make_request(system, history, user_text)` that returns a dict with keys `model` (`"claude-sonnet-5-5"`), `max_tokens` (`500`), `system`, and `messages`: a **new** list made of `history` plus `{"role": "user", "content": user_text}`. Don't modify `history` itself.
---starter
def make_request(system, history, user_text):
    pass

h = [{"role": "user", "content": "Hi"}, {"role": "assistant", "content": "Hello!"}]
print(make_request("Be brief.", h, "What's 2+2?"))
---hint
`"messages": history + [{"role": "user", "content": user_text}]` creates a new list.
---solution
def make_request(system, history, user_text):
    return {
        "model": "claude-sonnet-5-5",
        "max_tokens": 500,
        "system": system,
        "messages": history + [{"role": "user", "content": user_text}],
    }

h = [{"role": "user", "content": "Hi"}, {"role": "assistant", "content": "Hello!"}]
print(make_request("Be brief.", h, "What's 2+2?"))
---tests
_h = [{"role": "user", "content": "Hi"}]
_r = make_request("S", _h, "Q")
assert _r["model"] == "claude-sonnet-5-5" and _r["max_tokens"] == 500 and _r["system"] == "S", "model, max_tokens and system are set"
assert _r["messages"] == [{"role": "user", "content": "Hi"}, {"role": "user", "content": "Q"}], "messages = history + the new user message"
assert _h == [{"role": "user", "content": "Hi"}], "history is not modified"
```

```exercise
id: llm-apis-2
title: Parse a classification reply
Models sometimes add extra words. Write `parse_label(reply, allowed)` that lowercases and strips the reply, returns the **first allowed label that appears in it**, or `"other"` if none does.
---starter
def parse_label(reply, allowed):
    pass

print(parse_label("Category: Billing.", ["billing", "bug", "feature_request"]))
---hint
`text = reply.strip().lower()`, then `for label in allowed: if label in text: return label`.
---solution
def parse_label(reply, allowed):
    text = reply.strip().lower()
    for label in allowed:
        if label in text:
            return label
    return "other"

print(parse_label("Category: Billing.", ["billing", "bug", "feature_request"]))
---tests
_a = ["billing", "bug", "feature_request"]
assert parse_label("billing", _a) == "billing", "an exact label works"
assert parse_label("  Category: BUG\n", _a) == "bug", "extra words and case are handled"
assert parse_label("I think it's a question", _a) == "other", "unknown → other"
```

```quiz
? Why must you send the whole conversation history each time?
+ The API is stateless: it doesn't remember earlier calls
- To make the reply longer
- The API requires at least 10 messages
= Your code keeps the history and sends it with each request.
? Where do rules like "reply in under 80 words" belong?
+ In the system prompt
- In max_tokens
- In the model name
= The system prompt sets role, rules and output format.
? What should happen before acting on a model's JSON output?
+ Parse and validate it in code
- Nothing; models are always right
- Print it twice
= "AI decides, code acts": always validate first.
```
