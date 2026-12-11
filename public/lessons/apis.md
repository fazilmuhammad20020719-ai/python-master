## What is an API?

An **API** (Application Programming Interface) lets programs talk to other programs over the internet. Weather services, Gmail, Slack, Stripe, Google Sheets and Claude all have APIs. As an automation engineer, **calling APIs is your core skill**.

Your program sends an HTTP **request**; the server sends back a **response**, usually JSON.

```text
YOUR SCRIPT  ──  GET https://api.example.com/users/42  ──▶  SERVER
             ◀──  200 OK  {"id": 42, "name": "Asha"}   ──
```

## HTTP basics

| Method | Meaning | Example |
|---|---|---|
| `GET` | read data | get a list of orders |
| `POST` | create something | create a ticket, send a message |
| `PUT` / `PATCH` | replace / update | change a customer's email |
| `DELETE` | remove | delete a draft |

A request has a **URL**, optional **query parameters** (`?city=Pune&units=metric`), **headers** (like your API key) and an optional **body** (JSON data to send).

### Status codes

| Code | Meaning | What to do |
|---|---|---|
| 200 / 201 | OK / created | use the data |
| 204 | OK, no content | nothing to read |
| 400 | bad request | fix what you sent |
| 401 / 403 | not authenticated / not allowed | check your key and permissions |
| 404 | not found | check the URL or ID |
| 429 | too many requests | slow down and retry later |
| 500–504 | server error | retry with a delay |

## The requests library

Install it with `pip install requests`. These examples need internet access, so run them on your PC.

```py-local
import requests

r = requests.get("https://api.github.com/repos/python/cpython", timeout=10)
print(r.status_code)              # 200
data = r.json()                   # JSON → dict
print(data["full_name"], data["stargazers_count"])
```

### Query parameters

Let `requests` build the URL safely with `params`:

```py-local
import requests

r = requests.get(
    "https://api.open-meteo.com/v1/forecast",
    params={"latitude": 13.08, "longitude": 80.27, "current": "temperature_2m"},
    timeout=10,
)
print(r.url)
print(r.json()["current"]["temperature_2m"], "°C")
```

### Sending data with POST

```py-local
import requests

payload = {"title": "Server down", "priority": "high"}
r = requests.post("https://httpbin.org/post", json=payload, timeout=10)
print(r.status_code)
print(r.json()["json"])           # httpbin echoes back what you sent
```

`json=payload` converts your dict to JSON and sets the `Content-Type` header for you.

### Authentication with headers

Most APIs need a key, usually sent in a header. Load it from `.env`, never hard-code it:

```py-local
import os, requests
from dotenv import load_dotenv

load_dotenv()
headers = {
    "Authorization": f"Bearer {os.getenv('MY_API_TOKEN')}",
    "Accept": "application/json",
}
r = requests.get("https://api.example.com/me", headers=headers, timeout=10)
```

## Handling errors properly

```py-local
import requests

def get_json(url, **kwargs):
    try:
        r = requests.get(url, timeout=10, **kwargs)
        r.raise_for_status()          # raises HTTPError for 4xx / 5xx
        return r.json()
    except requests.exceptions.Timeout:
        print("Timed out")
    except requests.exceptions.HTTPError as e:
        print("HTTP error:", e.response.status_code, e.response.text[:200])
    except requests.exceptions.RequestException as e:
        print("Network problem:", e)
    return None
```

> **Warning:** always pass `timeout=`. Without it, a request to a stuck server can hang your script forever.

## Retries with backoff

```py-local
import time, requests

def get_with_retry(url, attempts=4):
    for i in range(attempts):
        r = requests.get(url, timeout=10)
        if r.status_code == 429 or r.status_code >= 500:
            wait = int(r.headers.get("Retry-After", 2 ** i))
            print(f"Got {r.status_code}, waiting {wait}s")
            time.sleep(wait)
            continue
        r.raise_for_status()
        return r.json()
    raise RuntimeError(f"Gave up on {url}")
```

## Sessions

A `Session` reuses the connection and keeps headers, which is faster for many calls to the same API:

```py-local
import requests

s = requests.Session()
s.headers.update({"Authorization": "Bearer TOKEN"})
for page in range(1, 4):
    r = s.get("https://api.example.com/orders", params={"page": page}, timeout=10)
```

## Pagination

APIs return big results in **pages**. Two common styles:

| Style | How you get the next page |
|---|---|
| page number | `?page=2&per_page=100` until a page is empty |
| cursor / token | the response includes `next_cursor`; send it back until it's missing |

Practise with a fake API you can run right here:

```python
import json

PAGES = {
    None: {"data": [{"id": 1}, {"id": 2}], "next": "c2"},
    "c2": {"data": [{"id": 3}, {"id": 4}], "next": "c3"},
    "c3": {"data": [{"id": 5}], "next": None},
}

def fake_get(cursor=None):
    return json.loads(json.dumps(PAGES[cursor]))   # pretend this came over HTTP

def fetch_all():
    items, cursor = [], None
    while True:
        page = fake_get(cursor)
        items.extend(page["data"])
        cursor = page["next"]
        if not cursor:
            return items

print([x["id"] for x in fetch_all()])
```

## Working with the JSON you get back

Real responses are deeply nested. Extract what you need into clean, flat records:

```python
response = {
    "meta": {"count": 2},
    "results": [
        {"id": "u1", "profile": {"name": "Asha", "email": "ASHA@X.COM"}, "orders": [{"total": 250}, {"total": 100}]},
        {"id": "u2", "profile": {"name": "Ravi", "email": None}, "orders": []},
    ],
}
rows = []
for u in response["results"]:
    p = u["profile"]
    rows.append({
        "id": u["id"],
        "name": p["name"],
        "email": (p.get("email") or "").lower() or None,
        "spent": sum(o["total"] for o in u.get("orders", [])),
    })
for r in rows:
    print(r)
```

> **Tip:** save one real response to a file (`json.dump(r.json(), f, indent=2)`) and develop your parsing code against that file. You'll avoid hitting rate limits while you experiment.

## Respecting APIs

1. Read the docs: endpoints, limits, auth.
2. Respect **rate limits**: add `time.sleep()` between calls when needed.
3. Only request what you need (filters, fields, dates).
4. Handle errors and log failures.

> **In automation:** almost every job ad says "experience integrating REST APIs". If you can do GET/POST with auth, pagination, retries and clean JSON parsing, you have the core skill.

```exercise
id: apis-1
title: Handle status codes
Write `describe(status)` that returns `"ok"` for 200–299, `"retry"` for 429 and 500–599, `"auth"` for 401 and 403, and `"fail"` for anything else.
---starter
def describe(status):
    pass

print([describe(s) for s in [200, 201, 401, 404, 429, 503]])
---hint
Check ranges with `200 <= status < 300`, and membership with `status in (401, 403)`.
---solution
def describe(status):
    if 200 <= status < 300:
        return "ok"
    if status == 429 or 500 <= status < 600:
        return "retry"
    if status in (401, 403):
        return "auth"
    return "fail"

print([describe(s) for s in [200, 201, 401, 404, 429, 503]])
---tests
assert [describe(s) for s in [200, 201, 204]] == ["ok"] * 3, "2xx codes are ok"
assert [describe(s) for s in [429, 500, 503]] == ["retry"] * 3, "429 and 5xx are retry"
assert [describe(s) for s in [401, 403]] == ["auth"] * 2, "401 and 403 are auth"
assert [describe(s) for s in [400, 404]] == ["fail"] * 2, "other 4xx codes are fail"
```

```exercise
id: apis-2
title: Collect all pages
`fake_api(page)` returns a dict like a real paginated API. Write `get_all()` that starts at page 1, collects every product name into a list, and stops when `next_page` is `None`.
---starter
def fake_api(page):
    db = {
        1: {"products": [{"name": "Pen"}, {"name": "Ink"}], "next_page": 2},
        2: {"products": [{"name": "Pad"}], "next_page": 3},
        3: {"products": [{"name": "Clip"}], "next_page": None},
    }
    return db[page]

def get_all():
    pass

print(get_all())
---hint
`page = 1`, then `while page is not None:` call the API, extend your list with the names, and set `page = data["next_page"]`.
---solution
def fake_api(page):
    db = {
        1: {"products": [{"name": "Pen"}, {"name": "Ink"}], "next_page": 2},
        2: {"products": [{"name": "Pad"}], "next_page": 3},
        3: {"products": [{"name": "Clip"}], "next_page": None},
    }
    return db[page]

def get_all():
    names, page = [], 1
    while page is not None:
        data = fake_api(page)
        names.extend(p["name"] for p in data["products"])
        page = data["next_page"]
    return names

print(get_all())
---tests
assert get_all() == ["Pen", "Ink", "Pad", "Clip"], "collects all 4 names across 3 pages, in order"
```

```exercise
id: apis-3
title: Flatten a weather response
From `resp`, build `summary`: a list of dicts with keys `date`, `max` and `min` (from `daily.time`, `daily.temperature_2m_max` and `daily.temperature_2m_min`), and set `hottest` to the date with the highest max.
---starter
resp = {
    "daily": {
        "time": ["2026-12-11", "2026-12-12", "2026-12-13"],
        "temperature_2m_max": [29.1, 31.4, 28.0],
        "temperature_2m_min": [22.3, 23.0, 21.8],
    }
}

---hint
`d = resp["daily"]`, then `zip(d["time"], d["temperature_2m_max"], d["temperature_2m_min"])`.
---solution
resp = {
    "daily": {
        "time": ["2026-12-11", "2026-12-12", "2026-12-13"],
        "temperature_2m_max": [29.1, 31.4, 28.0],
        "temperature_2m_min": [22.3, 23.0, 21.8],
    }
}
d = resp["daily"]
summary = [{"date": t, "max": hi, "min": lo} for t, hi, lo in zip(d["time"], d["temperature_2m_max"], d["temperature_2m_min"])]
hottest = max(summary, key=lambda s: s["max"])["date"]
print(summary, hottest)
---tests
assert summary[0] == {"date": "2026-12-11", "max": 29.1, "min": 22.3}, "the first summary row is correct"
assert len(summary) == 3, "summary has 3 days"
assert hottest == "2026-12-12", "hottest is 2026-12-12"
```

```quiz
? Which method is used to create something on a server?
- GET
+ POST
- DELETE
= POST creates; GET reads.
? What does status 429 mean?
- Not found
+ Too many requests: slow down
- Server crashed
= Respect rate limits and retry after a delay.
? Why always pass `timeout=` to requests?
+ So a stuck server can't hang your script forever
- To make requests faster
- It's required by every API
= Without a timeout, requests may wait indefinitely.
```
