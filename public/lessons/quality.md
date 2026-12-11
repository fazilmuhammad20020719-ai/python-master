## Code that others can trust

Working code isn't enough for a job. Employers expect code that is **readable, tested and easy to debug**. This lesson covers the four tools for that: type hints, tests, debugging and logging.

## Type hints

Type hints say what types a function expects and returns. Python doesn't enforce them at runtime, but editors and tools like **mypy** use them to catch mistakes before you run anything, and they document your code.

```python
def total_price(prices: list[float], tax: float = 0.18) -> float:
    return round(sum(prices) * (1 + tax), 2)

name: str = "Asha"
count: int = 3
print(total_price([10.0, 20.0]))
print(total_price.__annotations__)
```

| Hint | Means |
|---|---|
| `int`, `str`, `float`, `bool` | basic types |
| `list[str]` | a list of strings |
| `dict[str, int]` | dict with str keys and int values |
| `tuple[int, int]` | exactly two ints |
| `str \| None` | a str or None (Python 3.10+) |
| `Any` (from typing) | anything |
| `Callable[[int], str]` | a function taking an int, returning a str |

```python
from typing import Any

def find_user(users: dict[str, dict[str, Any]], email: str) -> dict[str, Any] | None:
    return users.get(email)

users = {"a@x.com": {"name": "Asha", "age": 24}}
print(find_user(users, "a@x.com"), find_user(users, "z@x.com"))
```

### TypedDict: describing JSON shapes

```python
from typing import TypedDict

class Customer(TypedDict):
    id: int
    name: str
    email: str

c: Customer = {"id": 1, "name": "Asha", "email": "asha@x.com"}
print(c["name"])
```

> **Tip:** run `pip install mypy`, then `mypy my_script.py`, to check your hints. VS Code's Pylance extension shows type problems as you type.

## Testing with assert

A **test** is code that checks other code gives the right answer. The simplest tests use `assert`:

```python
def slugify(title: str) -> str:
    return "-".join(title.lower().split())

assert slugify("Hello World") == "hello-world"
assert slugify("  Python   Master ") == "python-master"
print("all tests passed")
```

## pytest: the standard test tool

`pytest` finds files named `test_*.py`, runs every function named `test_*`, and reports clearly what failed.

```py-local
# pricing.py
def apply_discount(price: float, percent: float) -> float:
    if not 0 <= percent <= 100:
        raise ValueError("percent must be 0-100")
    return round(price * (1 - percent / 100), 2)
```

```py-local
# test_pricing.py
import pytest
from pricing import apply_discount

def test_normal_discount():
    assert apply_discount(200, 15) == 170.0

def test_zero_discount():
    assert apply_discount(99.99, 0) == 99.99

def test_invalid_percent():
    with pytest.raises(ValueError):
        apply_discount(100, 150)

@pytest.mark.parametrize("price, pct, expected", [
    (100, 50, 50.0),
    (80, 25, 60.0),
    (10, 100, 0.0),
])
def test_many_cases(price, pct, expected):
    assert apply_discount(price, pct) == expected
```

```powershell
pip install pytest
pytest
pytest -v
```

What to test:

1. **Normal cases**: typical input gives the expected output.
2. **Edge cases**: empty lists, zero, very large values, missing keys.
3. **Error cases**: bad input raises the right exception.

> **In automation:** test your data-cleaning and parsing functions with saved sample data (a JSON file of a real API response). Then you can change code confidently without calling the real API.

## Debugging

### 1. Read the traceback (bottom up)

### 2. Print debugging

The fastest technique. The `=` in f-strings shows name and value:

```python
def average(nums):
    total = sum(nums)
    print(f"{nums=} {total=} {len(nums)=}")   # temporary debug line
    return total / len(nums)

print(average([3, 4, 8]))
```

### 3. The VS Code debugger

1. Click left of a line number to set a **breakpoint** (red dot).
2. Press **F5** and choose Python File.
3. The program stops at the breakpoint. Hover over variables to see values.
4. **F10** runs the next line, **F11** steps into a function, **F5** continues.

You can also pause in code with `breakpoint()`, which opens the `pdb` debugger in the terminal.

### 4. Rubber-duck and isolate

Explain the code line by line (to a rubber duck, or an AI assistant). Then cut the problem down to the smallest example that still fails.

| Bug symptom | First check |
|---|---|
| `None` where you expected a value | a function prints instead of returning |
| loop runs 0 times | the list is empty, or the condition is wrong |
| off-by-one | `range()` stop value, slicing end |
| numbers concatenate ("12" + "3") | values are strings: convert them |
| a list changes "by itself" | two names point to the same list |

## Logging

`print` is fine for learning. Real programs use `logging`: messages have **levels**, timestamps, and can go to a file, without changing code.

| Level | Use for |
|---|---|
| `DEBUG` | detailed internal info |
| `INFO` | normal progress: "processed 120 emails" |
| `WARNING` | something odd, but continuing |
| `ERROR` | an operation failed |
| `CRITICAL` | the program can't continue |

```python
import logging, sys

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)-8s %(name)s: %(message)s",
    datefmt="%H:%M:%S",
    stream=sys.stdout,
    force=True,
)
log = logging.getLogger("emailbot")

log.debug("not shown: below INFO")
log.info("Started, 3 emails to process")
log.warning("Email 2 has no subject")
try:
    1 / 0
except ZeroDivisionError:
    log.exception("Failed to process email 3")   # logs the traceback too
```

To log to a file, add `filename="bot.log"` to `basicConfig` (remove `stream`).

> **In automation:** scripts that run unattended (on a schedule or a server) **must** log. When something breaks at 3 a.m., the log file is all you have.

## Style: PEP 8 and formatters

**PEP 8** is Python's style guide: 4-space indents, `snake_case` names, `CapWords` classes, lines around 79–100 characters, spaces around operators. Don't memorise it; let tools do it:

```powershell
pip install ruff
ruff check .
ruff format .
```

```exercise
id: quality-1
title: Write tests for a function
`normalize_phone(raw)` should keep only digits and return the **last 10 digits**, or `None` if there are fewer than 10. The function has a bug. Fix it so the provided asserts pass.
---starter
def normalize_phone(raw: str) -> str | None:
    digits = "".join(c for c in raw if c.isdigit())
    if len(digits) < 10:
        return None
    return digits[:10]

assert normalize_phone("+91 98765-43210") == "9876543210"
assert normalize_phone("(022) 2345 ext") is None
assert normalize_phone("0 9876543210") == "9876543210"
print("all good")
---hint
The bug is in the slice: "last 10 digits" is `digits[-10:]`.
---solution
def normalize_phone(raw: str) -> str | None:
    digits = "".join(c for c in raw if c.isdigit())
    if len(digits) < 10:
        return None
    return digits[-10:]

assert normalize_phone("+91 98765-43210") == "9876543210"
assert normalize_phone("(022) 2345 ext") is None
assert normalize_phone("0 9876543210") == "9876543210"
print("all good")
---tests
assert normalize_phone("+91 98765-43210") == "9876543210", "country code is dropped"
assert normalize_phone("12345") is None, "too few digits gives None"
assert normalize_phone("0 9876543210") == "9876543210", "leading 0 is dropped"
```

```exercise
id: quality-2
title: Add type hints and logging
Write `process(orders: list[dict]) -> float` that returns the sum of `amount` for each order. For orders missing `amount`, call `log.warning(...)` and skip them. A logger called `log` is set up for you.
---starter
import logging, sys
logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s", force=True)
log = logging.getLogger("orders")

def process(orders):
    pass

print(process([{"id": 1, "amount": 10.5}, {"id": 2}, {"id": 3, "amount": 4.5}]))
---hint
`if "amount" not in o: log.warning(f"order {o.get('id')} has no amount"); continue`
---solution
import logging, sys
logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)s %(message)s", force=True)
log = logging.getLogger("orders")

def process(orders: list[dict]) -> float:
    total = 0.0
    for o in orders:
        if "amount" not in o:
            log.warning(f"order {o.get('id')} has no amount, skipped")
            continue
        total += o["amount"]
    return total

print(process([{"id": 1, "amount": 10.5}, {"id": 2}, {"id": 3, "amount": 4.5}]))
---tests
assert process([{"id": 1, "amount": 10.5}, {"id": 2}, {"id": 3, "amount": 4.5}]) == 15.0, "returns 15.0, skipping the order without an amount"
assert "WARNING" in OUTPUT, "logs a WARNING for the missing amount"
assert process.__annotations__.get("return") is float, "has a -> float return hint"
```

```quiz
? Does Python stop your program if a value doesn't match its type hint?
- Yes, always
+ No: hints are for editors and tools like mypy
- Only for function arguments
= Type hints aren't enforced at runtime.
? Which file and function names does pytest run automatically?
+ test_*.py files and test_* functions
- Any .py file
- Files named tests.txt
= pytest discovers tests by these naming rules.
? Which logging level fits "processed 120 emails"?
- DEBUG
+ INFO
- ERROR
= INFO is for normal progress messages.
```
