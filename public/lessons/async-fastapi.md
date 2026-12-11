## Why async?

Most automation time is spent **waiting**: for APIs, databases, files. Normal code waits for each call to finish before starting the next. **Async** code starts many waits at once and handles each as it finishes.

| 10 API calls, 1 second each | Time |
|---|---|
| one after another | about 10 s |
| async, all at once | about 1 s |

## async and await

- `async def` defines a **coroutine**: a function that can pause.
- `await` pauses it until a slow operation finishes, letting other work run meanwhile.
- `asyncio.gather(...)` runs several coroutines at the same time.

On your PC, start the program with `asyncio.run(main())`. On this site the page already runs an event loop, so you can `await main()` directly at the top level:

```python
import asyncio, time

async def fetch(name, seconds):
    print(f"start {name}")
    await asyncio.sleep(seconds)      # pretend this is a network call
    print(f"done {name}")
    return f"{name}: {seconds}s"

async def main():
    t = time.perf_counter()
    results = await asyncio.gather(fetch("orders", 1), fetch("users", 1), fetch("stock", 1))
    print(results, f"in {time.perf_counter() - t:.1f}s")

await main()          # on your PC: asyncio.run(main())
```

> **Common mistake:** calling `time.sleep()` or `requests.get()` inside async code. They **block** everything. Use `await asyncio.sleep()` and an async HTTP client like **httpx**.

### Async HTTP with httpx

```py-local
import asyncio, httpx

URLS = [f"https://jsonplaceholder.typicode.com/posts/{i}" for i in range(1, 11)]

async def main():
    async with httpx.AsyncClient(timeout=10) as client:
        responses = await asyncio.gather(*(client.get(u) for u in URLS))
    for r in responses:
        print(r.status_code, r.json()["title"][:40])

asyncio.run(main())
```

### Limiting concurrency

Don't fire 1,000 requests at once. A **semaphore** caps how many run together:

```python
import asyncio

async def work(i, sem):
    async with sem:                   # at most 3 inside at a time
        await asyncio.sleep(0.2)
        return i * i

async def main():
    sem = asyncio.Semaphore(3)
    print(await asyncio.gather(*(work(i, sem) for i in range(10))))

await main()
```

## FastAPI: build your own API

So far you've **called** APIs. With **FastAPI** you **build** them, so other apps, no-code tools like n8n or Zapier, and webhooks can call your Python code.

```powershell
pip install "fastapi[standard]"
```

```py-local
# main.py
from fastapi import FastAPI

app = FastAPI(title="Automation API")

@app.get("/")
def home():
    return {"status": "running"}

@app.get("/hello/{name}")
def hello(name: str, excited: bool = False):
    return {"message": f"Hello {name}{'!' if excited else '.'}"}
```

```powershell
fastapi dev main.py
```

Then open:

- `http://127.0.0.1:8000/hello/Asha?excited=true` to see the JSON response
- `http://127.0.0.1:8000/docs` for **automatic interactive docs**, where you can test every endpoint

| Part | Meaning |
|---|---|
| `@app.get("/path")` | handle GET requests to that path |
| `{name}` in the path | a **path parameter**, passed to the function |
| other function arguments | **query parameters** (`?excited=true`) |
| return a dict | FastAPI sends it as JSON |
| type hints | FastAPI **validates** and converts input for you |

## Request bodies with Pydantic

For POST requests, describe the JSON you expect with a **Pydantic model**. Bad input is rejected automatically with a clear 422 error.

```py-local
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr

app = FastAPI()
TICKETS = []

class TicketIn(BaseModel):
    email: EmailStr
    subject: str
    priority: int = 3

@app.post("/tickets", status_code=201)
def create_ticket(t: TicketIn):
    if t.priority not in range(1, 6):
        raise HTTPException(status_code=400, detail="priority must be 1-5")
    ticket = {"id": len(TICKETS) + 1, **t.model_dump()}
    TICKETS.append(ticket)
    return ticket

@app.get("/tickets/{ticket_id}")
def get_ticket(ticket_id: int):
    for t in TICKETS:
        if t["id"] == ticket_id:
            return t
    raise HTTPException(status_code=404, detail="ticket not found")
```

The same validation idea, runnable here with a dataclass:

```python
from dataclasses import dataclass

@dataclass
class TicketIn:
    email: str
    subject: str
    priority: int = 3
    def __post_init__(self):
        if "@" not in self.email:
            raise ValueError("invalid email")
        if not 1 <= self.priority <= 5:
            raise ValueError("priority must be 1-5")

print(TicketIn("asha@x.com", "Login issue", 2))
try:
    TicketIn("not-an-email", "Help")
except ValueError as e:
    print("422:", e)
```

## Webhooks: let other apps call you

A **webhook** is the reverse of an API call: when something happens (a payment, a form submission, a new email), the other service **POSTs** JSON to **your** URL.

```py-local
import hmac, hashlib, os
from fastapi import FastAPI, Request, HTTPException

app = FastAPI()
SECRET = os.getenv("WEBHOOK_SECRET", "").encode()

@app.post("/webhooks/form")
async def form_submitted(request: Request):
    body = await request.body()
    signature = request.headers.get("X-Signature", "")
    expected = hmac.new(SECRET, body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=401, detail="bad signature")
    data = await request.json()
    print("New lead:", data.get("email"))
    return {"received": True}
```

> **Warning:** anyone on the internet can POST to a public URL. Always **verify the signature** the provider sends, as above, and respond quickly. Do slow work in the background.

To test webhooks on your laptop, expose it temporarily with a tunnel such as **ngrok** (`ngrok http 8000`).

## Deploying

| Option | Good for |
|---|---|
| Render, Railway, Fly.io | quick deploys from GitHub, free or cheap tiers |
| A VPS (DigitalOcean, Hetzner) with Docker | full control, runs n8n too |
| AWS Lambda / Google Cloud Run | pay-per-request, scales to zero |

A minimal **Dockerfile** for a FastAPI app:

```text
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

```exercise
id: async-fastapi-1
title: Fetch concurrently
Complete `fetch_all(ids)` so it calls `fake_fetch` for every id **concurrently** using `asyncio.gather`, and returns the list of results in the same order as `ids`.
---starter
import asyncio

async def fake_fetch(i):
    await asyncio.sleep(0.1)
    return {"id": i, "ok": True}

async def fetch_all(ids):
    pass

results = await fetch_all([1, 2, 3])
print(results)
---hint
`return await asyncio.gather(*(fake_fetch(i) for i in ids))` (note the `*` to spread the coroutines).
---solution
import asyncio

async def fake_fetch(i):
    await asyncio.sleep(0.1)
    return {"id": i, "ok": True}

async def fetch_all(ids):
    return list(await asyncio.gather(*(fake_fetch(i) for i in ids)))

results = await fetch_all([1, 2, 3])
print(results)
---tests
assert results == [{"id": 1, "ok": True}, {"id": 2, "ok": True}, {"id": 3, "ok": True}], "returns one result per id, in order"
```

```exercise
id: async-fastapi-2
title: Validate a webhook payload
Write `handle_webhook(payload)` (a dict) that returns `(400, "missing email")` if `email` is missing or empty, `(400, "bad amount")` if `amount` isn't a positive number, and otherwise `(200, f"thanks {email}")`.
---starter
def handle_webhook(payload):
    pass

print(handle_webhook({"email": "a@x.com", "amount": 50}))
---hint
Use `payload.get("email")`. For the amount, `isinstance(amt, (int, float)) and amt > 0`.
---solution
def handle_webhook(payload):
    email = payload.get("email")
    if not email:
        return (400, "missing email")
    amt = payload.get("amount")
    if not isinstance(amt, (int, float)) or isinstance(amt, bool) or amt <= 0:
        return (400, "bad amount")
    return (200, f"thanks {email}")

print(handle_webhook({"email": "a@x.com", "amount": 50}))
---tests
assert handle_webhook({"email": "a@x.com", "amount": 50}) == (200, "thanks a@x.com"), "a valid payload gets 200"
assert handle_webhook({"amount": 5}) == (400, "missing email"), "a missing email gets 400"
assert handle_webhook({"email": "a@x.com", "amount": "5"}) == (400, "bad amount"), "a string amount gets 400"
assert handle_webhook({"email": "a@x.com", "amount": -1}) == (400, "bad amount"), "a negative amount gets 400"
```

```quiz
? What does `await` do?
+ Pauses this coroutine until the slow operation finishes, letting others run
- Makes the code run on a new computer
- Waits forever
= It hands control back to the event loop while waiting.
? Where do you see FastAPI's automatic interactive docs?
+ /docs
- /help
- /swagger.txt
= FastAPI generates OpenAPI docs at /docs.
? Why verify a webhook's signature?
+ To be sure the request really came from the provider
- To make it faster
- FastAPI requires it
= Public URLs can be called by anyone.
```
