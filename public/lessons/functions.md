## Why functions?

A function is a **named, reusable block of code**. You write it once and call it whenever you need it. Functions make code shorter, easier to test, and easier to change: fix a bug in one place and it's fixed everywhere.

```python
def greet():
    print("Hello!")
    print("Welcome to Python Master")

greet()
greet()
```

Syntax:

```py-local
def function_name(parameters):
    """Optional docstring: what the function does."""
    # body (indented)
    return result
```

`def` **defines** the function; nothing runs until you **call** it with brackets: `greet()`.

## Parameters and arguments

**Parameters** are the names in the definition. **Arguments** are the actual values you pass in.

```python
def greet(name):              # name is a parameter
    print(f"Hello, {name}!")

greet("Asha")                 # "Asha" is an argument
greet("Ravi")

def add(a, b):
    print(a + b)

add(3, 4)
```

## return: giving a value back

`print` shows a value on screen. `return` **sends it back** to the caller so it can be stored and used. Most useful functions return.

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)
print(add(10, add(1, 2)))   # use the result directly

def nothing():
    pass
print(nothing())            # no return → None
```

> **Common mistake:** printing inside a function when you meant to return. `total = add(2, 3)` is `None` if `add` only prints.

`return` also **ends the function immediately**:

```python
def check_age(age):
    if age < 0:
        return "invalid"
    if age < 18:
        return "minor"
    return "adult"

print(check_age(-5), check_age(12), check_age(30))
```

Return several values as a tuple:

```python
def stats(nums):
    return min(nums), max(nums), sum(nums) / len(nums)

low, high, avg = stats([4, 8, 6])
print(low, high, avg)
```

## Default values

```python
def make_greeting(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(make_greeting("Asha"))
print(make_greeting("Ravi", "Welcome back"))
```

Parameters with defaults must come **after** those without.

> **Warning:** never use a mutable default like `def f(items=[])`. The same list is shared between calls. Use `items=None`, then `if items is None: items = []`.

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"))
print(add_item("b"))   # a fresh list each time
```

## Keyword arguments

You can name arguments when calling. Then the order doesn't matter, and the call is easier to read.

```python
def send_email(to, subject, body="", urgent=False):
    flag = "[URGENT] " if urgent else ""
    return f"To: {to} | {flag}{subject} | {body}"

print(send_email("asha@x.com", "Report"))
print(send_email(subject="Invoice", to="ravi@y.com", urgent=True))
```

## Scope: where variables live

Variables created **inside** a function are **local**: they exist only while it runs. The function can read outside (**global**) variables, but should get its data through parameters instead.

```python
tax_rate = 0.18           # global

def price_with_tax(price):
    total = price * (1 + tax_rate)   # total is local
    return round(total, 2)

print(price_with_tax(100))
# print(total)  → NameError: total only exists inside the function
```

> **Tip:** avoid the `global` keyword. Pass values in as parameters and return results out. Functions like that are predictable and easy to test.

## Docstrings

A string on the first line of a function documents it. Editors show it when you hover over the function name.

```python
def bmi(weight_kg, height_m):
    """Return body-mass index rounded to 1 decimal.

    weight_kg: weight in kilograms
    height_m: height in metres
    """
    return round(weight_kg / height_m ** 2, 1)

print(bmi(70, 1.75))
help(bmi)
```

## Functions calling functions

Good programs are built from small functions that each do one job:

```python
def clean_email(raw):
    return raw.strip().lower()

def is_valid(email):
    return "@" in email and "." in email.split("@")[-1]

def prepare(emails):
    result = []
    for e in emails:
        e = clean_email(e)
        if is_valid(e):
            result.append(e)
    return result

print(prepare(["  Asha@X.com", "bad-email", "RAVI@y.in "]))
```

> **In automation:** a typical script is a set of small functions (`fetch_data()`, `clean()`, `save()`, `notify()`) and a short `main()` that calls them in order.

```exercise
id: functions-1
title: Discount calculator
Write `final_price(price, discount=0)` that returns the price after a percentage discount, rounded to 2 decimals. Example: `final_price(200, 15)` returns `170.0`.
---starter
def final_price(price, discount=0):
    pass

print(final_price(200, 15))
---hint
`return round(price * (1 - discount / 100), 2)`
---solution
def final_price(price, discount=0):
    return round(price * (1 - discount / 100), 2)

print(final_price(200, 15))
---tests
assert final_price(200, 15) == 170.0, "final_price(200, 15) returns 170.0"
assert final_price(99.99) == 99.99, "the default discount is 0"
assert final_price(80, discount=50) == 40.0, "works with discount as a keyword"
```

```exercise
id: functions-2
title: Validate a password
Write `check_password(pw)` that returns a list of problems (strings). Rules: at least 8 characters → else `"too short"`; contains a digit → else `"needs a digit"`; contains an uppercase letter → else `"needs uppercase"`. A good password returns `[]`.
---starter
def check_password(pw):
    problems = []

    return problems

print(check_password("abc"))
---hint
`any(c.isdigit() for c in pw)` checks for a digit; `any(c.isupper() for c in pw)` for uppercase.
---solution
def check_password(pw):
    problems = []
    if len(pw) < 8:
        problems.append("too short")
    if not any(c.isdigit() for c in pw):
        problems.append("needs a digit")
    if not any(c.isupper() for c in pw):
        problems.append("needs uppercase")
    return problems

print(check_password("abc"))
---tests
assert check_password("Secure123") == [], "Secure123 has no problems"
assert check_password("abc") == ["too short", "needs a digit", "needs uppercase"], "abc has all three problems, in order"
assert check_password("longpassword1") == ["needs uppercase"], "longpassword1 only needs uppercase"
```

```exercise
id: functions-3
title: Grade report
Write `grade(score)` returning "A" (90+), "B" (75+), "C" (50+) or "F", and `report(scores)` that takes a dict of name → score and returns a dict of name → grade, using `grade()`.
---starter
def grade(score):
    pass

def report(scores):
    pass

print(report({"Asha": 93, "Ravi": 61}))
---hint
In `report`, use `{name: grade(s) for name, s in scores.items()}`.
---solution
def grade(score):
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 50:
        return "C"
    return "F"

def report(scores):
    return {name: grade(s) for name, s in scores.items()}

print(report({"Asha": 93, "Ravi": 61}))
---tests
assert [grade(x) for x in (95, 80, 50, 49)] == ["A", "B", "C", "F"], "grade() handles every band"
assert report({"Asha": 93, "Ravi": 61}) == {"Asha": "A", "Ravi": "C"}, "report() returns name → grade"
```

```quiz
? What does a function return if it has no `return` statement?
- 0
+ None
- An empty string
= Without `return`, a function gives back `None`.
? Which definition is valid?
+ def f(a, b=2):
- def f(a=1, b):
- def f(a, b=2, c):
= Parameters with defaults must come after those without.
? A variable created inside a function is…
+ Local: it disappears when the function ends
- Global: visible everywhere
- Shared between all functions
= Local variables only exist inside their function call.
```
