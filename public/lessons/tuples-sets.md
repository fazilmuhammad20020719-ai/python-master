## Tuples: fixed lists

A tuple is like a list that **can't be changed** (immutable). Use round brackets.

```python
point = (3, 7)
rgb = (255, 128, 0)
single = (5,)          # one item needs a trailing comma
print(point[0], rgb[-1], len(rgb))
print(type(single))
```

```python
point = (3, 7)
point[0] = 10
```

### Why use tuples?

1. They signal "these values belong together and won't change", like coordinates or a date.
2. They can be dictionary keys (lists can't).
3. Functions use them to return several values.

### Unpacking

```python
name, age, city = ("Asha", 24, "Pune")
print(name, city)

def min_max(nums):
    return min(nums), max(nums)   # returns a tuple
low, high = min_max([4, 9, 1])
print(low, high)

for name, score in [("Asha", 91), ("Ravi", 84)]:
    print(name, score)
```

Tuples have just two methods: `.count(x)` and `.index(x)`.

## Sets: unique, unordered items

A set keeps **only unique values** and has **no order**. Use curly brackets, or `set()` for an empty set.

```python
tags = {"python", "ai", "python", "automation"}
print(tags)                 # duplicates are gone; order may differ
print(len(tags))
print("ai" in tags)         # very fast membership check

empty = set()               # {} would be an empty dict!
print(type(empty))
```

### Removing duplicates

```python
emails = ["a@x.com", "b@x.com", "a@x.com"]
unique = set(emails)
print(unique)
print(sorted(unique))       # back to a sorted list
```

> **Careful:** a set loses the original order. If order matters, use the loop from the Lists lesson or `list(dict.fromkeys(items))`.

### Adding and removing

```python
s = {1, 2}
s.add(3)
s.update([4, 5])
s.discard(10)     # no error if missing
s.remove(1)       # error if missing
print(s)
```

## Set maths

| Operation | Operator | Method | Meaning |
|---|---|---|---|
| union | `a \| b` | `a.union(b)` | in either |
| intersection | `a & b` | `a.intersection(b)` | in both |
| difference | `a - b` | `a.difference(b)` | in a but not b |
| symmetric difference | `a ^ b` | `a.symmetric_difference(b)` | in one, not both |

```python
yesterday = {"asha", "ravi", "meena"}
today = {"ravi", "meena", "john"}
print("both days:", yesterday & today)
print("anyone:", yesterday | today)
print("new today:", today - yesterday)
print("left:", yesterday - today)
print("only one day:", yesterday ^ today)
print({"ravi"} <= today)    # subset check
```

> **In automation:** set difference is perfect for "what's new?": compare IDs you've already processed with IDs from the latest API call, and handle only the new ones.

## Choosing the right container

| Need | Use |
|---|---|
| ordered, changeable collection | list `[]` |
| fixed group of values | tuple `()` |
| unique values, fast "is it in?" | set `{}` |
| look up values by a name or ID | dict `{key: value}` (next lesson) |

## frozenset

A `frozenset` is a set that can't change, so it can be used as a dictionary key or set item.

```python
roles = frozenset({"read", "write"})
print("read" in roles)
```

```exercise
id: tuples-sets-1
title: New subscribers
`old_ids` are customers you've already emailed; `latest_ids` came from today's export. Create `new_ids` (in latest but not old) as a **sorted list**, and `both`, a set of IDs in both.
---starter
old_ids = {101, 102, 103, 104}
latest_ids = [103, 104, 105, 106, 105]

---hint
Turn `latest_ids` into a set first. `sorted(set_a - set_b)` gives a sorted list.
---solution
old_ids = {101, 102, 103, 104}
latest_ids = [103, 104, 105, 106, 105]
latest = set(latest_ids)
new_ids = sorted(latest - old_ids)
both = latest & old_ids
print(new_ids, both)
---tests
assert new_ids == [105, 106], "new_ids is [105, 106]"
assert both == {103, 104}, "both is {103, 104}"
```

```exercise
id: tuples-sets-2
title: Unpack a record
`record` is a tuple `(name, email, plan)`. Unpack it into three variables `name`, `email` and `plan` in one line, then set `domain` to the part of the email after `@`.
---starter
record = ("Meena", "meena@shop.in", "pro")

---hint
`name, email, plan = record`, then `email.split("@")[1]`.
---solution
record = ("Meena", "meena@shop.in", "pro")
name, email, plan = record
domain = email.split("@")[1]
print(name, plan, domain)
---tests
assert (name, email, plan) == ("Meena", "meena@shop.in", "pro"), "unpacked into name, email, plan"
assert domain == "shop.in", "domain is 'shop.in'"
```

```quiz
? How do you create an empty set?
- {}
+ set()
- []
= `{}` creates an empty dictionary. Use `set()`.
? What is `{1, 2, 3} & {2, 3, 4}`?
+ {2, 3}
- {1, 2, 3, 4}
- {1, 4}
= `&` is intersection: items in both sets.
? Which can be a dictionary key?
+ (1, 2)
- [1, 2]
- {1, 2}
= Keys must be immutable. Tuples are; lists and sets are not.
```
