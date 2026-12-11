## Build a list in one line

A **list comprehension** makes a new list from another sequence in a single, readable line.

Syntax: `[expression for item in iterable]`

```python
nums = [1, 2, 3, 4, 5]

squares = []
for n in nums:            # the long way
    squares.append(n * n)
print(squares)

squares = [n * n for n in nums]   # the comprehension way
print(squares)
```

Read it left to right: "make `n * n` for each `n` in `nums`".

## Filtering with if

Syntax: `[expression for item in iterable if condition]`

```python
nums = range(1, 11)
evens = [n for n in nums if n % 2 == 0]
print(evens)

files = ["a.pdf", "b.txt", "c.PDF", "d.jpg"]
pdfs = [f for f in files if f.lower().endswith(".pdf")]
print(pdfs)
```

## Transforming with if / else

When you want to **change** every item (not drop some), put the `if/else` **before** `for`:

```python
nums = [3, -1, 7, -4]
clean = [n if n > 0 else 0 for n in nums]
print(clean)

labels = ["pass" if s >= 50 else "fail" for s in [72, 45, 90]]
print(labels)
```

| Goal | Pattern |
|---|---|
| keep some items | `[x for x in items if test]` |
| change every item | `[a if test else b for x in items]` |

## Real-world examples

```python
emails = ["  Asha@X.com", "RAVI@y.com  ", ""]
cleaned = [e.strip().lower() for e in emails if e.strip()]
print(cleaned)

users = [{"name": "Asha", "active": True}, {"name": "Ravi", "active": False}]
active_names = [u["name"] for u in users if u["active"]]
print(active_names)

prices = ["12.50", "8", "3.25"]
total = sum(float(p) for p in prices)   # no [] needed inside sum()
print(total)
```

## Dict comprehensions

Syntax: `{key: value for item in iterable}`

```python
names = ["asha", "ravi", "meena"]
lengths = {n: len(n) for n in names}
print(lengths)

prices = {"tea": 2.5, "cake": 4.0, "coffee": 3.0}
with_tax = {item: round(p * 1.1, 2) for item, p in prices.items()}
cheap = {item: p for item, p in prices.items() if p < 3.5}
print(with_tax)
print(cheap)

swapped = {v: k for k, v in {"a": 1, "b": 2}.items()}
print(swapped)
```

## Set comprehensions

```python
emails = ["a@gmail.com", "b@yahoo.com", "c@gmail.com"]
domains = {e.split("@")[1] for e in emails}
print(domains)
```

## Nested comprehensions

```python
grid = [[1, 2, 3], [4, 5, 6]]
flat = [x for row in grid for x in row]   # loops in the same order as nested for-loops
print(flat)
table = [[r * c for c in range(1, 4)] for r in range(1, 4)]
print(table)
```

> **Tip:** if a comprehension needs more than one `for` and one `if`, or you have to read it twice, write a normal loop instead. Clear beats clever.

## Generator expressions

Round brackets make a **generator**: it produces values one at a time instead of building the whole list in memory. Great for big data and inside `sum()`, `max()`, `any()`, `all()`.

```python
nums = [4, 9, 16]
print(sum(n * 2 for n in nums))
print(any(n > 10 for n in nums))
print(all(n > 0 for n in nums))
```

```exercise
id: comprehensions-1
title: Clean product names
Use **one** list comprehension to make `clean`: each name stripped of spaces and in title case, skipping empty or blank entries.
---starter
names = ["  laptop stand", "USB HUB ", "   ", "desk lamp", ""]
clean = []
print(clean)
---hint
`[n.strip().title() for n in names if n.strip()]`
---solution
names = ["  laptop stand", "USB HUB ", "   ", "desk lamp", ""]
clean = [n.strip().title() for n in names if n.strip()]
print(clean)
---tests
assert clean == ["Laptop Stand", "Usb Hub", "Desk Lamp"], "clean is ['Laptop Stand', 'Usb Hub', 'Desk Lamp']"
```

```exercise
id: comprehensions-2
title: Price lookup
Use a dict comprehension to build `in_stock`: product name → price, only for products with `qty` above 0.
---starter
products = [
    {"name": "pen", "price": 1.2, "qty": 50},
    {"name": "book", "price": 12.0, "qty": 0},
    {"name": "bag", "price": 25.5, "qty": 3},
]
in_stock = {}
print(in_stock)
---hint
`{p["name"]: p["price"] for p in products if p["qty"] > 0}`
---solution
products = [
    {"name": "pen", "price": 1.2, "qty": 50},
    {"name": "book", "price": 12.0, "qty": 0},
    {"name": "bag", "price": 25.5, "qty": 3},
]
in_stock = {p["name"]: p["price"] for p in products if p["qty"] > 0}
print(in_stock)
---tests
assert in_stock == {"pen": 1.2, "bag": 25.5}, "in_stock is {'pen': 1.2, 'bag': 25.5}"
```

```quiz
? What is `[x * 2 for x in range(3)]`?
+ [0, 2, 4]
- [2, 4, 6]
- [0, 1, 2, 0, 1, 2]
= `range(3)` is 0, 1, 2, and each one is doubled.
? Where does an if/else go when you transform every item?
+ Before the `for`
- After the `for`
- It isn't allowed
= `[a if cond else b for x in items]`. A filter-only `if` goes after the `for`.
? What does `{n: n * n for n in [2, 3]}` create?
- A set
+ A dict {2: 4, 3: 9}
- A list of tuples
= Curly brackets with `key: value` make a dict comprehension.
```
