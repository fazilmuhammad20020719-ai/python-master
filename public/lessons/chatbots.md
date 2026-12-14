## What a chatbot really is

Chatbots are the most common AI job request: support bots for shops, FAQ bots for schools and clinics, internal helpers for staff. Under the hood every chatbot is the same small machine:

```text
loop:
    1. read the user's message
    2. add it to the HISTORY
    3. send SYSTEM PROMPT + HISTORY to the model
    4. add the model's reply to the HISTORY
    5. show the reply
```

The most important fact: **the API is stateless**. Claude does not remember the last message. *Your code* keeps the history and sends the whole conversation every time. That's what makes the bot "remember".

## The core loop (runs here with a fake model)

```python
#! input: Hi, I'm Fazil|What's my name?|bye
def fake_model(system, history):
    """Stands in for Claude so you can watch the history grow."""
    last = history[-1]["content"].lower()
    if "my name" in last:
        for m in history:
            if m["role"] == "user" and "i'm" in m["content"].lower():
                return "You told me your name is " + m["content"].split("I'm")[-1].strip() + "."
        return "I don't know your name yet."
    return "Nice to meet you! How can I help?"

SYSTEM = "You are a friendly assistant."
history = []

while True:
    text = input("You: ")
    if text.lower() in ("bye", "quit", "exit"):
        print("Bot: Goodbye!")
        break
    history.append({"role": "user", "content": text})
    reply = fake_model(SYSTEM, history)
    history.append({"role": "assistant", "content": reply})
    print("Bot:", reply)
    print(f"   (history now has {len(history)} messages)")
```

The bot "remembers" the name only because the first message is still in `history`.

## The real thing: a terminal chatbot with Claude

```py-local
import anthropic
from dotenv import load_dotenv

load_dotenv()
client = anthropic.Anthropic()

SYSTEM = """You are Nila, the support assistant for PhoneHub, an online phone shop.
- Be friendly and brief: 1-3 sentences, because customers read on their phones.
- Delivery takes 2-4 working days. Returns are accepted within 14 days.
- If you don't know something, say so and offer to connect them to a human."""

history = []
print("Chat with Nila (type 'quit' to stop)")
while True:
    text = input("You: ").strip()
    if text.lower() in ("quit", "exit"):
        break
    if not text:
        continue
    history.append({"role": "user", "content": text})

    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1000,
        system=SYSTEM,
        output_config={"effort": "low"},     # chat replies rarely need deep thinking
        messages=history,
    )
    reply = next(b.text for b in response.content if b.type == "text")
    history.append({"role": "assistant", "content": reply})
    print("Nila:", reply)
```

## Streaming: show the reply as it's written

Waiting 5 seconds for a whole reply feels slow. **Streaming** prints words as they arrive, like ChatGPT and Claude.ai do:

```py-local
def ask_streaming(history):
    with client.messages.stream(
        model="claude-opus-5-5",
        max_tokens=1000,
        system=SYSTEM,
        output_config={"effort": "low"},
        messages=history,
    ) as stream:
        print("Nila: ", end="", flush=True)
        for text in stream.text_stream:
            print(text, end="", flush=True)
        print()
        final = stream.get_final_message()
    return next(b.text for b in final.content if b.type == "text")
```

Use it in place of `client.messages.create(...)` in the loop above.

## Designing the bot's personality and rules

The system prompt is the bot's job description. A good one for a business bot covers:

| Section | Example |
|---|---|
| Identity | "You are Nila, the assistant for PhoneHub." |
| Audience | "Customers are mostly in Sri Lanka and India; many write in Tamil or English. Reply in their language." |
| Knowledge | opening hours, prices, policies (or retrieved with RAG, Lesson 31) |
| Style | length, tone, emojis or not, formatting (chat apps don't show markdown) |
| Boundaries | "Only help with PhoneHub topics. Politely decline anything else." |
| Escalation | "If the customer is angry, mentions a legal issue, or asks for a refund, say a human will contact them and output HANDOFF." |
| Honesty | "Never invent order details, prices or policies." |

```python
def make_system_prompt(shop, assistant, facts, language_note):
    fact_lines = "\n".join(f"- {k}: {v}" for k, v in facts.items())
    return f"""You are {assistant}, the customer assistant for {shop}.
{language_note}

Facts you may use (never invent others):
{fact_lines}

Style: 1-3 short sentences. Plain text, no markdown, because replies are shown in a chat app.
If you can't help, or the customer asks for a refund or is upset, say a human will follow up and end your reply with HANDOFF."""

print(make_system_prompt(
    "PhoneHub", "Nila",
    {"Opening hours": "9am-8pm, Mon-Sat", "Delivery": "2-4 working days", "Returns": "within 14 days"},
    "Reply in the same language the customer writes in (English or Tamil).",
))
```

## Memory: what to do when the history gets long

Every turn you resend the whole history, so long chats get **slower and more expensive**, and eventually hit the context limit. Three strategies:

| Strategy | How | Good for |
|---|---|---|
| **Sliding window** | keep only the last N messages | simple support bots |
| **Summary** | replace old messages with a short summary written by the model | long coaching or tutoring chats |
| **Long-term facts** | save key facts (name, preferences, order IDs) in a database and add them to the system prompt | bots used again over days or weeks |

One rule when trimming: the messages list must **start with a user message**, and user and assistant turns should alternate.

```python
def trim_history(history, max_messages):
    """Keep the newest messages, but always start on a user turn."""
    recent = history[-max_messages:]
    while recent and recent[0]["role"] != "user":
        recent = recent[1:]
    return recent

history = []
for i in range(1, 6):
    history.append({"role": "user", "content": f"question {i}"})
    history.append({"role": "assistant", "content": f"answer {i}"})

for m in trim_history(history, 5):
    print(m)
```

A **summary** keeps the important facts from old turns:

```python
def compress(history, keep_last, summarise):
    if len(history) <= keep_last:
        return history
    old, recent = history[:-keep_last], history[-keep_last:]
    summary = summarise(old)          # in real code: one cheap model call
    return [{"role": "user", "content": f"<summary_of_earlier_chat>{summary}</summary_of_earlier_chat>"},
            {"role": "assistant", "content": "Thanks, I have the context."}] + recent

fake_summary = lambda msgs: f"{len(msgs)} earlier messages. Customer is Fazil, asking about order 4471."
long_chat = [{"role": "user" if i % 2 == 0 else "assistant", "content": f"msg {i}"} for i in range(10)]
for m in compress(long_chat, 4, fake_summary):
    print(m["role"], "→", m["content"])
```

> **Tip:** for very long conversations Claude's API also has **prompt caching** (cheaper repeated history) and **compaction** (the API summarises old context for you). Start with a sliding window; add those when you have real traffic.

## Long-term memory per user

Save a small profile per user and add it to the system prompt:

```python
import json

PROFILES = {}    # in real code: a JSON file, SQLite or a database

def remember(user_id, key, value):
    PROFILES.setdefault(user_id, {})[key] = value

def system_for(user_id, base_prompt):
    profile = PROFILES.get(user_id)
    if not profile:
        return base_prompt
    return base_prompt + "\n\nWhat you know about this customer:\n" + json.dumps(profile, indent=2)

remember("tg:5521", "name", "Fazil")
remember("tg:5521", "last_order", "4471")
print(system_for("tg:5521", "You are Nila, PhoneHub's assistant."))
```

## Many users at once: sessions

A website or Telegram bot talks to many people at the same time. Each needs **their own history**, stored under a session ID (a browser cookie, or the Telegram chat ID):

```python
class ChatSessions:
    def __init__(self, max_messages=20):
        self.sessions = {}
        self.max_messages = max_messages

    def history(self, session_id):
        return self.sessions.setdefault(session_id, [])

    def add(self, session_id, role, content):
        h = self.history(session_id)
        h.append({"role": role, "content": content})
        self.sessions[session_id] = h[-self.max_messages:]

    def reset(self, session_id):
        self.sessions.pop(session_id, None)

store = ChatSessions()
store.add("alice", "user", "Hi")
store.add("bob", "user", "Hello")
store.add("alice", "assistant", "Hi Alice!")
print("alice:", store.history("alice"))
print("bob:  ", store.history("bob"))
```

## A website chatbot: FastAPI backend

Your API key must **never** be in the browser. The browser talks to *your* server; your server talks to Claude.

```py-local
# chat_server.py   run with:  uvicorn chat_server:app --reload
import anthropic
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()
client = anthropic.Anthropic()
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["https://your-site.com"], allow_methods=["POST"], allow_headers=["*"])

SYSTEM = "You are Nila, PhoneHub's assistant. Be brief and friendly."
SESSIONS: dict[str, list] = {}          # use Redis or a database in production

class ChatIn(BaseModel):
    session_id: str
    message: str

@app.post("/chat")
def chat(body: ChatIn):
    history = SESSIONS.setdefault(body.session_id, [])
    history.append({"role": "user", "content": body.message[:2000]})   # limit input size
    response = client.messages.create(
        model="claude-opus-5-5", max_tokens=800, system=SYSTEM,
        output_config={"effort": "low"}, messages=history[-20:],
    )
    reply = next((b.text for b in response.content if b.type == "text"), "Sorry, I can't help with that.")
    history.append({"role": "assistant", "content": reply})
    return {"reply": reply, "handoff": "HANDOFF" in reply}
```

And the browser side is one `fetch` call:

```text
const res = await fetch("https://your-api.com/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ session_id: mySessionId, message: text }),
});
const { reply } = await res.json();
```

## A Telegram chatbot

The same brain, a different front door. This bot uses long polling (no server or webhook needed), so you can run it on your own PC:

```py-local
import os, requests, anthropic
from dotenv import load_dotenv

load_dotenv()
TOKEN = os.getenv("TELEGRAM_TOKEN")
API = f"https://api.telegram.org/bot{TOKEN}"
client = anthropic.Anthropic()
SYSTEM = "You are Nila, PhoneHub's assistant. Reply in plain text, 1-3 sentences."
sessions = {}

def answer(chat_id, text):
    history = sessions.setdefault(chat_id, [])
    history.append({"role": "user", "content": text})
    r = client.messages.create(model="claude-opus-5-5", max_tokens=600, system=SYSTEM,
                               output_config={"effort": "low"}, messages=history[-20:])
    reply = next((b.text for b in r.content if b.type == "text"), "Sorry, please try again.")
    history.append({"role": "assistant", "content": reply})
    return reply

offset = 0
print("Bot running. Press Ctrl+C to stop.")
while True:
    updates = requests.get(f"{API}/getUpdates", params={"offset": offset, "timeout": 30}, timeout=40).json()
    for u in updates.get("result", []):
        offset = u["update_id"] + 1
        msg = u.get("message") or {}
        if "text" not in msg:
            continue
        chat_id = msg["chat"]["id"]
        if msg["text"] == "/start":
            sessions.pop(chat_id, None)
            reply = "Hi! I'm Nila from PhoneHub. How can I help?"
        else:
            reply = answer(chat_id, msg["text"])
        requests.post(f"{API}/sendMessage", json={"chat_id": chat_id, "text": reply}, timeout=10)
```

> **Note:** **WhatsApp** bots work the same way, but through the WhatsApp Business Cloud API from Meta: you need a business account, and messages arrive at your **webhook** (a FastAPI endpoint like the one above, Lesson 28) instead of polling.

## Handing off to a human

Good bots know their limits. Detect hand-off moments in **your code**, not only in the prompt:

```python
HANDOFF_WORDS = ("refund", "lawyer", "complaint", "manager", "cancel my account")

def needs_human(user_text, bot_reply):
    t = user_text.lower()
    if any(w in t for w in HANDOFF_WORDS):
        return True
    if "HANDOFF" in bot_reply:
        return True
    return t.count("!") >= 3          # a very rough "angry customer" signal

tests = [("Where is my order?", "It ships tomorrow."),
         ("I want a REFUND now!!!", "A human will help."),
         ("Can I pay by card?", "Yes. HANDOFF")]
for user, bot in tests:
    print(f"{user!r:32} → human needed: {needs_human(user, bot)}")
```

When it returns `True`: save the conversation, notify staff (email, Telegram alert), and tell the customer when to expect a reply.

## Production checklist

| Area | What to do |
|---|---|
| **Safety** | API key only on the server; limit message length; rate-limit each user |
| **Refusals** | if `response.stop_reason == "refusal"`, show a polite fallback message instead of an empty reply |
| **Errors** | catch `anthropic.APIError`; the SDK already retries temporary failures; show "please try again" |
| **Cost** | `effort: "low"` for chat; trim history; log `response.usage` per conversation |
| **Privacy** | tell users they're talking to an AI; don't store more personal data than you need |
| **Quality** | save real conversations (with consent), turn bad ones into eval cases (Lesson 33) |
| **Hand-off** | always give a way to reach a human |

> **Tip:** with Claude's newest models you can also turn on **server-side fallbacks**: if a request is declined, the API retries on another model for you. It's a beta option (`betas=["server-side-fallback-2026-07-01"]`, `fallbacks="default"` on `client.beta.messages.create`). Check Anthropic's docs before you use it.

```exercise
id: chatbots-1
title: Trim the history safely
Write `trim_history(history, max_messages)`. Keep at most the last `max_messages` messages, then drop messages from the front until the first one has `role == "user"`. If `max_messages` is 0 or less, return an empty list.
---starter
def trim_history(history, max_messages):
    pass

h = [{"role": "user", "content": "q1"}, {"role": "assistant", "content": "a1"},
     {"role": "user", "content": "q2"}, {"role": "assistant", "content": "a2"}]
print(trim_history(h, 3))
---hint
`if max_messages <= 0: return []`, then `recent = history[-max_messages:]` and a while loop that removes `recent[0]` while it isn't a user message.
---solution
def trim_history(history, max_messages):
    if max_messages <= 0:
        return []
    recent = history[-max_messages:]
    while recent and recent[0]["role"] != "user":
        recent = recent[1:]
    return recent

h = [{"role": "user", "content": "q1"}, {"role": "assistant", "content": "a1"},
     {"role": "user", "content": "q2"}, {"role": "assistant", "content": "a2"}]
print(trim_history(h, 3))
---tests
_h = [{"role": "user", "content": "q1"}, {"role": "assistant", "content": "a1"}, {"role": "user", "content": "q2"}, {"role": "assistant", "content": "a2"}]
assert trim_history(_h, 3) == _h[2:], "the last 3 start with an assistant message, so it's dropped"
assert trim_history(_h, 4) == _h, "everything fits"
assert trim_history(_h, 10) == _h, "a bigger limit keeps everything"
assert trim_history(_h, 0) == [], "0 gives an empty list"
assert trim_history(_h, 1) == [], "the last message alone is an assistant message, so nothing is left"
assert trim_history(_h, 4) is not None and len(_h) == 4, "the original list must not be changed"
```

```exercise
id: chatbots-2
title: A session store for many users
Complete the class `Sessions`. `add(sid, role, content)` appends a message dict to that session's history and keeps only the newest `limit` messages. `get(sid)` returns that session's list (an empty list for a new session). `reset(sid)` removes the session (no error if it doesn't exist). `count()` returns how many sessions exist.
---starter
class Sessions:
    def __init__(self, limit=4):
        self.limit = limit
        self.data = {}

    def add(self, sid, role, content):
        pass

    def get(self, sid):
        pass

    def reset(self, sid):
        pass

    def count(self):
        pass

s = Sessions(limit=2)
s.add("a", "user", "hi")
s.add("a", "assistant", "hello")
s.add("a", "user", "bye")
print(s.get("a"), s.count())
---hint
`h = self.data.setdefault(sid, [])`, append, then `self.data[sid] = h[-self.limit:]`. For reset use `self.data.pop(sid, None)`.
---solution
class Sessions:
    def __init__(self, limit=4):
        self.limit = limit
        self.data = {}

    def add(self, sid, role, content):
        h = self.data.setdefault(sid, [])
        h.append({"role": role, "content": content})
        self.data[sid] = h[-self.limit:]

    def get(self, sid):
        return self.data.get(sid, [])

    def reset(self, sid):
        self.data.pop(sid, None)

    def count(self):
        return len(self.data)

s = Sessions(limit=2)
s.add("a", "user", "hi")
s.add("a", "assistant", "hello")
s.add("a", "user", "bye")
print(s.get("a"), s.count())
---tests
_s = Sessions(limit=2)
_s.add("a", "user", "hi"); _s.add("a", "assistant", "hello"); _s.add("a", "user", "bye")
assert _s.get("a") == [{"role": "assistant", "content": "hello"}, {"role": "user", "content": "bye"}], "only the newest 2 are kept"
_s.add("b", "user", "yo")
assert _s.count() == 2 and _s.get("b") == [{"role": "user", "content": "yo"}], "sessions are separate"
assert _s.get("zzz") == [], "an unknown session gives an empty list"
_s.reset("a"); _s.reset("nobody")
assert _s.count() == 1 and _s.get("a") == [], "reset removes a session and ignores unknown ones"
```

```quiz
? How does a chatbot "remember" earlier messages?
- Claude stores the conversation on its servers
+ Your code sends the whole history with every request
- The system prompt remembers it automatically
= The Messages API is stateless; the history is your job.
? Why must the API key stay on your server and not in the website's JavaScript?
+ Anyone could read it from the browser and use your account
- JavaScript can't send HTTP requests
- The key only works from Python
= Browser code is public. The browser calls your server, which calls Claude.
? A chat gets very long. What is the simplest fix?
+ Keep a sliding window of the newest messages
- Delete the system prompt
- Switch to a new API key
= Start with a sliding window, then add summaries or caching if needed.
? After trimming, what must the first message in the list be?
- An assistant message
+ A user message
- A system message
= Conversations start with the user, and roles alternate.
? What should a support bot do when a customer asks for a refund it can't approve?
+ Hand off to a human and tell the customer when to expect a reply
- Promise the refund to keep them happy
- Ignore the request
= Bots shouldn't make promises they can't keep; hand-offs build trust.
```
