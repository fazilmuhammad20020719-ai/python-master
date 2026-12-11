## Arithmetic operators

| Operator | Name | Example | Result |
|---|---|---|---|
| `+` | add | `17 + 5` | `22` |
| `-` | subtract | `17 - 5` | `12` |
| `*` | multiply | `17 * 5` | `85` |
| `/` | divide | `17 / 5` | `3.4` |
| `//` | floor divide (whole part) | `17 // 5` | `3` |
| `%` | modulus (remainder) | `17 % 5` | `2` |
| `**` | power | `2 ** 3` | `8` |

```python
a, b = 17, 5
print(a + b, a - b, a * b)
print(a / b)
print(a // b)   # how many whole times 5 fits in 17
print(a % b)    # what's left over: 17 - 15
print(a ** 2)
```

### Real uses of // and %

```python
total_seconds = 3725
hours = total_seconds // 3600
minutes = total_seconds % 3600 // 60
seconds = total_seconds % 60
print(f"{hours}h {minutes}m {seconds}s")

n = 14
print("even" if n % 2 == 0 else "odd")
```

> **In automation:** `%` is used to do something every Nth item, for example `if count % 100 == 0: print("processed", count)` to log progress every 100 rows.

## Order of operations

Python follows maths rules: brackets first, then `**`, then `* / // %`, then `+ -`. When unsure, add brackets; they make code clearer anyway.

```python
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
print(2 ** 3 * 2)    # 16
print(-2 ** 2)       # -4: the power happens before the minus!
print((-2) ** 2)     # 4
```

## Assignment shortcuts

| Shortcut | Same as |
|---|---|
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 5` | `x = x * 5` |
| `x /= 5` | `x = x / 5` |
| `x //= 5`, `x %= 5`, `x **= 5` | the same pattern |

```python
count = 10
count += 5
count -= 3
count *= 2
print(count)
message = "Hi"
message += " there"   # works for strings too
print(message)
```

## Comparison operators

Comparisons always give `True` or `False`.

| Operator | Meaning |
|---|---|
| `==` | equal to |
| `!=` | not equal to |
| `>` / `<` | greater / less than |
| `>=` / `<=` | greater / less than or equal |

```python
print(5 == 5, 5 != 3, 7 > 9, 3 <= 3)
print("apple" == "Apple")   # case matters
print("apple" < "banana")   # strings compare alphabetically
age = 25
print(18 <= age < 60)       # chained comparison
```

> **Common mistake:** `=` stores a value; `==` compares. Writing `if x = 5:` is a SyntaxError.

## Logical operators: and, or, not

| Expression | True when |
|---|---|
| `a and b` | both are True |
| `a or b` | at least one is True |
| `not a` | `a` is False |

```python
age = 25
has_ticket = True
print(age >= 18 and has_ticket)
print(age < 12 or age > 65)
print(not has_ticket)
```

`and` / `or` stop as soon as they know the answer ("short-circuit"). That's handy for safe defaults:

```python
name = ""
display = name or "Guest"   # use name if it's not empty, else "Guest"
print(display)
```

## Membership and identity

```python
print("py" in "python")          # in: is it inside?
print(3 in [1, 2, 3])
print("x" not in "python")
result = None
print(result is None)            # is: the very same object
```

## Useful maths functions

```python
import math
print(abs(-7), round(3.14159, 2), max(4, 9, 2), min(4, 9, 2))
print(math.sqrt(16), math.ceil(4.1), math.floor(4.9), math.pi)
print(divmod(17, 5))   # (17 // 5, 17 % 5) in one go
```

```exercise
id: operators-1
title: Time converter
Convert `total = 7384` seconds into hours, minutes and seconds using `//` and `%`, storing them in `h`, `m` and `s`. Print it as `2h 3m 4s`.
---starter
total = 7384
# calculate h, m, s

---hint
`h = total // 3600`. The minutes are what's left after the hours, divided by 60: `total % 3600 // 60`.
---solution
total = 7384
h = total // 3600
m = total % 3600 // 60
s = total % 60
print(f"{h}h {m}m {s}s")
---tests
assert (h, m, s) == (2, 3, 4), "h=2, m=3, s=4"
assert "2h 3m 4s" in OUTPUT, "Prints 2h 3m 4s"
```

```exercise
id: operators-2
title: Can they enter?
Set `can_enter` to `True` only if `age` is at least 18 **and** (`has_ticket` is True **or** `is_vip` is True). Use the variables, not fixed values.
---starter
age = 20
has_ticket = False
is_vip = True
can_enter = None  # replace None with an expression
print(can_enter)
---hint
`age >= 18 and (has_ticket or is_vip)`. The brackets matter.
---solution
age = 20
has_ticket = False
is_vip = True
can_enter = age >= 18 and (has_ticket or is_vip)
print(can_enter)
---tests
assert can_enter is True, "With age 20 and VIP, can_enter is True"
age, has_ticket, is_vip = 16, True, True
assert (age >= 18 and (has_ticket or is_vip)) is False, "Your rule is right for under-18s"
```

```quiz
? What is `17 % 5`?
- 3
+ 2
- 3.4
= `%` gives the remainder: 5 fits 3 times into 17 (15), leaving 2.
? What is `2 + 3 * 4`?
- 20
+ 14
- 24
= Multiplication happens before addition.
? What does `"" or "Guest"` give?
+ "Guest"
- ""
- True
= An empty string is falsy, so `or` returns the second value.
```
