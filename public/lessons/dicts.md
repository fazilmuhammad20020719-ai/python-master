## What is a dictionary?

A dictionary (`dict`) stores **key → value** pairs. You look things up by key, like a word in a real dictionary. This is the most important data structure for automation: **JSON from APIs becomes Python dicts**.

```python
user = {
    "name": "Asha",
    "email": "asha@example.com",
    "age": 24,
    "is_admin": False,
}
print(user["name"])
print(user["age"])
print(len(user))
```

Keys are usually strings, and must be unique and immutable. Values can be anything, even other lists and dicts.

## Reading values safely

```python
user = {"name": "Asha", "email": "asha@example.com"}
print(user.get("phone"))                 # None instead of an error
print(user.get("phone", "not given"))    # with a default
print("email" in user)                   # check a key exists
```

```python
user = {"name": "Asha"}
print(user["phone"])
```

> **Tip:** API responses often leave fields out. Use `.get()` whenever a key might be missing; use `[]` when it must exist and a missing key is a real bug.

## Adding, changing and removing

```python
stock = {"apples": 10, "pears": 4}
stock["bananas"] = 12        # add a new key
stock["apples"] = 7          # change an existing one
stock["pears"] += 6          # update using the old value
removed = stock.pop("bananas")
print(stock, removed)
stock.update({"kiwis": 3, "apples": 0})   # add/overwrite several
print(stock)
del stock["kiwis"]
print(stock)
```

## Looping over a dictionary

| Loop | Gives |
|---|---|
| `for k in d:` | keys |
| `for v in d.values():` | values |
| `for k, v in d.items():` | key and value pairs |

```python
prices = {"tea": 2.5, "coffee": 3.0, "cake": 4.25}
for item in prices:
    print(item)
for item, price in prices.items():
    print(f"{item:<8}{price:>6.2f}")
print("total:", sum(prices.values()))
print(list(prices.keys()))
```

Dicts remember the order you inserted keys (Python 3.7+).

## Counting with a dict

A classic pattern:

```python
words = "the cat sat on the mat the end".split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(counts)
top = max(counts, key=counts.get)
print("most common:", top)
```

## Grouping with a dict

```python
orders = [("Asha", 250), ("Ravi", 100), ("Asha", 75)]
by_customer = {}
for name, amount in orders:
    by_customer.setdefault(name, []).append(amount)
print(by_customer)
```

`setdefault(key, default)` returns the value for `key`, first inserting `default` if the key is missing.

## Nested data: real API shapes

```python
response = {
    "status": "ok",
    "count": 2,
    "results": [
        {"id": 1, "name": "Asha", "address": {"city": "Pune"}},
        {"id": 2, "name": "Ravi", "address": {"city": "Delhi"}},
    ],
}
for person in response["results"]:
    print(person["id"], person["name"], person["address"]["city"])
first_city = response["results"][0]["address"]["city"]
print(first_city)
```

> **In automation:** reading nested JSON is a daily task. Work from the outside in: `response` → `["results"]` (a list) → `[0]` (a dict) → `["address"]` → `["city"]`.

## Sorting a dictionary

```python
scores = {"Asha": 88, "Ravi": 95, "Meena": 72}
for name, s in sorted(scores.items(), key=lambda kv: kv[1], reverse=True):
    print(name, s)
```

(`lambda` is a tiny inline function; it's covered in Advanced functions.)

## Merging dictionaries

```python
defaults = {"timeout": 10, "retries": 3}
custom = {"retries": 5}
settings = defaults | custom     # Python 3.9+: right side wins
print(settings)
settings2 = {**defaults, **custom}   # older style, same result
print(settings2)
```

## Useful methods

| Method | Does |
|---|---|
| `d.get(k, default)` | value or default |
| `d.keys()` / `d.values()` / `d.items()` | views for looping |
| `d.pop(k, default)` | remove and return |
| `d.update(other)` | merge in |
| `d.setdefault(k, v)` | get, inserting v if missing |
| `d.copy()` | shallow copy |
| `dict(zip(keys, values))` | build from two lists |

```python
keys = ["name", "plan"]
vals = ["Meena", "pro"]
print(dict(zip(keys, vals)))
```

```exercise
id: dicts-1
title: Word counter
Build `counts`, a dict counting how many times each word appears in `text` (lowercase everything first). Then set `top` to the most common word.
---starter
text = "Data beats opinions and data drives decisions and data wins"
counts = {}

---hint
Loop over `text.lower().split()` and use `counts[w] = counts.get(w, 0) + 1`. Then `max(counts, key=counts.get)`.
---solution
text = "Data beats opinions and data drives decisions and data wins"
counts = {}
for w in text.lower().split():
    counts[w] = counts.get(w, 0) + 1
top = max(counts, key=counts.get)
print(counts, top)
---tests
assert counts["data"] == 3 and counts["and"] == 2, "data counted 3 times, and counted 2"
assert counts.get("Data") is None, "all words are lowercase"
assert top == "data", "top is 'data'"
```

```exercise
id: dicts-2
title: Read an API response
From `response`, build `cities`: a dict mapping each user's name to their city, but only for users whose `active` is True.
---starter
response = {
    "data": [
        {"name": "Asha", "active": True, "address": {"city": "Pune"}},
        {"name": "Ravi", "active": False, "address": {"city": "Delhi"}},
        {"name": "Meena", "active": True, "address": {"city": "Kochi"}},
    ]
}
cities = {}

print(cities)
---hint
`for u in response["data"]:` then `if u["active"]:` and `cities[u["name"]] = u["address"]["city"]`.
---solution
response = {
    "data": [
        {"name": "Asha", "active": True, "address": {"city": "Pune"}},
        {"name": "Ravi", "active": False, "address": {"city": "Delhi"}},
        {"name": "Meena", "active": True, "address": {"city": "Kochi"}},
    ]
}
cities = {}
for u in response["data"]:
    if u["active"]:
        cities[u["name"]] = u["address"]["city"]
print(cities)
---tests
assert cities == {"Asha": "Pune", "Meena": "Kochi"}, "cities is {'Asha': 'Pune', 'Meena': 'Kochi'}"
```

```exercise
id: dicts-3
title: Total sales per region
Group `sales` into `totals`, a dict of region → total amount.
---starter
sales = [("north", 120), ("south", 80), ("north", 45), ("east", 60), ("south", 20)]
totals = {}

print(totals)
---hint
`totals[region] = totals.get(region, 0) + amount`
---solution
sales = [("north", 120), ("south", 80), ("north", 45), ("east", 60), ("south", 20)]
totals = {}
for region, amount in sales:
    totals[region] = totals.get(region, 0) + amount
print(totals)
---tests
assert totals == {"north": 165, "south": 100, "east": 60}, "totals are north 165, south 100, east 60"
```

```quiz
? What does `d.get("x", 0)` return if "x" isn't a key?
- None
+ 0
- KeyError
= `get` returns the default you give it when the key is missing.
? How do you loop over keys and values together?
- for k, v in d:
+ for k, v in d.items():
- for k, v in d.values():
= `.items()` yields (key, value) pairs.
? What becomes a Python dict when you parse it?
+ A JSON object like {"a": 1}
- A CSV row
- A JSON array like [1, 2]
= JSON objects become dicts; JSON arrays become lists.
```
