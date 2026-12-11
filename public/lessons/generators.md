## Iterables and iterators

An **iterable** is anything you can loop over: lists, strings, dicts, files, ranges. Behind every `for` loop, Python asks the iterable for an **iterator** with `iter()`, then calls `next()` until it runs out.

```python
colors = ["red", "green", "blue"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("No more items")
```

That's exactly what this does for you:

```python
for c in ["red", "green", "blue"]:
    print(c)
```

> **Careful:** an iterator can only be used **once**. After it's used up, looping again gives nothing.

```python
nums = map(int, ["1", "2", "3"])   # map returns an iterator
print(list(nums))
print(list(nums))                  # empty the second time!
```

## Generators: functions that yield

A **generator function** uses `yield` instead of `return`. Each `yield` hands out one value and **pauses** the function, right there, until the next value is requested.

```python
def countdown(n):
    print("Starting")
    while n > 0:
        yield n
        n -= 1
    print("Finished")

for x in countdown(3):
    print(x)
```

```python
def countdown(n):
    while n > 0:
        yield n
        n -= 1

g = countdown(3)
print(g)            # a generator object; nothing has run yet
print(next(g), next(g), next(g))
```

## Why generators? Memory and speed

A list stores **every** value in memory. A generator produces values **one at a time**, so it can handle huge or even endless streams.

```python
import sys
big_list = [n * n for n in range(1_000_000)]
big_gen = (n * n for n in range(1_000_000))     # generator expression: ( ) not [ ]
print(sys.getsizeof(big_list), "bytes for the list")
print(sys.getsizeof(big_gen), "bytes for the generator")
print(sum(big_gen))
```

| | List | Generator |
|---|---|---|
| memory | holds everything | one item at a time |
| reuse | loop as often as you like | once |
| `len()` and indexing | yes | no |
| best for | small data you reuse | big data, streams, pipelines |

## Endless generators

```python
from itertools import islice

def ids(prefix):
    n = 1
    while True:              # endless, which is fine because values are produced on demand
        yield f"{prefix}-{n:04d}"
        n += 1

print(list(islice(ids("INV"), 5)))
```

## Data pipelines

Chain generators so each step processes one item and passes it on. This is how you'd process a 10 GB log file with very little memory:

```py-local
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n")
```

Here's the same idea with in-memory data:

```python
log = """INFO start
ERROR db timeout
INFO user login
ERROR payment failed
WARN slow""".splitlines()

def only_errors(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line

def messages(lines):
    for line in lines:
        yield line.split(" ", 1)[1]

for msg in messages(only_errors(log)):
    print(msg)
```

## Paginating an API with a generator

Real APIs return results in **pages**. A generator can hide the paging so callers just loop over items:

```python
FAKE_API = {1: ["a", "b"], 2: ["c", "d"], 3: ["e"]}

def fetch_page(page):               # pretend this calls a web API
    return {"items": FAKE_API.get(page, []), "has_more": page < 3}

def all_items():
    page = 1
    while True:
        data = fetch_page(page)
        yield from data["items"]    # yield each item from a list
        if not data["has_more"]:
            break
        page += 1

print(list(all_items()))
```

`yield from iterable` yields every item of another iterable.

> **In automation:** this pattern turns "page 1, page 2, page 3…" into a simple `for item in all_items():`.

## Making your own iterable class

Give a class an `__iter__` method that's a generator:

```python
class Batch:
    def __init__(self, items, size):
        self.items, self.size = items, size
    def __iter__(self):
        for i in range(0, len(self.items), self.size):
            yield self.items[i:i + self.size]

for chunk in Batch(list(range(7)), 3):
    print(chunk)
```

```exercise
id: generators-1
title: Even numbers generator
Write a generator function `evens(limit)` that yields even numbers from 0 up to and including `limit`. Then set `first_five` to a list of the first five values from `evens(100)` using `itertools.islice`.
---starter
from itertools import islice

def evens(limit):
    pass

---hint
`for n in range(0, limit + 1, 2): yield n`. Then `list(islice(evens(100), 5))`.
---solution
from itertools import islice

def evens(limit):
    for n in range(0, limit + 1, 2):
        yield n

first_five = list(islice(evens(100), 5))
print(first_five)
---tests
import types as _t
assert isinstance(evens(4), _t.GeneratorType), "evens() returns a generator (uses yield)"
assert list(evens(6)) == [0, 2, 4, 6], "evens(6) yields 0, 2, 4, 6"
assert first_five == [0, 2, 4, 6, 8], "first_five is [0, 2, 4, 6, 8]"
```

```exercise
id: generators-2
title: Chunk a list
Write a generator `chunks(items, size)` that yields lists of up to `size` items. `list(chunks([1, 2, 3, 4, 5], 2))` should be `[[1, 2], [3, 4], [5]]`.
---starter
def chunks(items, size):
    pass

print(list(chunks([1, 2, 3, 4, 5], 2)))
---hint
`for i in range(0, len(items), size): yield items[i:i + size]`
---solution
def chunks(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

print(list(chunks([1, 2, 3, 4, 5], 2)))
---tests
assert list(chunks([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]], "chunks of 2"
assert list(chunks(list(range(6)), 3)) == [[0, 1, 2], [3, 4, 5]], "chunks of 3"
assert list(chunks([], 3)) == [], "an empty list gives no chunks"
```

```quiz
? What does `yield` do?
+ Hands out a value and pauses the function until the next one is requested
- Ends the function like return
- Prints a value
= Generators resume right after the last yield.
? Which creates a generator expression?
- [x * 2 for x in nums]
+ (x * 2 for x in nums)
- {x * 2 for x in nums}
= Round brackets make a generator; square brackets make a list.
? Why use a generator for a huge file?
+ It processes one item at a time, using little memory
- It reads the file faster from disk
- It can be indexed like a list
= Generators avoid loading everything into memory.
```
