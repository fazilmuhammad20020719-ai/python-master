Every common Python error in one place. For each one you get **what it means**, a **broken example** (press Run to see the real error message) and the **fix**. Boxes marked ❌ fail on purpose; boxes marked ✅ show the fixed version.

## How to read an error message

When Python hits an error it prints a **traceback**. Read it **from the bottom up**:

```text
Traceback (most recent call last):
  File "shop.py", line 7, in <module>          ← 2. where: file and line
    total = price * qty
            ~~~~~~^~~~~
TypeError: can't multiply sequence by non-int of type 'str'   ← 1. what went wrong
```

1. **Last line**: the error **type** (`TypeError`) and a **message** explaining it.
2. **Lines above**: the **file and line number**, with the exact spot marked by `^`.
3. If several `File` lines appear, the **last** one is where it broke; the ones above show which functions called it.

> **Tip:** copy the last line into a search engine or ask an AI assistant to explain it. Almost every error message has been seen thousands of times before.

## The 3 kinds of errors

| Kind | When | Does Python tell you? | Example |
|---|---|---|---|
| **Syntax errors** | before the code runs | ✅ immediately | missing `)` or `:` |
| **Runtime errors (exceptions)** | while it runs | ✅ with a traceback | dividing by zero |
| **Logical errors** | never: the code runs fine | ❌ you must find them | wrong formula, wrong answer |

## Syntax errors: Python can't read your code

### SyntaxError

**Means:** the code breaks Python's grammar rules, so **nothing runs at all**, not even the lines before the mistake.

**Common causes:** missing bracket, quote or colon; `=` instead of `==`; a misspelled keyword.

```python
# ❌ raises SyntaxError
age = 20
if age >= 18
    print("adult")
```

```python
# ✅ fixed: if-lines end with a colon
age = 20
if age >= 18:
    print("adult")
```

| Message | Usually means |
|---|---|
| `'(' was never closed` | missing `)` |
| `expected ':'` | missing colon after `if`, `for`, `def`, `while`, `class` |
| `unterminated string literal` | missing closing quote |
| `invalid syntax. Maybe you meant '==' or ':=' instead of '='?` | used `=` in a condition |
| `invalid decimal literal` | a name starting with a digit, like `2nd_place` |

### IndentationError

**Means:** the spaces at the start of a line are wrong. Python uses indentation to know which lines belong to an `if`, loop or function.

```python
# ❌ raises IndentationError
def greet():
print("Hello")
```

```python
# ✅ fixed: the body of a function is indented 4 spaces
def greet():
    print("Hello")
greet()
```

Also caused by an **unexpected indent** (a line indented for no reason) or an `if` with nothing inside it.

### TabError

**Means:** tabs and spaces are mixed in the same block. (This example uses `exec` to build the bad code, because the editor here turns tabs into spaces for you.)

```python
# ❌ raises TabError
bad_code = "if True:\n\tx = 1\n        y = 2"
exec(bad_code)
```

> **Tip:** set your editor to insert 4 spaces when you press Tab. VS Code does this by default for Python.

## Name and type errors

### NameError

**Means:** you used a name Python doesn't know: a typo, a variable used before it's created, or a missing import.

```python
# ❌ raises NameError
message = "hi"
print(mesage)
```

```python
# ✅ fixed: spelling matches exactly (names are case-sensitive)
message = "hi"
print(message)
```

Python 3.12 often suggests the fix: `name 'mesage' is not defined. Did you mean: 'message'?`

### UnboundLocalError

**Means:** inside a function, you read a variable **before** assigning it, but because you assign it later in the same function, Python treats it as local.

```python
# ❌ raises UnboundLocalError
count = 0
def add_one():
    count = count + 1
add_one()
```

```python
# ✅ fixed: pass the value in and return the result
count = 0
def add_one(n):
    return n + 1
count = add_one(count)
print(count)
```

### TypeError

**Means:** the operation doesn't work with that **type** of value: adding text to a number, calling something that isn't a function, or giving a function the wrong number of arguments.

```python
# ❌ raises TypeError
age = 25
print("Age: " + age)
```

```python
# ✅ fixed: convert, or (better) use an f-string
age = 25
print("Age: " + str(age))
print(f"Age: {age}")
```

More ways to get it:

```python
# ❌ raises TypeError
def area(w, h):
    return w * h
print(area(5))
```

| Message | Usually means |
|---|---|
| `can only concatenate str (not "int") to str` | `"text" + number`: use `str()` or an f-string |
| `unsupported operand type(s) for +: 'int' and 'str'` | a number that's really text: use `int()` / `float()` |
| `missing 1 required positional argument` | called a function with too few arguments |
| `'NoneType' object is not subscriptable` | a function returned `None` (it printed instead of returning) |
| `'int' object is not callable` | brackets after a number, or a variable named like a function (`sum = 5`) |
| `unhashable type: 'list'` | used a list as a dict key or set item: use a tuple |

### AttributeError

**Means:** that object doesn't have the method or attribute you asked for, often because the value is a different type than you think (very often `None`).

```python
# ❌ raises AttributeError
numbers = [3, 1, 2]
numbers = numbers.sort()   # sort() returns None!
print(numbers.append(4))
```

```python
# ✅ fixed: sort() changes the list in place; don't store its result
numbers = [3, 1, 2]
numbers.sort()
numbers.append(4)
print(numbers)
```

> **Tip:** when you see `'NoneType' object has no attribute ...`, find where that variable became `None`.

## Value and lookup errors

### ValueError

**Means:** the **type** is right but the **value** isn't usable, like turning `"abc"` into a number.

```python
# ❌ raises ValueError
price = int("12.50")
```

```python
# ✅ fixed: use float() for decimals, and handle bad input with try/except
price = float("12.50")
print(price)

for text in ["42", "abc"]:
    try:
        print(int(text))
    except ValueError:
        print(f"{text!r} is not a whole number")
```

Other causes: unpacking the wrong number of values (`a, b = [1, 2, 3]`), `list.remove(x)` when `x` isn't in the list, and dates that don't exist.

### IndexError

**Means:** you asked for a **position** that doesn't exist in a list, tuple or string.

```python
# ❌ raises IndexError
colors = ["red", "green", "blue"]
print(colors[3])
```

```python
# ✅ fixed: positions go from 0 to len - 1; use [-1] for the last item
colors = ["red", "green", "blue"]
print(colors[2], colors[-1], len(colors))
empty = []
print(empty[0] if empty else "list is empty")
```

### KeyError

**Means:** the **key** isn't in the dictionary. Very common with API data, where fields are sometimes missing.

```python
# ❌ raises KeyError
user = {"name": "Asha", "email": "asha@x.com"}
print(user["phone"])
```

```python
# ✅ fixed: use .get() with a default, or check with "in"
user = {"name": "Asha", "email": "asha@x.com"}
print(user.get("phone", "not given"))
if "email" in user:
    print(user["email"])
```

## Maths errors

### ZeroDivisionError

**Means:** you divided by zero, often an empty list's length or a count that's still 0.

```python
# ❌ raises ZeroDivisionError
scores = []
average = sum(scores) / len(scores)
```

```python
# ✅ fixed: check before dividing
scores = []
average = sum(scores) / len(scores) if scores else 0
print(average)
```

### OverflowError

**Means:** a **float** result is too big to store. (Python ints can grow without limit; floats can't.)

```python
# ❌ raises OverflowError
print(2.0 ** 10000)
```

```python
# ✅ fixed: use an int if you really need huge whole numbers
big = 2 ** 10000
print(len(str(big)), "digits")
```

## Import errors

### ModuleNotFoundError

**Means:** Python can't find the module: it's misspelled, or not installed **in the Python you're using** (often the wrong virtual environment).

```python
# ❌ raises ModuleNotFoundError
import maths
```

```python
# ✅ fixed: the module is called math
import math
print(math.sqrt(49))
```

On your PC, for a package from PyPI the fix is usually:

```powershell
pip install requests
python -m pip install requests
```

### ImportError

**Means:** the module exists, but the **name** you're importing from it doesn't (or there's a circular import between your files).

```python
# ❌ raises ImportError
from math import square_root
```

```python
# ✅ fixed
from math import sqrt
print(sqrt(81))
```

## File and system errors

### FileNotFoundError

**Means:** the file or folder path doesn't exist, often because the script is running from a different folder than you think.

```python
# ❌ raises FileNotFoundError
with open("report_2026.csv") as f:
    print(f.read())
```

```python
# ✅ fixed: check the path first (or create the file)
from pathlib import Path
path = Path("report_2026.csv")
if path.exists():
    print(path.read_text())
else:
    print(f"{path} not found in {Path.cwd()}")
```

### IsADirectoryError and NotADirectoryError

**Means:** you treated a folder as a file, or a file as a folder.

```python
# ❌ raises IsADirectoryError
from pathlib import Path
Path("reports").mkdir(exist_ok=True)
open("reports").read()
```

### PermissionError

**Means:** you don't have permission: the file is open in Excel, it's read-only, or it's a protected system folder.

```py-local
open("C:/Windows/test.txt", "w")   # PermissionError on most PCs
```

**Fix:** close the file in other programs, save to a folder you own (like Documents), or check the file isn't read-only.

### UnicodeDecodeError

**Means:** the file's text encoding doesn't match how you're reading it. Very common on Windows with CSV files.

```python
# ❌ raises UnicodeDecodeError
data = "café".encode("latin-1")
print(data.decode("utf-8"))
```

```python
# ✅ fixed: decode with the right encoding
data = "café".encode("latin-1")
print(data.decode("latin-1"))
```

When opening files, always say which encoding: `open(path, encoding="utf-8")`. For Excel CSV exports, try `encoding="utf-8-sig"` or `"cp1252"`.

## Loops, iteration and recursion

### StopIteration

**Means:** `next()` was called on an iterator that has run out of items. (`for` loops handle this for you.)

```python
# the third next() raises StopIteration: the iterator is empty
it = iter([1, 2])
print(next(it), next(it))
try:
    next(it)
except StopIteration as e:
    print("Error raised:", type(e).__name__)
```

On your PC, a bare `next(it)` at the end prints a `StopIteration` traceback. (Inside a generator or `async` code, Python turns it into `RuntimeError: ... raised StopIteration` instead.)

```python
# ✅ fixed: give next() a default value
it = iter([1, 2])
print(next(it), next(it), next(it, "done"))
```

### RecursionError

**Means:** a function called itself too many times (about 1,000) because it never reaches a **base case**.

```python
# ❌ raises RecursionError
def countdown(n):
    print(n) if n % 200 == 0 else None
    countdown(n - 1)
countdown(600)
```

```python
# ✅ fixed: a base case stops the recursion
def countdown(n):
    if n == 0:
        print("liftoff")
        return
    countdown(n - 1)
countdown(600)
```

### RuntimeError: dictionary changed size during iteration

**Means:** you added or removed dictionary keys while looping over that same dictionary.

```python
# ❌ raises RuntimeError
stock = {"pen": 0, "ink": 5, "pad": 0}
for item in stock:
    if stock[item] == 0:
        del stock[item]
```

```python
# ✅ fixed: loop over a copy of the keys, or build a new dict
stock = {"pen": 0, "ink": 5, "pad": 0}
for item in list(stock):
    if stock[item] == 0:
        del stock[item]
print(stock)
print({k: v for k, v in {"a": 0, "b": 2}.items() if v})
```

## Errors you'll meet in bigger programs

### AssertionError

**Means:** an `assert` check failed. Tests (and this site's exercises) use it.

```python
# ❌ raises AssertionError
def apply_discount(price, pct):
    return price - price * pct
assert apply_discount(100, 10) == 90, "10% off 100 should be 90"
```

```python
# ✅ fixed: the percentage must be divided by 100
def apply_discount(price, pct):
    return price - price * pct / 100
assert apply_discount(100, 10) == 90, "10% off 100 should be 90"
print("test passed")
```

### NotImplementedError

**Means:** a method was meant to be written by a child class, but wasn't.

```python
# ❌ raises NotImplementedError
class Exporter:
    def export(self, rows):
        raise NotImplementedError("subclasses must implement export()")

class CsvExporter(Exporter):
    pass

CsvExporter().export([[1, 2]])
```

### Errors from outside your program

These come from the network, the operating system or you. They're shown here, but run them on your PC:

| Error | When | What to do |
|---|---|---|
| `ConnectionError` | no internet, or the server is down | retry with a delay, then log and move on |
| `TimeoutError` / `requests.exceptions.Timeout` | the server is too slow | always pass `timeout=`; retry |
| `requests.exceptions.HTTPError` | status 4xx or 5xx after `raise_for_status()` | 4xx: fix the request; 5xx: retry later |
| `json.JSONDecodeError` (a `ValueError`) | the response isn't valid JSON | print `r.text[:200]` to see what you got |
| `KeyboardInterrupt` | you pressed **Ctrl + C** | not a bug: it's how you stop a running script |
| `MemoryError` | you loaded something enormous | process data in chunks or with generators |

```python
import json
try:
    json.loads("<html>Server error</html>")
except json.JSONDecodeError as e:
    print("Not JSON:", e)
```

## Logical errors: no message, wrong answer

These are the hardest, because Python is happy and your result is simply wrong.

```python
# ❌ wrong answer, no error: the average of 10 and 20 should be 15
a, b = 10, 20
average = a + b / 2
print(average)
```

```python
# ✅ fixed: brackets make the addition happen first
a, b = 10, 20
average = (a + b) / 2
print(average)
```

| Common logical error | Example |
|---|---|
| operator precedence | `a + b / 2` instead of `(a + b) / 2` |
| off-by-one | `range(1, 10)` stops at 9 |
| wrong comparison | `>` where you meant `>=` |
| `=` vs `==` confusion in your head | resetting a value instead of checking it |
| changing a shared list | `b = a` then `b.append(...)` also changes `a` |
| integer division | `//` where you wanted `/` |
| wrong indentation | a line inside a loop that should be after it |

**How to find them:** print values along the way (`print(f"{a=} {b=}")`), use the VS Code debugger, and write small tests with `assert`.

## The exception family tree

Exceptions are classes in a family tree. Catching a parent catches all its children:

```text
BaseException
 ├── KeyboardInterrupt, SystemExit         ← don't catch these by accident
 └── Exception                              ← "any normal error"
      ├── ArithmeticError → ZeroDivisionError, OverflowError
      ├── LookupError     → IndexError, KeyError
      ├── OSError         → FileNotFoundError, PermissionError, IsADirectoryError,
      │                     TimeoutError, ConnectionError
      ├── ValueError      → UnicodeDecodeError, json.JSONDecodeError
      ├── NameError       → UnboundLocalError
      ├── RuntimeError    → RecursionError, NotImplementedError
      ├── ImportError     → ModuleNotFoundError
      ├── SyntaxError     → IndentationError → TabError
      └── TypeError, AttributeError, StopIteration, AssertionError …
```

```python
data = {"items": [10, 20]}
for get in (lambda: data["items"][5], lambda: data["missing"]):
    try:
        get()
    except LookupError as e:          # catches IndexError AND KeyError
        print(type(e).__name__, "caught by LookupError:", e)

print(issubclass(FileNotFoundError, OSError), issubclass(KeyError, LookupError))
```

See every built-in exception in your Python version:

```python
import builtins
names = sorted(n for n in dir(builtins) if n.endswith(("Error", "Exception")))
print(len(names), "built-in error types:")
print(", ".join(names))
```

## Quick fix table

| Error | First thing to check |
|---|---|
| `SyntaxError` | brackets, quotes and colons on that line **and the line above** |
| `IndentationError` | 4 spaces per level; no stray spaces |
| `NameError` | spelling and capitals; created before use; imported |
| `TypeError` | types of the values: `print(type(x))` |
| `AttributeError` | is the value `None` or a different type than you think? |
| `ValueError` | the actual text you're converting: `print(repr(x))` |
| `IndexError` | `len()` of the list; is it empty? |
| `KeyError` | `print(d.keys())`; use `.get()` |
| `ZeroDivisionError` | is the list empty or the count still 0? |
| `ModuleNotFoundError` | spelling; `pip install`; the right venv is active |
| `FileNotFoundError` | `print(Path.cwd())`; the exact file name and extension |
| `UnicodeDecodeError` | add `encoding="utf-8"` (or `"utf-8-sig"`) |
| `RecursionError` | is there a base case, and does every call get closer to it? |

To learn how to **handle** errors so your program keeps going, with `try`, `except`, `else`, `finally` and `raise`, see the lesson [Errors and exceptions](#errors).

```exercise
id: error-types-1
title: Name that error
Write `error_name(code)` that runs the Python text `code` with `exec(code, {})` and returns the **name** of the exception it raises (like `"ZeroDivisionError"`), or `"no error"` if it runs fine.
---starter
def error_name(code):
    pass

print(error_name("1 / 0"))
print(error_name("int('abc')"))
print(error_name("x = 5"))
---hint
Wrap `exec(code, {})` in `try`, catch `Exception as e`, and return `type(e).__name__`. Return `"no error"` after the try block.
---solution
def error_name(code):
    try:
        exec(code, {})
    except Exception as e:
        return type(e).__name__
    return "no error"

print(error_name("1 / 0"))
print(error_name("int('abc')"))
print(error_name("x = 5"))
---tests
assert error_name("1 / 0") == "ZeroDivisionError", "1 / 0 → ZeroDivisionError"
assert error_name("int('abc')") == "ValueError", "int('abc') → ValueError"
assert error_name("[1, 2][5]") == "IndexError", "[1, 2][5] → IndexError"
assert error_name("{'a': 1}['b']") == "KeyError", "{'a': 1}['b'] → KeyError"
assert error_name("print(") == "SyntaxError", "print( → SyntaxError"
assert error_name("undefined_name") == "NameError", "undefined_name → NameError"
assert error_name("x = 5") == "no error", "valid code → 'no error'"
```

```exercise
id: error-types-2
title: Fix three bugs
This order summary has **three** errors: a `NameError`, a `TypeError` and a `KeyError`. Fix them so it prints `Asha owes 450` and sets `total` to `450`.
---starter
order = {"customer": "Asha", "items": [{"price": 150, "qty": 2}, {"price": 75, "qty": 2}]}

total = 0
for item in order["items"]:
    total += item["price"] * item["quantity"]
print(order["customer"] + " owes " + totl)
---hint
The dict key is `"qty"`, not `"quantity"`. The variable is `total`, not `totl`. You can't join a str and an int with `+`: use `str(total)` or an f-string.
---solution
order = {"customer": "Asha", "items": [{"price": 150, "qty": 2}, {"price": 75, "qty": 2}]}

total = 0
for item in order["items"]:
    total += item["price"] * item["qty"]
print(f"{order['customer']} owes {total}")
---tests
assert total == 450, "total is 450"
assert "Asha owes 450" in OUTPUT, "prints 'Asha owes 450'"
```

```exercise
id: error-types-3
title: Find the logical error
`average_score` runs without any error message but gives the wrong answer. Fix it so it returns the correct average, and returns `0` for an empty list (instead of crashing).
---starter
def average_score(scores):
    total = 0
    for s in scores:
        total = s
    return total / len(scores)

print(average_score([80, 90, 100]))
---hint
`total = s` replaces the total each time instead of adding to it: use `total += s`. Check `if not scores: return 0` first to avoid ZeroDivisionError.
---solution
def average_score(scores):
    if not scores:
        return 0
    total = 0
    for s in scores:
        total += s
    return total / len(scores)

print(average_score([80, 90, 100]))
---tests
assert average_score([80, 90, 100]) == 90, "average of 80, 90, 100 is 90"
assert average_score([5]) == 5, "average of [5] is 5"
assert average_score([]) == 0, "an empty list gives 0 instead of crashing"
```

```quiz
? Which error happens before ANY of your code runs?
+ SyntaxError
- ValueError
- ZeroDivisionError
= Python must understand the whole file first, so grammar mistakes stop everything.
? `int("12.5")` raises…
- TypeError
+ ValueError
- SyntaxError
= The type (str) is fine for int(), but this value can't be a whole number.
? `{"a": 1}["b"]` raises…
- IndexError
+ KeyError
- NameError
= Missing dictionary keys raise KeyError. Lists use IndexError.
? `'NoneType' object has no attribute 'append'` most likely means…
+ A variable became None, e.g. from `x = x.sort()`
- The list module isn't installed
- You need to import append
= Methods like sort() return None; find where the variable became None.
? `except LookupError:` catches…
+ Both IndexError and KeyError
- Only KeyError
- Every error
= LookupError is the parent class of IndexError and KeyError.
? Which kind of error gives no message at all?
- Syntax error
- Runtime error
+ Logical error
= The code runs fine but the result is wrong; tests and printing values help find it.
```
