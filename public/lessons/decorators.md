## Functions inside functions (closures)

A function can define another function inside it, and the inner one **remembers** the variables around it, even after the outer function has finished. That's a **closure**.

```python
def make_multiplier(n):
    def multiply(x):
        return x * n          # remembers n
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5))
```

```python
def make_counter():
    count = 0
    def click():
        nonlocal count        # change the outer variable
        count += 1
        return count
    return click

c = make_counter()
print(c(), c(), c())
```

## What is a decorator?

A **decorator** is a function that takes a function and returns a new function that **adds behaviour** (logging, timing, retrying, checking permissions) without changing the original code.

```python
def shout(func):
    def wrapper():
        result = func()
        return result.upper() + "!"
    return wrapper

def greet():
    return "hello"

greet = shout(greet)      # wrap it by hand
print(greet())
```

The `@` syntax does that wrapping for you:

```python
def shout(func):
    def wrapper():
        return func().upper() + "!"
    return wrapper

@shout                    # same as: greet = shout(greet)
def greet():
    return "hello"

print(greet())
```

## A proper decorator template

Real decorators accept any arguments with `*args, **kwargs` and use `functools.wraps` to keep the original function's name and docstring:

```python
import functools, time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        ms = (time.perf_counter() - start) * 1000
        print(f"{func.__name__} took {ms:.1f} ms")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(i * i for i in range(n))

print(slow_sum(200_000))
print(slow_sum.__name__)    # 'slow_sum' thanks to wraps
```

> **Tip:** copy this template whenever you write a decorator: `@wraps`, `*args, **kwargs`, and `return result`.

## Useful decorator examples

### Logging calls

```python
import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"→ {func.__name__}{args} {kwargs or ''}")
        result = func(*args, **kwargs)
        print(f"← {func.__name__} returned {result!r}")
        return result
    return wrapper

@log_calls
def add(a, b):
    return a + b

add(2, 3)
```

### Decorators with arguments: retry

To give a decorator settings, add one more layer of function:

```python
import functools, random
random.seed(1)

def retry(times=3):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as e:
                    print(f"attempt {attempt} failed: {e}")
            raise ConnectionError(f"failed after {times} attempts")
        return wrapper
    return decorator

@retry(times=4)
def call_api():
    if random.random() < 0.7:
        raise ConnectionError("timeout")
    return "200 OK"

print(call_api())
```

> **In automation:** a `@retry` decorator around API calls is one of the most useful things you'll write. The `tenacity` library offers a polished version.

### Caching results

`functools.lru_cache` (or `functools.cache`) remembers results so repeated calls are instant:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
print(fib.cache_info())
```

You've already used built-in decorators: `@property`, `@classmethod`, `@staticmethod` and `@dataclass`. Web frameworks use them heavily, as in FastAPI's `@app.get("/")`.

## Context managers: the with statement

A **context manager** sets something up and **guarantees** cleanup, even if an error happens. `with open(...)` is the classic: the file is always closed.

```python
with open("demo.txt", "w") as f:
    f.write("hi")
print(f.closed)
```

### Writing your own with contextlib

```python
from contextlib import contextmanager
import time

@contextmanager
def timed(label):
    start = time.perf_counter()
    try:
        yield                       # the with-block runs here
    finally:
        print(f"{label}: {time.perf_counter() - start:.3f}s")

with timed("building list"):
    data = [i ** 2 for i in range(300_000)]
```

Everything before `yield` is setup; everything after (in `finally`) is cleanup.

### As a class: __enter__ and __exit__

```python
class Step:
    def __init__(self, name):
        self.name = name
    def __enter__(self):
        print(f"[start] {self.name}")
        return self
    def __exit__(self, exc_type, exc, tb):
        status = "failed" if exc_type else "ok"
        print(f"[end] {self.name}: {status}")
        return False                # don't hide errors

with Step("download"):
    print("downloading…")

try:
    with Step("upload"):
        raise RuntimeError("network down")
except RuntimeError:
    pass
```

| Common context managers | Cleans up |
|---|---|
| `open(...)` | closes the file |
| `requests.Session()` | closes connections |
| `sqlite3.connect(...)` | commits or rolls back |
| `tempfile.TemporaryDirectory()` | deletes the temp folder |
| `contextlib.suppress(Error)` | ignores one specific error |

```exercise
id: decorators-1
title: Count calls
Write a decorator `count_calls` that counts how many times the decorated function is called, storing the number in an attribute `wrapper.calls` (start at 0). Use `functools.wraps`.
---starter
import functools

def count_calls(func):
    pass

@count_calls
def hello():
    return "hi"

hello(); hello()
print(hello.calls)
---hint
Inside `count_calls`: define `wrapper(*args, **kwargs)` which does `wrapper.calls += 1` then returns `func(*args, **kwargs)`. After defining it, set `wrapper.calls = 0` and `return wrapper`.
---solution
import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@count_calls
def hello():
    return "hi"

hello(); hello()
print(hello.calls)
---tests
def _f(x, y=1):
    return x + y
_f = count_calls(_f)
assert _f.calls == 0, "calls starts at 0"
assert _f(2, y=3) == 5, "the wrapped function still returns its result and accepts arguments"
_f(1); _f(1)
assert _f.calls == 3, "calls counts every call"
assert _f.__name__ == "_f", "functools.wraps keeps the function name"
```

```exercise
id: decorators-2
title: Require positive numbers
Write a decorator `positive_only` that raises `ValueError` if any positional argument is a number less than or equal to 0, and otherwise calls the function normally.
---starter
import functools

def positive_only(func):
    pass

@positive_only
def area(w, h):
    return w * h

print(area(3, 4))
---hint
In the wrapper: `for a in args: if isinstance(a, (int, float)) and a <= 0: raise ValueError(...)`.
---solution
import functools

def positive_only(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        for a in args:
            if isinstance(a, (int, float)) and a <= 0:
                raise ValueError(f"{func.__name__} needs positive numbers, got {a}")
        return func(*args, **kwargs)
    return wrapper

@positive_only
def area(w, h):
    return w * h

print(area(3, 4))
---tests
assert area(3, 4) == 12, "area(3, 4) still returns 12"
def _bad():
    try:
        area(3, -1)
    except ValueError:
        return True
    return False
assert _bad(), "area(3, -1) raises ValueError"
```

```quiz
? `@timer` above `def f():` is the same as…
+ f = timer(f)
- timer = f(timer)
- f = timer()
= A decorator replaces the function with whatever the decorator returns.
? Why use `functools.wraps` in a decorator?
+ To keep the original function's name and docstring
- To make it run faster
- It's required for @ syntax
= Without it, the function's `__name__` becomes "wrapper".
? What does a `with` block guarantee?
+ Cleanup runs even if an error happens inside the block
- The code runs twice
- Errors are hidden
= Context managers always run their exit/cleanup code.
```
