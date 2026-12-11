## Making decisions with if

An `if` statement runs a block of code **only when a condition is True**.

```python
temperature = 32
if temperature > 30:
    print("It's hot today")
    print("Drink water")
print("This line always runs")
```

Syntax rules:

1. The line ends with a colon `:`
2. The code inside is **indented** by 4 spaces. Indentation is how Python knows what belongs to the `if`.
3. The block ends when the indentation goes back.

> **Common mistake:** forgetting the colon, or mixing tabs and spaces. VS Code inserts 4 spaces when you press Tab, which is what you want.

## if / else

```python
age = 16
if age >= 18:
    print("You can vote")
else:
    print(f"Wait {18 - age} more years")
```

## if / elif / else: many choices

Python checks the conditions **from top to bottom** and runs only the **first** one that's True.

```python
score = 78
if score >= 90:
    grade = "A"
elif score >= 75:
    grade = "B"
elif score >= 50:
    grade = "C"
else:
    grade = "F"
print(grade)
```

> **Careful:** order matters. If you check `score >= 50` first, a 95 would get "C" because that's the first True condition.

## Combining conditions

```python
age = 30
income = 45000
has_debt = False
if age >= 21 and income > 30000 and not has_debt:
    print("Loan approved")

day = "Sunday"
if day == "Saturday" or day == "Sunday":
    print("Weekend")
if day in ("Saturday", "Sunday"):   # shorter and clearer
    print("Weekend (using in)")
```

## Nested if

You can put an `if` inside another. Keep nesting shallow, as it gets hard to read.

```python
logged_in = True
role = "admin"
if logged_in:
    if role == "admin":
        print("Show admin panel")
    else:
        print("Show dashboard")
else:
    print("Please log in")
```

## Truthiness in conditions

Any value can be a condition. Empty or zero values count as False.

```python
emails = []
name = "Asha"
if not emails:
    print("Inbox empty")
if name:
    print(f"Hello {name}")
```

> **In automation:** `if not data:` is the standard way to stop early when an API returns nothing, a file is empty, or there are no new emails.

## The one-line if (conditional expression)

Syntax: `value_if_true if condition else value_if_false`

```python
stock = 0
status = "In stock" if stock > 0 else "Sold out"
print(status)
```

## match: pattern matching (Python 3.10+)

`match` compares one value against several patterns. It's neat for commands and status codes.

```python
status = 404
match status:
    case 200:
        print("OK")
    case 401 | 403:
        print("Not allowed")
    case 404:
        print("Not found")
    case _:
        print("Something else")   # _ matches anything
```

`match` can also pull apart structures:

```python
command = ["move", 3, 5]
match command:
    case ["move", x, y]:
        print(f"Moving to {x}, {y}")
    case ["quit"]:
        print("Bye")
```

## Guard clauses: exit early

Instead of deep nesting, check for problems first. This is common in real code:

```python
order_total = 0
if order_total <= 0:
    print("Nothing to charge")
else:
    print(f"Charging {order_total}")
```

```exercise
id: conditionals-1
title: Ticket price
Set `price` based on `age`: under 5 is `0`, 5 to 17 is `8`, 18 to 64 is `15`, 65 and over is `10`. Use if / elif / else.
---starter
age = 70
# set price here

print(price)
---hint
Check the smallest ages first: `if age < 5:` then `elif age < 18:` and so on.
---solution
age = 70
if age < 5:
    price = 0
elif age < 18:
    price = 8
elif age < 65:
    price = 15
else:
    price = 10
print(price)
---tests
assert price == 10, "age 70 → price 10"
```

```exercise
id: conditionals-2
title: Email triage
Set `folder` from the `subject`: if it contains "invoice" (any case) → `"Finance"`, else if it contains "urgent" → `"Priority"`, otherwise `"Inbox"`. Then print the folder.
---starter
subject = "URGENT: Invoice overdue"
# set folder

---hint
Make a lowercase copy first: `s = subject.lower()`, then use `if "invoice" in s:`.
---solution
subject = "URGENT: Invoice overdue"
s = subject.lower()
if "invoice" in s:
    folder = "Finance"
elif "urgent" in s:
    folder = "Priority"
else:
    folder = "Inbox"
print(folder)
---tests
assert folder == "Finance", "An invoice email goes to Finance even if it's also urgent"
assert "Finance" in OUTPUT, "Prints the folder"
```

```exercise
id: conditionals-3
title: FizzBuzz for one number
For the number `n`, set `result` to `"FizzBuzz"` if divisible by both 3 and 5, `"Fizz"` if only by 3, `"Buzz"` if only by 5, otherwise the number as a string.
---starter
n = 15

---hint
Check divisible-by-15 first. `n % 3 == 0` means divisible by 3.
---solution
n = 15
if n % 15 == 0:
    result = "FizzBuzz"
elif n % 3 == 0:
    result = "Fizz"
elif n % 5 == 0:
    result = "Buzz"
else:
    result = str(n)
print(result)
---tests
assert result == "FizzBuzz", "15 → FizzBuzz"
```

```quiz
? What ends an `if` line?
- A semicolon
+ A colon
- Nothing
= Every `if`, `elif`, `else`, `for`, `while` and `def` line ends with `:`.
? With `x = 95`, which branch runs? `if x > 50: A`, `elif x > 90: B`
+ A
- B
- Both
= Only the first True branch runs, so `x > 50` wins.
? What does `if not []:` do?
+ Runs the block, because an empty list is falsy
- Raises an error
- Skips the block
= Empty containers count as False, so `not []` is True.
```
