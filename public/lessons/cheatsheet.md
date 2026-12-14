All core Python syntax on one page. Every box is runnable and editable. Use the search box at the top to jump to a full lesson.

## Basics

```python
# comment
name = "Asha"                 # str
age = 24                      # int
price = 9.99                  # float
active = True                 # bool
nothing = None
print(f"{name} is {age}")     # f-string
print(type(price), int("5"), float("2.5"), str(10), bool(""))
x = int("42")                 # input() always returns str; convert it
```

| Operators | |
|---|---|
| maths | `+ - * / // % **` |
| compare | `== != < > <= >=` |
| logic | `and or not` |
| membership / identity | `in`, `not in`, `is`, `is not` |
| update | `+= -= *= /=` |

## Strings

```python
s = "  Hello, Python  "
print(s.strip(), s.lower(), s.upper(), s.replace("Python", "World"))
print(s.strip().split(", "), "-".join(["a", "b"]), len(s))
t = "automation"
print(t[0], t[-1], t[0:4], t[::-1], "auto" in t, t.startswith("auto"))
print(f"{3.14159:.2f} {1234567:,} {0.25:.0%} {'left':<8}| {7:03d}")
```

## Conditions and loops

```python
n = 7
if n > 10:
    print("big")
elif n > 5:
    print("medium")
else:
    print("small")
label = "even" if n % 2 == 0 else "odd"

for i in range(3):            # 0, 1, 2
    print(i, end=" ")
for i, v in enumerate(["a", "b"], start=1):
    print(i, v, end=" ")
for a, b in zip([1, 2], ["x", "y"]):
    print(a, b, end=" ")
while n > 0:
    n -= 3
    if n == 1:
        break
print()
```

## Lists, tuples, sets

```python
nums = [3, 1, 2]
nums.append(4); nums.insert(0, 9); nums.extend([5, 6])
nums.remove(9); last = nums.pop()
print(sorted(nums), nums[1:3], len(nums), sum(nums), min(nums), max(nums))
nums.sort(reverse=True)
copy = nums.copy()

point = (3, 4); x, y = point          # tuple + unpacking
s = {1, 2, 3}; s.add(4)
print(s & {2, 5}, s | {9}, s - {1})   # intersection, union, difference
```

## Dictionaries

```python
user = {"name": "Asha", "age": 24}
user["city"] = "Pune"
print(user["name"], user.get("phone", "n/a"), "age" in user)
for k, v in user.items():
    print(k, v)
counts = {}
for w in "a b a".split():
    counts[w] = counts.get(w, 0) + 1
merged = user | {"age": 25}
print(counts, merged, list(user.keys()))
```

## Comprehensions

```python
squares = [n * n for n in range(6)]
evens = [n for n in range(10) if n % 2 == 0]
labels = ["hi" if n > 2 else "lo" for n in range(5)]
lookup = {w: len(w) for w in ["py", "code"]}
unique = {c for c in "banana"}
total = sum(n for n in range(100))
print(squares, evens, labels, lookup, unique, total)
```

## Functions

```python
def greet(name, greeting="Hello", *, shout=False):
    """Return a greeting."""
    msg = f"{greeting}, {name}"
    return msg.upper() if shout else msg

def total(*nums, **opts):
    return round(sum(nums), opts.get("digits", 2))

print(greet("Asha"), greet("Ravi", "Hi", shout=True), total(1.234, 2, digits=1))
by_len = sorted(["ccc", "a", "bb"], key=lambda s: len(s))
print(by_len)
```

## Errors

```python
try:
    value = int("x")
except ValueError as e:
    print("bad:", e)
else:
    print("ok")
finally:
    print("always")

def check(age):
    if age < 0:
        raise ValueError("age must be >= 0")
```

## Files and JSON

```python
import json, csv
from pathlib import Path

Path("demo.txt").write_text("line 1\nline 2\n", encoding="utf-8")
with open("demo.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())

data = {"a": 1, "b": [1, 2]}
text = json.dumps(data, indent=2); back = json.loads(text)
with open("rows.csv", "w", newline="") as f:
    csv.writer(f).writerows([["x", "y"], [1, 2]])
with open("rows.csv", newline="") as f:
    print(list(csv.DictReader(f)))
```

## Classes

```python
from dataclasses import dataclass

class Account:
    rate = 0.04                          # class attribute
    def __init__(self, owner, balance=0):
        self.owner = owner               # instance attribute
        self.balance = balance
    def deposit(self, amount):
        self.balance += amount
        return self
    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"

class Savings(Account):
    def add_interest(self):
        self.balance *= 1 + self.rate

@dataclass
class Point:
    x: int
    y: int = 0

print(Account("Asha").deposit(50), Point(1))
```

## Generators, decorators, context managers

```python
import functools
from contextlib import contextmanager

def countdown(n):
    while n > 0:
        yield n
        n -= 1

def logged(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper

@contextmanager
def step(name):
    print("start", name)
    try:
        yield
    finally:
        print("end", name)

@logged
def add(a, b):
    return a + b

with step("demo"):
    print(list(countdown(3)), add(2, 3))
```

## Standard library quick reference

| Need | Code |
|---|---|
| today / now | `date.today()`, `datetime.now()` |
| format / parse a date | `d.strftime("%Y-%m-%d")`, `datetime.strptime(s, "%d/%m/%Y")` |
| date maths | `d + timedelta(days=7)`, `(d2 - d1).days` |
| count things | `Counter(items).most_common(3)` |
| group into lists | `defaultdict(list)` |
| regex find all | `re.findall(r"\d+", text)` |
| random choice | `random.choice(items)` |
| secure token | `secrets.token_hex(16)` |
| env variable | `os.getenv("KEY", "default")` |
| sleep | `time.sleep(2)` |
| list files | `Path(".").glob("*.csv")` |

## Terminal commands

```powershell
python --version
python script.py
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install requests pandas python-dotenv
pip freeze > requirements.txt
pip install -r requirements.txt
pytest -v
git add . ; git commit -m "message" ; git push
```

## Automation snippets (run on your PC)

```py-local
# GET JSON from an API
import requests
r = requests.get(url, params={"q": "x"}, headers={"Authorization": f"Bearer {token}"}, timeout=10)
r.raise_for_status(); data = r.json()

# pandas: read, filter, group, export
import pandas as pd
df = pd.read_csv("sales.csv")
report = df[df["status"] == "paid"].groupby("region", as_index=False)["amount"].sum()
report.to_excel("report.xlsx", index=False)

# Claude API
import anthropic
client = anthropic.Anthropic()
msg = client.messages.create(model="claude-sonnet-5-5", max_tokens=500,
        system="Be concise.", messages=[{"role": "user", "content": "Hello"}])
print(next(b.text for b in msg.content if b.type == "text"))
```
