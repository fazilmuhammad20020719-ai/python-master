## Getting input from the user

`input()` pauses the program, waits for the user to type something and press Enter, and gives back what they typed.

Syntax: `variable = input("Message to show: ")`

```python
#! input: Asha
name = input("What is your name? ")
print(f"Hello, {name}!")
```

> **Tip:** On this site, programs with `input()` get an **Input** box under the code. Type what the user would type there, one value per line, then press Run. On your own PC you just type in the terminal.

## input() always gives you a string

This is the most important rule in this lesson. Even if the user types `22`, you get the text `"22"`:

```python
#! input: 22
age = input("Your age: ")
print(type(age))
print(age + "1")    # joins text: "22" + "1" = "221"
```

To do maths, you must **convert** it first.

## Type conversion (casting)

| Function | Converts to | Example | Result |
|---|---|---|---|
| `int()` | whole number | `int("5")` | `5` |
| `float()` | decimal | `float("3.5")` | `3.5` |
| `str()` | text | `str(100)` | `"100"` |
| `bool()` | True/False | `bool(1)` | `True` |

```python
#! input: 22
age = int(input("Your age: "))   # convert straight away
print(f"Next year you will be {age + 1}")
```

More conversions:

```python
print(int("42") + 8)
print(float("2.5") * 2)
print(int(9.99))        # cuts off the decimals, doesn't round
print(round(9.99))      # rounds properly
print(int(float("3.7")))  # text with a decimal: float first, then int
print(str(50) + " items")
```

## Conversions that fail

```python
int("hello")
```

Other things that fail:

| Code | Error | Fix |
|---|---|---|
| `int("3.5")` | `ValueError` | `float("3.5")` or `int(float("3.5"))` |
| `int("")` | `ValueError` | check the input isn't empty |
| `"Age: " + 22` | `TypeError` | `"Age: " + str(22)` or an f-string |

You'll learn to catch these errors in the Errors lesson. For now, a useful trick is `.strip()`, which removes accidental spaces:

```python
raw = "  42  "
print(int(raw.strip()) * 2)
```

## Truthy and falsy values

`bool()` turns any value into `True` or `False`. Empty and zero things are `False`; everything else is `True`.

```python
print(bool(0), bool(0.0), bool(""), bool(None))   # all False
print(bool(1), bool(-3), bool("hi"), bool(" "))   # all True
print(bool("False"))   # True! Any non-empty string is True
```

> **Careful:** `bool("False")` is `True`. If a user types "no" or "false", compare the text instead: `answer.lower() == "yes"`.

## Several inputs on one line

`split()` breaks text into pieces, and `map()` converts each piece:

```python
#! input: 3 4
a, b = map(int, input("Two numbers: ").split())
print(a + b)
```

> **In automation:** data from websites, CSV files, Excel and APIs often arrives as **text**. A price scraped from a page is `"199.99"`; you must convert it with `float()` before you can compare or total it.

```exercise
id: input-1
title: Birth year to age
Ask for a birth year with `input()`, convert it to an int, and print the age in 2026 like this: `You are 24 years old.`
---starter
year = input("Birth year: ")
# convert and calculate the age in 2026

---stdin
2002
---hint
`age = 2026 - int(year)`, then `print(f"You are {age} years old.")`
---solution
year = input("Birth year: ")
age = 2026 - int(year)
print(f"You are {age} years old.")
---tests
assert "You are 24 years old." in OUTPUT, "With input 2002 it prints: You are 24 years old."
assert age == 24, "age variable is 24 (an int)"
```

```exercise
id: input-2
title: Shopping total
Read two prices (they may have decimals) with two `input()` calls, add them, and print the total with exactly two decimals: `Total: 15.75`
---starter
p1 = input("Price 1: ")
p2 = input("Price 2: ")

---stdin
10.5
5.25
---hint
Use `float()` on each price. `f"{total:.2f}"` shows two decimals.
---solution
p1 = float(input("Price 1: "))
p2 = float(input("Price 2: "))
total = p1 + p2
print(f"Total: {total:.2f}")
---tests
assert "Total: 15.75" in OUTPUT, "Prints Total: 15.75 for 10.5 and 5.25"
```

```quiz
? What type does `input()` always return?
- int
+ str
- whatever the user typed
= `input()` always returns a string. Convert it with `int()` or `float()` when you need a number.
? What does `int(7.9)` give?
+ 7
- 8
- 7.9
= `int()` cuts off the decimal part; it doesn't round. Use `round()` to round.
? Which is True?
- bool("")
- bool(0)
+ bool("0")
= `"0"` is a non-empty string, so it is truthy. Only empty strings are falsy.
```
