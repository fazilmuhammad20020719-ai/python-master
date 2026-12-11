## What is a list?

A list holds **many values in order**, inside square brackets. It can grow, shrink and change (it is **mutable**).

```python
emails = ["asha@x.com", "ravi@y.com", "meena@z.com"]
numbers = [4, 8, 15, 16, 23, 42]
mixed = ["text", 3, 2.5, True, None]
empty = []
print(emails)
print(len(numbers))
print(type(emails))
```

## Indexing and slicing

Lists use the same indexing and slicing as strings.

```python
colors = ["red", "green", "blue", "yellow", "purple"]
print(colors[0], colors[-1])
print(colors[1:3])
print(colors[::-1])
colors[1] = "lime"        # lists CAN be changed in place
print(colors)
```

## Adding items

| Method | What it does |
|---|---|
| `lst.append(x)` | add one item at the end |
| `lst.insert(i, x)` | add at position i |
| `lst.extend(other)` | add every item from another list |
| `lst + other` | make a new joined list |

```python
tasks = ["email"]
tasks.append("report")
tasks.insert(0, "coffee")
tasks.extend(["call", "review"])
print(tasks)
```

## Removing items

| Method | What it does |
|---|---|
| `lst.remove(x)` | remove the first matching value (error if missing) |
| `lst.pop()` | remove and return the last item |
| `lst.pop(i)` | remove and return the item at index i |
| `del lst[i]` | delete by index or slice |
| `lst.clear()` | remove everything |

```python
queue = ["a", "b", "c", "d"]
queue.remove("b")
last = queue.pop()
first = queue.pop(0)
print(queue, last, first)
```

## Searching and counting

```python
scores = [70, 85, 92, 85, 60]
print(85 in scores)
print(scores.index(92))     # position of the first 92
print(scores.count(85))
print(len(scores), sum(scores), min(scores), max(scores))
print(f"average: {sum(scores) / len(scores):.1f}")
```

## Sorting

| Code | Effect |
|---|---|
| `lst.sort()` | sorts **this** list in place, returns `None` |
| `sorted(lst)` | returns a **new** sorted list, original unchanged |
| `reverse=True` | largest first |
| `key=...` | sort by something else, like length |

```python
nums = [5, 2, 9, 1]
print(sorted(nums), nums)
nums.sort(reverse=True)
print(nums)
names = ["Ravi", "asha", "Meena", "bo"]
print(sorted(names))                  # capitals sort before lowercase
print(sorted(names, key=str.lower))   # case-insensitive
print(sorted(names, key=len))         # by length
```

> **Common mistake:** `nums = nums.sort()` sets `nums` to `None`, because `.sort()` changes the list and returns nothing.

## Copying: a surprising trap

Assigning a list to a new name does **not** copy it. Both names point at the same list.

```python
a = [1, 2, 3]
b = a           # same list, two names
b.append(4)
print(a)        # a changed too!

c = a.copy()    # a real copy (also: a[:] or list(a))
c.append(5)
print(a, c)
```

## Nested lists (tables)

```python
grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]
print(grid[1][2])          # row 1, column 2
for row in grid:
    print(row)
rows = [["Name", "Score"], ["Asha", 91], ["Ravi", 84]]
for name, score in rows[1:]:
    print(f"{name}: {score}")
```

> **In automation:** rows read from a CSV file or a Google Sheet come back as a list of lists, exactly like `rows` above.

## Unpacking

```python
point = [3, 7]
x, y = point
first, *rest = [10, 20, 30, 40]
print(x, y, first, rest)
```

## Lists and loops together

```python
prices = [120, 45, 300, 80]
expensive = []
for p in prices:
    if p > 100:
        expensive.append(p)
print(expensive)

with_tax = []
for p in prices:
    with_tax.append(round(p * 1.18, 2))
print(with_tax)
```

> **Careful:** don't remove items from a list while looping over it. Build a new list instead (as above), or loop over a copy.

```exercise
id: lists-1
title: Shopping list manager
Start with `cart = ["milk", "bread"]`. Add `"eggs"` at the end, insert `"coffee"` at the front, remove `"bread"`, then sort the list alphabetically in place.
---starter
cart = ["milk", "bread"]

print(cart)
---hint
Use `append`, `insert(0, ...)`, `remove`, then `sort()`.
---solution
cart = ["milk", "bread"]
cart.append("eggs")
cart.insert(0, "coffee")
cart.remove("bread")
cart.sort()
print(cart)
---tests
assert cart == ["coffee", "eggs", "milk"], "cart is ['coffee', 'eggs', 'milk']"
```

```exercise
id: lists-2
title: Score statistics
From `scores`, compute `highest`, `lowest`, `average` (rounded to 1 decimal) and `passed`, a new list of scores that are 50 or more, in the same order.
---starter
scores = [72, 45, 88, 91, 38, 64]

---hint
`max`, `min`, `round(sum(scores) / len(scores), 1)`, and a loop with `append` for `passed`.
---solution
scores = [72, 45, 88, 91, 38, 64]
highest = max(scores)
lowest = min(scores)
average = round(sum(scores) / len(scores), 1)
passed = []
for s in scores:
    if s >= 50:
        passed.append(s)
print(highest, lowest, average, passed)
---tests
assert highest == 91 and lowest == 38, "highest 91, lowest 38"
assert average == 66.3, "average is 66.3"
assert passed == [72, 88, 91, 64], "passed is [72, 88, 91, 64]"
```

```exercise
id: lists-3
title: Remove duplicates, keep order
Build `unique`, a list of the emails in `emails` with duplicates removed but the first-seen order kept.
---starter
emails = ["a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com"]
unique = []

print(unique)
---hint
Loop through `emails`; only `append` if the email is `not in unique` yet.
---solution
emails = ["a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com"]
unique = []
for e in emails:
    if e not in unique:
        unique.append(e)
print(unique)
---tests
assert unique == ["a@x.com", "b@x.com", "c@x.com"], "unique keeps first-seen order"
```

```quiz
? What does `[1, 2, 3].append(4)` return?
- [1, 2, 3, 4]
+ None
- 4
= `append` changes the list in place and returns `None`.
? After `b = a` and `b.append(9)`, what happens to `a`?
+ It also contains 9
- It is unchanged
- It raises an error
= `b = a` doesn't copy; both names refer to the same list. Use `a.copy()`.
? Which returns a new sorted list and leaves the original alone?
- lst.sort()
+ sorted(lst)
- lst.order()
= `sorted()` returns a new list; `.sort()` changes the list itself.
```
