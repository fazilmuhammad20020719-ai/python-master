## *args: any number of positional arguments

A `*` before a parameter name collects all extra positional arguments into a **tuple**.

```python
def total(*numbers):
    print(type(numbers), numbers)
    return sum(numbers)

print(total(1, 2))
print(total(5, 10, 15, 20))
print(total())
```

## **kwargs: any number of keyword arguments

`**` collects extra keyword arguments into a **dict**.

```python
def build_profile(name, **details):
    profile = {"name": name}
    profile.update(details)
    return profile

print(build_profile("Asha", city="Pune", role="engineer"))
```

The full parameter order is: normal, `*args`, keyword-only, `**kwargs`.

```python
def log(level, *messages, sep=" ", **meta):
    line = sep.join(str(m) for m in messages)
    print(f"[{level}] {line} {meta if meta else ''}")

log("INFO", "Saved", 3, "files")
log("WARN", "Disk", "low", sep="-", disk="C:", free="2GB")
```

## Unpacking when calling

`*` and `**` also work the other way: they spread a list or dict into arguments.

```python
def area(width, height):
    return width * height

size = [4, 5]
print(area(*size))
opts = {"width": 2, "height": 8}
print(area(**opts))
```

> **In automation:** `**kwargs` is everywhere in libraries: `requests.get(url, **options)`, or passing a settings dict into a function.

## Keyword-only and positional-only parameters

Parameters after a bare `*` **must** be given by name, which prevents mix-ups:

```python
def transfer(amount, *, from_account, to_account):
    return f"Move {amount} from {from_account} to {to_account}"

print(transfer(100, from_account="A1", to_account="B2"))
# transfer(100, "A1", "B2") → TypeError
```

## Functions are values

In Python, a function is an object: you can store it in a variable, put it in a list or dict, and pass it to other functions.

```python
def shout(t):
    return t.upper() + "!"

def whisper(t):
    return t.lower() + "..."

style = shout              # no brackets: the function itself, not a call
print(style("hello"))

actions = {"loud": shout, "quiet": whisper}
print(actions["quiet"]("Hello"))

def apply(func, value):
    return func(value)
print(apply(shout, "done"))
```

> **In automation:** a dict of name → function is how AI agents pick a tool: the model says "use `get_weather`", and your code looks it up and calls it.

## lambda: tiny anonymous functions

Syntax: `lambda parameters: expression`. A lambda is a one-line function without a name, usually passed straight into another function.

```python
double = lambda x: x * 2
print(double(5))

people = [("Asha", 31), ("Ravi", 25), ("Meena", 28)]
print(sorted(people, key=lambda p: p[1]))            # sort by age
print(max(people, key=lambda p: p[1]))               # oldest

files = ["report.pdf", "a.txt", "summary.docx"]
print(sorted(files, key=lambda f: f.split(".")[-1]))  # by extension
```

## map() and filter()

| Function | What it does | Comprehension equivalent |
|---|---|---|
| `map(f, items)` | apply f to every item | `[f(x) for x in items]` |
| `filter(f, items)` | keep items where f is True | `[x for x in items if f(x)]` |

```python
prices = ["10.5", "3", "7.25"]
print(list(map(float, prices)))
nums = [5, 12, 8, 20]
print(list(filter(lambda n: n > 10, nums)))
```

> **Tip:** most Python developers prefer comprehensions because they read more naturally. You'll still see `map` and `filter` in other people's code.

## Recursion: functions that call themselves

A recursive function solves a problem by calling itself on a **smaller** piece, until it reaches a **base case** it can answer directly.

```python
def factorial(n):
    if n <= 1:            # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))       # 5 * 4 * 3 * 2 * 1

def count_files(folder):
    """Count files in a nested folder structure (dicts are folders)."""
    total = 0
    for name, item in folder.items():
        if isinstance(item, dict):
            total += count_files(item)   # go deeper
        else:
            total += 1
    return total

drive = {"a.txt": 1, "docs": {"b.pdf": 1, "old": {"c.doc": 1}}, "d.png": 1}
print(count_files(drive))
```

> **Warning:** without a base case, recursion never stops, and Python raises `RecursionError` after about 1,000 levels.

Recursion is natural for nested data such as folders, JSON trees and web page structures.

## Type of a function's arguments: isinstance

`isinstance(value, type)` checks types and is useful in flexible functions:

```python
def to_list(x):
    if isinstance(x, list):
        return x
    if isinstance(x, (tuple, set)):
        return list(x)
    return [x]

print(to_list(5), to_list((1, 2)), to_list(["a"]))
```

```exercise
id: functions-advanced-1
title: Flexible average
Write `average(*nums)` that returns the average of any number of arguments, rounded to 2 decimals, and returns `0` if no numbers are given.
---starter
def average(*nums):
    pass

print(average(4, 5, 6))
---hint
`if not nums: return 0`, then `round(sum(nums) / len(nums), 2)`.
---solution
def average(*nums):
    if not nums:
        return 0
    return round(sum(nums) / len(nums), 2)

print(average(4, 5, 6))
---tests
assert average(4, 5, 6) == 5.0, "average(4, 5, 6) is 5.0"
assert average(1, 2) == 1.5, "average(1, 2) is 1.5"
assert average() == 0, "average() is 0"
```

```exercise
id: functions-advanced-2
title: Sort customers
`customers` is a list of dicts. Create `by_spend`, sorted by `spent` from highest to lowest, and `names_az`, the names sorted case-insensitively.
---starter
customers = [
    {"name": "ravi", "spent": 300},
    {"name": "Asha", "spent": 950},
    {"name": "meena", "spent": 120},
]

---hint
`sorted(customers, key=lambda c: c["spent"], reverse=True)`. For names: `sorted([c["name"] for c in customers], key=str.lower)`.
---solution
customers = [
    {"name": "ravi", "spent": 300},
    {"name": "Asha", "spent": 950},
    {"name": "meena", "spent": 120},
]
by_spend = sorted(customers, key=lambda c: c["spent"], reverse=True)
names_az = sorted([c["name"] for c in customers], key=str.lower)
print(by_spend, names_az)
---tests
assert [c["name"] for c in by_spend] == ["Asha", "ravi", "meena"], "by_spend is Asha, ravi, meena"
assert names_az == ["Asha", "meena", "ravi"], "names_az is ['Asha', 'meena', 'ravi']"
```

```exercise
id: functions-advanced-3
title: Tool dispatcher
Write `run_tool(name, **kwargs)` that looks up `name` in the `TOOLS` dict and calls that function with the keyword arguments. If the tool doesn't exist, return `"unknown tool"`.
---starter
def add(a, b):
    return a + b

def greet(person):
    return f"Hi {person}"

TOOLS = {"add": add, "greet": greet}

def run_tool(name, **kwargs):
    pass

print(run_tool("add", a=2, b=3))
---hint
`if name not in TOOLS: return "unknown tool"`, then `return TOOLS[name](**kwargs)`.
---solution
def add(a, b):
    return a + b

def greet(person):
    return f"Hi {person}"

TOOLS = {"add": add, "greet": greet}

def run_tool(name, **kwargs):
    if name not in TOOLS:
        return "unknown tool"
    return TOOLS[name](**kwargs)

print(run_tool("add", a=2, b=3))
---tests
assert run_tool("add", a=2, b=3) == 5, "run_tool('add', a=2, b=3) returns 5"
assert run_tool("greet", person="Asha") == "Hi Asha", "run_tool('greet', person='Asha') works"
assert run_tool("fly") == "unknown tool", "unknown names return 'unknown tool'"
```

```quiz
? Inside `def f(*args)`, what type is `args`?
+ tuple
- list
- dict
= `*args` collects extra positional arguments into a tuple.
? What does `sorted(words, key=len)` sort by?
- Alphabetical order
+ The length of each word
- Nothing; key must be a lambda
= `key` takes any function; `len` is applied to each item.
? What does every recursive function need?
- A loop
+ A base case that stops the recursion
- A global variable
= Without a base case it calls itself forever (until RecursionError).
```
