## What MCP is, and why companies want it

**MCP (Model Context Protocol)** is an open standard, created by Anthropic, for connecting AI applications to tools and data. People call it **"USB-C for AI"**: build one MCP server for your Google Sheet, database or internal API, and *any* MCP-compatible app can use it: Claude Desktop, Claude Code, IDEs, other companies' agents, or your own Python agent.

Before MCP, every AI app needed its own custom integration for every tool. With MCP:

```text
WITHOUT MCP: 4 apps × 5 tools = 20 custom integrations
WITH MCP:    5 MCP servers, and every app can use every one of them
```

For your career, this is a very practical skill: "build an MCP server so our staff can ask Claude about our inventory" is a real, common freelance job.

## The pieces

| Piece | What it is | Example |
|---|---|---|
| **Host** | the AI app the user talks to | Claude Desktop, Claude Code, your own agent |
| **Client** | the connector inside the host, one per server | created by the host for you |
| **Server** | **your program**: offers tools, data and prompts | `phonehub-server.py` |

A server can offer three kinds of things:

| Primitive | Who decides to use it | Example |
|---|---|---|
| **Tools** | the **model** calls them (like Lesson 30) | `add_expense(amount, category)`, `search_orders(customer)` |
| **Resources** | the **app or user** attaches them as context | `notes://shopping-list`, a file, a database schema |
| **Prompts** | the **user** picks them, like templates or slash commands | "Summarise this week's expenses" |

And two ways to connect (**transports**):

| Transport | How | Use for |
|---|---|---|
| **stdio** | the host starts your server as a program on the same computer and talks through stdin/stdout | personal and desktop tools |
| **Streamable HTTP** | your server runs on the web at a URL | shared, team or public servers |

## Under the hood: JSON-RPC messages

MCP messages are plain JSON (JSON-RPC 2.0). When Claude wants to use your server, the conversation looks like this:

```text
client → {"jsonrpc":"2.0","id":1,"method":"initialize", ...}           "hello, which features do you have?"
client → {"jsonrpc":"2.0","id":2,"method":"tools/list"}                  "which tools do you offer?"
server ← {"jsonrpc":"2.0","id":2,"result":{"tools":[{"name":"add_note","description":...,"inputSchema":{...}}]}}
client → {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"add_note","arguments":{"title":"milk"}}}
server ← {"jsonrpc":"2.0","id":3,"result":{"content":[{"type":"text","text":"Saved note 'milk'"}]}}
```

You'll never write this by hand: the SDK does it. But building a tiny version shows you exactly what an MCP server is. First, the clever part: **turning a normal Python function into a tool schema**, using its type hints and docstring. This is what the real SDK does for you:

```python
#! name: schema
import inspect

PY_TO_JSON = {str: "string", int: "integer", float: "number", bool: "boolean", list: "array", dict: "object"}

def tool_schema(func):
    sig = inspect.signature(func)
    props, required = {}, []
    for name, param in sig.parameters.items():
        props[name] = {"type": PY_TO_JSON.get(param.annotation, "string")}
        if param.default is inspect.Parameter.empty:
            required.append(name)
        else:
            props[name]["default"] = param.default
    return {
        "name": func.__name__,
        "description": inspect.getdoc(func) or "",
        "inputSchema": {"type": "object", "properties": props, "required": required},
    }

def add_expense(amount: float, category: str, note: str = "") -> str:
    """Record a business expense. Amount is in LKR."""
    return "ok"

import json
print(json.dumps(tool_schema(add_expense), indent=2))
```

Now a tiny server: it answers `tools/list` and `tools/call` requests:

```python
#! uses: schema
EXPENSES = []

def add_expense(amount: float, category: str, note: str = "") -> str:
    """Record a business expense. Amount is in LKR."""
    EXPENSES.append({"amount": amount, "category": category, "note": note})
    return f"Saved {amount} LKR under {category}. Total entries: {len(EXPENSES)}"

def total_by_category(category: str) -> str:
    """Return the total spent in one category."""
    return f"{sum(e['amount'] for e in EXPENSES if e['category'] == category)} LKR"

TOOLS = {f.__name__: f for f in (add_expense, total_by_category)}

def handle(request):
    rid, method = request.get("id"), request.get("method")
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": rid, "result": {"tools": [tool_schema(f) for f in TOOLS.values()]}}
    if method == "tools/call":
        name, args = request["params"]["name"], request["params"].get("arguments", {})
        if name not in TOOLS:
            return {"jsonrpc": "2.0", "id": rid, "error": {"code": -32602, "message": f"Unknown tool: {name}"}}
        try:
            text = TOOLS[name](**args)
            return {"jsonrpc": "2.0", "id": rid, "result": {"content": [{"type": "text", "text": text}], "isError": False}}
        except Exception as e:     # tool errors go back to the model as text, so it can recover
            return {"jsonrpc": "2.0", "id": rid, "result": {"content": [{"type": "text", "text": f"Error: {e}"}], "isError": True}}
    return {"jsonrpc": "2.0", "id": rid, "error": {"code": -32601, "message": f"Method not found: {method}"}}

print([t["name"] for t in handle({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})["result"]["tools"]])
print(handle({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "add_expense", "arguments": {"amount": 1500, "category": "transport"}}}))
print(handle({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "add_expense", "arguments": {"amount": 2000, "category": "transport"}}}))
print(handle({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "total_by_category", "arguments": {"category": "transport"}}}))
print(handle({"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "add_expense", "arguments": {"amount": 5}}}))
print(handle({"jsonrpc": "2.0", "id": 6, "method": "fly"}))
```

Notice two kinds of errors: a **protocol error** (unknown method or tool → `"error"`) and a **tool error** (the tool ran and failed → a normal result with `isError: True`, so the model can read it and try again).

## Your first real MCP server

### 1. Set up the project

```text
mkdir mcp-notes
cd mcp-notes
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install "mcp[cli]"
```

### 2. Write the server

```py-local
# server.py — a notes server with tools, a resource and a prompt
import json
import logging
from pathlib import Path
from mcp.server.fastmcp import FastMCP

logging.basicConfig(level=logging.INFO)     # logs go to stderr; never print() in a stdio server!
NOTES_FILE = Path(__file__).parent / "notes.json"
mcp = FastMCP("notes")

def load() -> dict:
    return json.loads(NOTES_FILE.read_text(encoding="utf-8")) if NOTES_FILE.exists() else {}

def save(notes: dict) -> None:
    NOTES_FILE.write_text(json.dumps(notes, indent=2, ensure_ascii=False), encoding="utf-8")

@mcp.tool()
def add_note(title: str, text: str) -> str:
    """Save a note under a short title. Overwrites a note with the same title."""
    if not title.strip() or len(title) > 60:
        return "Error: the title must be 1-60 characters."
    notes = load()
    notes[title.strip()] = text
    save(notes)
    logging.info("saved note %s", title)
    return f"Saved note '{title.strip()}'."

@mcp.tool()
def search_notes(query: str) -> str:
    """Find notes whose title or text contains the query (not case-sensitive)."""
    q = query.lower()
    hits = [f"## {t}\n{body}" for t, body in load().items() if q in t.lower() or q in body.lower()]
    return "\n\n".join(hits) if hits else f"No notes match '{query}'."

@mcp.tool()
def list_notes() -> list[str]:
    """List the titles of all saved notes."""
    return sorted(load())

@mcp.resource("notes://{title}")
def read_note(title: str) -> str:
    """The full text of one note."""
    return load().get(title, f"No note called '{title}'.")

@mcp.prompt()
def weekly_review() -> str:
    """Review all notes and suggest what to do this week."""
    return "Read all my notes with list_notes and search_notes, then give me a short, prioritised to-do list for this week."

if __name__ == "__main__":
    mcp.run()          # stdio by default
```

Look how little MCP code there is: the decorators do the JSON-RPC work, and the **type hints + docstrings become the tool schemas** (exactly like the mini version above).

> **Warning:** a stdio server talks to the host through stdout. A stray `print()` corrupts the messages and the connection breaks. Use `logging` (which writes to stderr) for debug output.

### 3. Test it with the MCP Inspector

```text
mcp dev server.py
```

This opens the **MCP Inspector** in your browser (it needs Node.js installed). You can list tools, call them with your own arguments and see the raw JSON: always test here before connecting a real AI app.

### 4. Connect it to Claude Desktop

Open Claude Desktop → **Settings → Developer → Edit Config**. That opens `claude_desktop_config.json` (on Windows it's in `%APPDATA%\Claude\`). Add your server, using **full paths**:

```text
{
  "mcpServers": {
    "notes": {
      "command": "C:\\Users\\you\\mcp-notes\\.venv\\Scripts\\python.exe",
      "args": ["C:\\Users\\you\\mcp-notes\\server.py"]
    }
  }
}
```

Restart Claude Desktop. Now ask: *"Save a note called 'supplier' with the text 'Call Kamal about the new batch on Monday'"*, then *"What notes do I have about suppliers?"*. Claude asks your permission and calls your tools.

### 5. Or connect it to Claude Code

```text
claude mcp add notes -- C:\Users\you\mcp-notes\.venv\Scripts\python.exe C:\Users\you\mcp-notes\server.py
```

## A business server: Google Sheets expenses

A realistic project: shop staff record expenses in a Google Sheet, and the owner asks Claude questions about them. You can sell exactly this to small businesses.

**One-time Google setup:**

1. In Google Cloud Console, create a project and enable the **Google Sheets API**.
2. Create a **service account**, then download its JSON key as `service_account.json` (never commit it to Git: add it to `.gitignore`).
3. Create a sheet with the headers `date | category | amount | note`, and **share** it with the service account's email (it looks like `name@project.iam.gserviceaccount.com`).

```text
pip install "mcp[cli]" gspread python-dotenv
```

```py-local
# sheets_server.py
import os
from collections import defaultdict
from datetime import date
import gspread
from dotenv import load_dotenv
from mcp.server.fastmcp import FastMCP

load_dotenv()
gc = gspread.service_account(filename=os.getenv("GOOGLE_KEY_FILE", "service_account.json"))
sheet = gc.open_by_key(os.environ["EXPENSE_SHEET_ID"]).sheet1     # the long ID in the sheet's URL
CATEGORIES = {"stock", "transport", "rent", "salary", "utilities", "other"}

mcp = FastMCP("shop-expenses")

@mcp.tool()
def add_expense(amount: float, category: str, note: str = "") -> str:
    """Record an expense in LKR. Category must be one of: stock, transport, rent, salary, utilities, other."""
    category = category.lower().strip()
    if category not in CATEGORIES:
        return f"Error: category must be one of {sorted(CATEGORIES)}."
    if not 0 < amount <= 5_000_000:
        return "Error: the amount must be between 0 and 5,000,000 LKR."
    sheet.append_row([date.today().isoformat(), category, amount, note[:200]])
    return f"Added {amount:,.0f} LKR for {category}."

@mcp.tool()
def expense_summary(month: str) -> dict:
    """Total expenses per category for a month given as YYYY-MM, e.g. 2026-12."""
    totals = defaultdict(float)
    for row in sheet.get_all_records():
        if str(row["date"]).startswith(month):
            totals[row["category"]] += float(row["amount"])
    return {"month": month, "total": sum(totals.values()), "by_category": dict(totals)}

@mcp.tool()
def recent_expenses(limit: int = 10) -> list[dict]:
    """The most recent expenses, newest first (at most 50)."""
    rows = sheet.get_all_records()
    return list(reversed(rows))[: max(1, min(limit, 50))]

if __name__ == "__main__":
    mcp.run()
```

Now the owner can ask Claude: *"How much did we spend on transport this month compared with last month?"* and Claude calls `expense_summary` twice and compares.

## Designing great MCP tools

The model only sees your **names, descriptions and schemas**. Treat them like documentation for a new employee:

| Do | Don't |
|---|---|
| clear verb names: `search_orders`, `add_expense` | vague names: `do_it`, `process`, `handle_data` |
| say **when** to use the tool and the units ("amount in LKR") | leave the description empty |
| validate inputs and return helpful error text | crash with a stack trace |
| limit results (`limit` max 50) and summarise big data | return 10,000 rows into the model's context |
| few, focused tools (5–15) | 80 tiny tools that confuse the model |
| separate read tools from write tools | one tool that reads *and* deletes |

## Security: an MCP server is a door into your systems

| Risk | Protection |
|---|---|
| too much power | give the server only the access it needs (a read-only database user if it only reads) |
| leaked secrets | API keys and key files in `.env` / environment variables, never in code or Git |
| path tricks like `../../Windows` | resolve paths and check they stay inside the allowed folder (see the exercise) |
| prompt injection through data | text inside a sheet or file is **data**; risky actions should still need user approval |
| remote servers open to anyone | require authentication (OAuth or tokens) and HTTPS |
| no audit trail | log every tool call with its arguments and result |

> **Warning:** only install MCP servers you trust. A server runs with **your** permissions on your computer.

## Going remote: Streamable HTTP

Change one line to serve over HTTP instead of stdio:

```py-local
if __name__ == "__main__":
    mcp.run(transport="streamable-http")     # serves at http://127.0.0.1:8000/mcp
```

Deploy it like any web app (Lesson 28), behind HTTPS and with authentication. Then a whole team, or another company's agent, can connect.

The **Claude API** can even connect to a remote MCP server for you, with no client code (this is a beta feature; check the docs for the current beta name):

```py-local
import anthropic
client = anthropic.Anthropic()

response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=4000,
    betas=["mcp-client-2025-11-20"],
    mcp_servers=[{"type": "url", "url": "https://mcp.your-shop.example/mcp", "name": "expenses",
                  "authorization_token": "YOUR_TOKEN"}],
    tools=[{"type": "mcp_toolset", "mcp_server_name": "expenses"}],
    messages=[{"role": "user", "content": "What did we spend on stock this month?"}],
)
print(next(b.text for b in response.content if b.type == "text"))
```

## Using an MCP server from your own Python code

Your own agents can be MCP **clients** too. This connects to the notes server, lists its tools and calls one:

```py-local
import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    params = StdioServerParameters(command="python", args=["server.py"])
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])
            result = await session.call_tool("add_note", {"title": "test", "text": "Hello from my client"})
            print(result.content[0].text)

asyncio.run(main())
```

To give those tools to Claude in an agent loop, the Anthropic SDK has MCP helpers (`pip install "anthropic[mcp]"`) that convert MCP tools into Claude tools for its **tool runner**, which runs the Lesson 30 loop for you.

## Project ideas for your portfolio

| Server | Tools |
|---|---|
| Shop inventory | `search_products`, `low_stock_report`, `update_stock` (with approval) |
| Clinic appointments | `free_slots(date)`, `book(patient, slot)`, `cancel(booking_id)` |
| School results | `student_marks(id)`, `class_average(subject)` (read-only) |
| Personal finance | read a bank CSV export: `spend_by_category`, `monthly_trend` |
| Company docs | `search_docs` using your RAG code from Lesson 31 |

```exercise
id: mcp-server-1
title: Build a tool schema from a function
Write `tool_schema(func)` that returns `{"name": ..., "description": ..., "inputSchema": {"type": "object", "properties": ..., "required": [...]}}`. Use the function's name, its docstring (`inspect.getdoc`, or `""` if missing), and for each parameter a property `{"type": T}` where T comes from `TYPES` (use `"string"` for anything not in `TYPES`). Parameters without a default value go in `required`, in order.
---starter
import inspect

TYPES = {str: "string", int: "integer", float: "number", bool: "boolean"}

def tool_schema(func):
    pass

def book(patient: str, slot: int, urgent: bool = False):
    """Book an appointment slot for a patient."""

print(tool_schema(book))
---hint
Loop over `inspect.signature(func).parameters.items()`. A parameter has no default when `param.default is inspect.Parameter.empty`.
---solution
import inspect

TYPES = {str: "string", int: "integer", float: "number", bool: "boolean"}

def tool_schema(func):
    props, required = {}, []
    for name, param in inspect.signature(func).parameters.items():
        props[name] = {"type": TYPES.get(param.annotation, "string")}
        if param.default is inspect.Parameter.empty:
            required.append(name)
    return {"name": func.__name__, "description": inspect.getdoc(func) or "",
            "inputSchema": {"type": "object", "properties": props, "required": required}}

def book(patient: str, slot: int, urgent: bool = False):
    """Book an appointment slot for a patient."""

print(tool_schema(book))
---tests
def _book(patient: str, slot: int, urgent: bool = False):
    """Book an appointment slot for a patient."""
_s = tool_schema(_book)
assert _s["name"] == "_book" and _s["description"] == "Book an appointment slot for a patient.", "name and docstring are used"
assert _s["inputSchema"]["properties"] == {"patient": {"type": "string"}, "slot": {"type": "integer"}, "urgent": {"type": "boolean"}}, "types come from the hints"
assert _s["inputSchema"]["required"] == ["patient", "slot"], "only parameters without defaults are required"
def _nodoc(x, y: float = 1.0): pass
_n = tool_schema(_nodoc)
assert _n["description"] == "" and _n["inputSchema"]["properties"]["x"] == {"type": "string"} and _n["inputSchema"]["properties"]["y"] == {"type": "number"}, "no docstring gives '' and no hint gives string"
```

```exercise
id: mcp-server-2
title: Answer JSON-RPC requests
Write `handle(request, tools)`. `tools` maps names to functions. For `"tools/list"` return `{"jsonrpc": "2.0", "id": <id>, "result": {"tools": <sorted list of tool names>}}`. For `"tools/call"` run `tools[name](**arguments)` and return a result `{"content": [{"type": "text", "text": str(output)}], "isError": False}`; if the tool raises, return the same shape with text `"Error: <message>"` and `"isError": True`. An unknown tool returns `"error": {"code": -32602, ...}` and an unknown method `"error": {"code": -32601, ...}` (any message).
---starter
def handle(request, tools):
    pass

tools = {"add": lambda a, b: a + b}
print(handle({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 2, "b": 3}}}, tools))
---hint
Build `base = {"jsonrpc": "2.0", "id": request.get("id")}` and return `{**base, "result": ...}` or `{**base, "error": ...}`.
---solution
def handle(request, tools):
    base = {"jsonrpc": "2.0", "id": request.get("id")}
    method = request.get("method")
    if method == "tools/list":
        return {**base, "result": {"tools": sorted(tools)}}
    if method == "tools/call":
        params = request.get("params", {})
        name = params.get("name")
        if name not in tools:
            return {**base, "error": {"code": -32602, "message": f"Unknown tool: {name}"}}
        try:
            out = tools[name](**params.get("arguments", {}))
            return {**base, "result": {"content": [{"type": "text", "text": str(out)}], "isError": False}}
        except Exception as e:
            return {**base, "result": {"content": [{"type": "text", "text": f"Error: {e}"}], "isError": True}}
    return {**base, "error": {"code": -32601, "message": f"Method not found: {method}"}}

tools = {"add": lambda a, b: a + b}
print(handle({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 2, "b": 3}}}, tools))
---tests
_t = {"add": lambda a, b: a + b, "div": lambda a, b: a / b}
assert handle({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, _t) == {"jsonrpc": "2.0", "id": 1, "result": {"tools": ["add", "div"]}}, "tools/list returns sorted names"
assert handle({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 2, "b": 3}}}, _t)["result"] == {"content": [{"type": "text", "text": "5"}], "isError": False}, "a successful call returns the text"
_e = handle({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "div", "arguments": {"a": 1, "b": 0}}}, _t)
assert _e["result"]["isError"] is True and _e["result"]["content"][0]["text"].startswith("Error:"), "a failing tool returns isError True"
assert handle({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "fly"}}, _t)["error"]["code"] == -32602, "unknown tool gives -32602"
assert handle({"jsonrpc": "2.0", "id": 5, "method": "dance"}, _t)["error"]["code"] == -32601, "unknown method gives -32601"
assert handle({"jsonrpc": "2.0", "id": 9, "method": "dance"}, _t)["id"] == 9, "the reply keeps the request id"
```

```exercise
id: mcp-server-3
title: Block path tricks
An MCP file server must only read files inside its `base` folder. Write `safe_path(base, user_path)`: join them, resolve the result to a clean absolute path, and return it as a string if it's inside `base` (or equal to it). Otherwise raise `PermissionError`. Use `pathlib.PurePosixPath` and `posixpath.normpath` so it behaves the same on every computer.
---starter
import posixpath
from pathlib import PurePosixPath

def safe_path(base, user_path):
    pass

print(safe_path("/srv/notes", "shop/list.txt"))
---hint
`full = posixpath.normpath(posixpath.join(base, user_path))`. Then check `full == base or full.startswith(base.rstrip("/") + "/")`. Note that `join` with an absolute user path like `/etc/passwd` ignores `base`, and the check catches that too.
---solution
import posixpath
from pathlib import PurePosixPath

def safe_path(base, user_path):
    base = posixpath.normpath(base)
    full = posixpath.normpath(posixpath.join(base, user_path))
    if full == base or full.startswith(base.rstrip("/") + "/"):
        return str(PurePosixPath(full))
    raise PermissionError(f"{user_path} is outside the allowed folder")

print(safe_path("/srv/notes", "shop/list.txt"))
---tests
assert safe_path("/srv/notes", "shop/list.txt") == "/srv/notes/shop/list.txt", "a normal path is allowed"
assert safe_path("/srv/notes", "a/../b.txt") == "/srv/notes/b.txt", "'..' that stays inside is fine"
for _bad in ["../secret.txt", "../../etc/passwd", "/etc/passwd", "shop/../../x"]:
    try:
        safe_path("/srv/notes", _bad)
        assert False, f"{_bad} must be blocked"
    except PermissionError:
        pass
try:
    safe_path("/srv/notes", "../notes-backup/x.txt")
    assert False, "a sibling folder that starts with the same name must be blocked"
except PermissionError:
    pass
```

```quiz
? What does an MCP server offer to AI apps?
+ Tools, resources and prompts
- Only a chat window
- A new language model
= Tools are called by the model, resources attached as context, prompts picked by the user.
? Why must you not use print() in a stdio MCP server?
+ stdout carries the protocol messages, so extra text breaks the connection
- print() is too slow
- MCP servers have no stdout
= Use logging, which writes to stderr.
? In FastMCP, where does a tool's input schema come from?
- You must write the JSON schema by hand
+ The function's type hints, and its docstring becomes the description
- The model guesses it
= Good hints and docstrings make good tools.
? A tool runs but fails (for example, a wrong category). What should it return?
+ A normal result with a helpful error message, so the model can fix the call
- Crash the server
- An empty string
= Tool errors go back as readable text with isError set; protocol errors are for unknown methods.
? Which transport do you use to share one MCP server with a whole team?
- stdio
+ Streamable HTTP, with HTTPS and authentication
- Email
= stdio is for local programs; HTTP servers can be reached by many clients.
```
