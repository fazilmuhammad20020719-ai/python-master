## What is a variable?

A variable is a **name that points to a value**, like a labelled box. You create one with `=`, which in Python means "store", not "equals".

```python
name = "Asha"
age = 22
print(name)
print(age)
```

Syntax: `variable_name = value`. The right side is worked out first, then stored under the name on the left.

A variable can be changed later; the old value is replaced:

```python
score = 10
print(score)
score = 50
print(score)
score = score + 5   # read the old value, add 5, store the result
print(score)
```

You can assign several variables in one line:

```python
x, y, z = 1, 2, 3
a = b = 0
print(x, y, z, a, b)

# swap two values without a temporary variable
x, y = y, x
print(x, y)
```

## Naming rules

| Allowed | Not allowed | Why |
|---|---|---|
| `user_name` | `user name` | no spaces |
| `email2` | `2email` | can't start with a digit |
| `_count` | `user-name` | no hyphens (it means minus) |
| `total_price` | `class`, `for`, `if` | Python keywords are reserved |

Python style is **snake_case**: all lowercase, words joined by underscores, such as `first_name` or `emails_sent`. Names are **case-sensitive**: `Name` and `name` are different variables.

> **Tip:** Choose names that say what the value is. `unread_emails = 12` is far clearer than `x = 12`, and in automation code you'll thank yourself later.

## The basic data types

Every value has a **type**, which decides what you can do with it.

| Type | Meaning | Examples |
|---|---|---|
| `int` | whole number | `10`, `-5`, `0`, `1_000_000` |
| `float` | decimal number | `3.14`, `-0.5`, `2.0` |
| `str` | text (string) | `"hello"`, `'Python'`, `"42"` |
| `bool` | true or false | `True`, `False` |
| `NoneType` | "no value yet" | `None` |

Use `type()` to check:

```python
print(type(10))
print(type(3.14))
print(type("hello"))
print(type(True))
print(type(None))
print(type("10"))   # quotes make it text, not a number!
```

### int and float

```python
users = 150
price = 99.99
big = 1_000_000     # underscores just make big numbers readable
print(big)
print(10 / 2)       # division always gives a float
print(0.1 + 0.2)    # floats are stored approximately
print(round(0.1 + 0.2, 2))
```

> **Careful:** `0.1 + 0.2` gives `0.30000000000000004`. That's how all computers store decimals. Use `round()` for display, and for money in real systems use whole cents or the `decimal` module.

### str

Strings can use single or double quotes. Triple quotes allow several lines.

```python
city = "Chennai"
quote = "She said 'hi'"
note = """Line one
Line two"""
print(city, quote)
print(note)
print("Py" + "thon")   # + joins strings
print("ha" * 3)        # * repeats them
print(len("Python"))   # len() counts characters
```

### bool

Booleans are the answer to yes/no questions. They come from comparisons and power every `if` statement.

```python
is_logged_in = True
print(10 > 5)
print(10 == 5)
print(type(10 > 5))
```

### None

`None` means "nothing here (yet)". Functions that don't return anything give `None`, and APIs often send it for missing fields.

```python
manager = None
print(manager)
print(manager is None)   # use "is None" to check for it
```

## Dynamic typing

A Python variable can hold any type, and can even change type. That's flexible, but it can also hide mistakes:

```python
value = 5
print(type(value))
value = "five"
print(type(value))
```

## Constants

Python has no true constants. By convention, a name in ALL_CAPS tells other programmers "don't change this".

```python
MAX_RETRIES = 3
API_URL = "https://api.example.com"
print(MAX_RETRIES, API_URL)
```

> **In automation:** settings like timeouts, limits and URLs usually live in ALL_CAPS constants at the top of a script, so they're easy to find and change.

```exercise
id: variables-1
title: Profile card
Create four variables: `name` (a string), `age` (an int), `height` (a float) and `is_student` (a bool), with any values you like. Then print them using one `print()` per line.
---starter
# create the four variables here


# print them
---hint
Strings need quotes; `True`/`False` start with a capital letter and have no quotes.
---solution
name = "Asha"
age = 22
height = 1.65
is_student = True
print(name)
print(age)
print(height)
print(is_student)
---tests
assert isinstance(name, str), "name is a str"
assert type(age) is int, "age is an int"
assert isinstance(height, float), "height is a float"
assert isinstance(is_student, bool), "is_student is a bool"
assert str(name) in OUTPUT and str(age) in OUTPUT, "the values are printed"
```

```exercise
id: variables-2
title: Swap and update
`a` is 7 and `b` is 3. Swap them in one line so that `a` is 3 and `b` is 7. Then add 10 to `total` using its current value.
---starter
a = 7
b = 3
total = 100
# swap a and b in one line

# add 10 to total

print(a, b, total)
---hint
`a, b = b, a` swaps. `total = total + 10` (or `total += 10`) updates.
---solution
a = 7
b = 3
total = 100
a, b = b, a
total = total + 10
print(a, b, total)
---tests
assert a == 3 and b == 7, "a is 3 and b is 7"
assert total == 110, "total is 110"
```

```quiz
? What is the type of `"42"`?
- int
+ str
- float
= Anything inside quotes is a string, even if it looks like a number.
? Which of these is a valid variable name?
- 2nd_place
- first-name
+ first_name
= Names can't start with a digit or contain hyphens. snake_case is the Python style.
? What does `print(10 / 2)` show?
- 5
+ 5.0
- 5.00
= The `/` operator always gives a float in Python 3.
? How should you check if `x` has no value?
+ x is None
- x == "None"
- type(x) == "none"
= `None` is a special single object; `is None` is the standard check.
```
