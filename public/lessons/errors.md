## Errors stop programs

When something goes wrong, Python **raises an exception**. If nothing handles it, the program stops and prints a traceback. In automation, one bad row or one failed request must not crash a job that processes 10,000 items, so handling errors is essential.

> **Tip:** want every error type explained with a runnable example? See the [Python error types](#error-types) reference page.

```python
print("Start")
number = int("abc")
print("This never runs")
```

### Reading a traceback

Read it from the **bottom up**:

1. The last line gives the **error type** and **message**: `ValueError: invalid literal for int()...`
2. The lines above show **where**: file and line number.

| Exception | Typical cause |
|---|---|
| `ValueError` | right type, wrong value: `int("abc")` |
| `TypeError` | wrong type: `"a" + 1` |
| `NameError` | name not defined (often a typo) |
| `KeyError` | missing dictionary key |
| `IndexError` | list index out of range |
| `AttributeError` | method doesn't exist: `5.upper()` |
| `ZeroDivisionError` | dividing by zero |
| `FileNotFoundError` | wrong file path |

## try / except

Put risky code in `try`. If an error happens, Python jumps to the matching `except` instead of crashing.

```python
#! input: abc
text = input("Enter a number: ")
try:
    number = int(text)
    print(f"Double: {number * 2}")
except ValueError:
    print("That wasn't a whole number.")
print("Program keeps going")
```

## Catching specific errors

Catch only the errors you expect, and handle each one appropriately:

```python
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    except TypeError:
        return "numbers only"

print(safe_divide(10, 2), safe_divide(1, 0), safe_divide("x", 2))
```

Several types in one clause, and getting the error message with `as`:

```python
data = {"price": "12.5"}
try:
    price = float(data["cost"])
except (KeyError, ValueError) as e:
    print(f"Bad record: {type(e).__name__}: {e}")
```

> **Warning:** avoid a bare `except:` or `except Exception: pass`. It hides real bugs, even typos. Catch specific exceptions, and at least log what happened.

## else and finally

| Block | Runs when |
|---|---|
| `try` | always (until an error) |
| `except` | an error matched |
| `else` | **no** error happened |
| `finally` | **always**, error or not: cleanup goes here |

```python
def parse(value):
    try:
        n = int(value)
    except ValueError:
        print(f"  could not parse {value!r}")
    else:
        print(f"  parsed {n}")
    finally:
        print("  done with", value)

parse("42")
parse("x")
```

## Raising your own errors

Use `raise` when your function receives something it can't work with. Failing loudly and early beats producing wrong results.

```python
def set_discount(percent):
    if not 0 <= percent <= 100:
        raise ValueError(f"discount must be 0–100, got {percent}")
    return percent / 100

print(set_discount(20))
try:
    set_discount(150)
except ValueError as e:
    print("Error:", e)
```

## Custom exceptions

For bigger programs, make your own exception classes (classes are covered in stage 6; this is all you need for now):

```python
class PaymentError(Exception):
    pass

def charge(amount):
    if amount <= 0:
        raise PaymentError("amount must be positive")
    return f"charged {amount}"

try:
    charge(0)
except PaymentError as e:
    print("Payment failed:", e)
```

## Processing many items safely

The most common automation pattern: try each item, record failures, keep going.

```python
rows = ["10", "20", "oops", "30", ""]
total, failed = 0, []
for i, row in enumerate(rows, start=1):
    try:
        total += int(row)
    except ValueError:
        failed.append(i)
print(f"Total: {total}, failed rows: {failed}")
```

## Retrying with a limit

```python
import random
random.seed(3)

def flaky_api():
    if random.random() < 0.6:
        raise ConnectionError("server busy")
    return {"status": "ok"}

for attempt in range(1, 6):
    try:
        result = flaky_api()
        print(f"Success on attempt {attempt}: {result}")
        break
    except ConnectionError as e:
        print(f"Attempt {attempt} failed: {e}")
else:
    print("Gave up after 5 attempts")
```

> **In automation:** real retry code also waits between attempts (`time.sleep(2 ** attempt)`, called exponential backoff) so you don't hammer a busy server.

## assert: checking your assumptions

`assert condition, "message"` raises `AssertionError` if the condition is False. Use it to catch bugs during development (it's how this site checks your exercises), not to validate user input.

```python
def average(nums):
    assert len(nums) > 0, "need at least one number"
    return sum(nums) / len(nums)

print(average([2, 4]))
```

```exercise
id: errors-1
title: Safe number parser
Write `to_number(text)` that returns an int if possible, otherwise a float if possible, otherwise `None`. Leading and trailing spaces should be ignored.
---starter
def to_number(text):
    pass

print(to_number(" 42 "), to_number("3.5"), to_number("abc"))
---hint
Try `int(text)` in one try block; in its except, try `float(text)`; in that except, return None.
---solution
def to_number(text):
    text = text.strip()
    try:
        return int(text)
    except ValueError:
        try:
            return float(text)
        except ValueError:
            return None

print(to_number(" 42 "), to_number("3.5"), to_number("abc"))
---tests
assert to_number(" 42 ") == 42 and type(to_number("42")) is int, "' 42 ' becomes the int 42"
assert to_number("3.5") == 3.5, "'3.5' becomes 3.5"
assert to_number("abc") is None, "'abc' gives None"
```

```exercise
id: errors-2
title: Import orders, skip bad rows
Loop through `orders` (dicts). Add each valid order's `qty * price` to `revenue`. If a row is missing a key or has a value that can't be converted with `float()`, add its `id` to `bad_ids` instead and continue.
---starter
orders = [
    {"id": 1, "qty": "2", "price": "10.0"},
    {"id": 2, "qty": "x", "price": "5.0"},
    {"id": 3, "price": "8.0"},
    {"id": 4, "qty": "1", "price": "4.5"},
]
revenue = 0
bad_ids = []

print(revenue, bad_ids)
---hint
Inside the loop: `try: revenue += float(o["qty"]) * float(o["price"])` and `except (KeyError, ValueError): bad_ids.append(o["id"])`.
---solution
orders = [
    {"id": 1, "qty": "2", "price": "10.0"},
    {"id": 2, "qty": "x", "price": "5.0"},
    {"id": 3, "price": "8.0"},
    {"id": 4, "qty": "1", "price": "4.5"},
]
revenue = 0
bad_ids = []
for o in orders:
    try:
        revenue += float(o["qty"]) * float(o["price"])
    except (KeyError, ValueError):
        bad_ids.append(o["id"])
print(revenue, bad_ids)
---tests
assert revenue == 24.5, "revenue is 24.5"
assert bad_ids == [2, 3], "bad_ids is [2, 3]"
```

```exercise
id: errors-3
title: Validate with raise
Write `make_user(name, age)` that raises `ValueError` if `name` is empty (after stripping) or `age` is not between 0 and 130, and otherwise returns `{"name": name.strip(), "age": age}`.
---starter
def make_user(name, age):
    pass

print(make_user(" Asha ", 24))
---hint
`if not name.strip(): raise ValueError("name required")`
---solution
def make_user(name, age):
    if not name.strip():
        raise ValueError("name required")
    if not 0 <= age <= 130:
        raise ValueError("age out of range")
    return {"name": name.strip(), "age": age}

print(make_user(" Asha ", 24))
---tests
assert make_user(" Asha ", 24) == {"name": "Asha", "age": 24}, "valid input returns the dict"
def _raises(f, *a):
    try:
        f(*a)
    except ValueError:
        return True
    return False
assert _raises(make_user, "  ", 20), "an empty name raises ValueError"
assert _raises(make_user, "Bo", 200), "age 200 raises ValueError"
```

```quiz
? Which block runs only if NO exception happened?
- except
+ else
- finally
= `else` runs after `try` succeeds; `finally` always runs.
? `{"a": 1}["b"]` raises which exception?
- IndexError
+ KeyError
- ValueError
= A missing dictionary key raises KeyError.
? Why avoid `except: pass`?
+ It silently hides every error, including bugs and typos
- It is a SyntaxError
- It makes code slower
= Catch specific exceptions and handle or log them.
```
