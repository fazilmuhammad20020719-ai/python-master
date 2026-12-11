## Strings are sequences of characters

Every character in a string has a position number called an **index**. Counting starts at **0**. Negative indexes count from the end.

| Character | P | y | t | h | o | n |
|---|---|---|---|---|---|---|
| Index | 0 | 1 | 2 | 3 | 4 | 5 |
| Negative | -6 | -5 | -4 | -3 | -2 | -1 |

```python
word = "Python"
print(word[0])    # first character
print(word[5])    # last character
print(word[-1])   # also the last character
print(len(word))  # 6 characters
```

> **Common mistake:** `word[6]` gives `IndexError` because the last index is `len(word) - 1`.

## Slicing: taking a piece

Syntax: `text[start:stop:step]`. It includes `start` and stops **before** `stop`.

```python
s = "automation"
print(s[0:4])    # 'auto'
print(s[:4])     # start defaults to 0
print(s[4:])     # to the end: 'mation'
print(s[-3:])    # last 3: 'ion'
print(s[::2])    # every 2nd character
print(s[::-1])   # reversed!
```

## Strings can't be changed (immutable)

You can't edit a string in place. String methods always return a **new** string, so store the result.

```python
name = "asha"
name.upper()          # creates "ASHA" but it's thrown away
print(name)
name = name.upper()   # store the new string
print(name)
```

## The most useful string methods

| Method | What it does | Example → result |
|---|---|---|
| `.upper()` / `.lower()` | change case | `"Hi".lower()` → `"hi"` |
| `.title()` / `.capitalize()` | capitalise words / first letter | `"asha k".title()` → `"Asha K"` |
| `.strip()` | remove spaces at both ends | `"  hi  ".strip()` → `"hi"` |
| `.replace(a, b)` | swap text | `"a-b".replace("-", "+")` → `"a+b"` |
| `.split(sep)` | break into a list | `"a,b".split(",")` → `["a", "b"]` |
| `sep.join(list)` | glue a list together | `"-".join(["a", "b"])` → `"a-b"` |
| `.find(x)` | index of x, or -1 | `"hello".find("l")` → `2` |
| `.count(x)` | how many times | `"hello".count("l")` → `2` |
| `.startswith(x)` / `.endswith(x)` | True/False | `"report.pdf".endswith(".pdf")` → `True` |
| `.isdigit()` / `.isalpha()` | is it all digits / letters? | `"123".isdigit()` → `True` |

```python
email = "  Asha.K@Example.COM  "
clean = email.strip().lower()
print(clean)
user, domain = clean.split("@")
print(user, domain)
print(clean.endswith(".com"))
print(clean.replace("example", "company"))

words = ["send", "the", "report"]
print(" ".join(words))
print("2026-12-11".split("-"))
```

You can **chain** methods because each one returns a string:

```python
raw = "   HELLO world   "
print(raw.strip().lower().capitalize())
```

## f-strings: building text with values

Put `f` before the quotes and variables inside `{}`. Any expression works inside the braces.

```python
name, items, total = "Asha", 3, 1234.5
print(f"{name} bought {items} items for {total}")
print(f"Next: {items + 1} items, name in caps: {name.upper()}")
```

### Format specifiers

Add `:` and a format inside the braces:

| Format | Meaning | `f"{x:...}"` with x = 1234.5678 |
|---|---|---|
| `.2f` | 2 decimal places | `1234.57` |
| `,.2f` | thousands separator | `1,234.57` |
| `.0f` | no decimals | `1235` |
| `>10` | right-align in 10 spaces | `' 1234.5678'` |
| `<10` / `^10` | left / centre align | |
| `.1%` | percentage | `f"{0.256:.1%}"` → `25.6%` |
| `05d` | pad an int with zeros | `f"{7:05d}"` → `00007` |

```python
price = 1234.5678
print(f"Price: {price:.2f}")
print(f"Price: {price:,.2f}")
print(f"Done: {0.256:.1%}")
print(f"Invoice #{7:05d}")
for item, cost in [("Tea", 2.5), ("Sandwich", 6.75)]:
    print(f"{item:<10}{cost:>8.2f}")
print(f"{price=}")   # handy for debugging: shows name and value
```

## Escape characters and raw strings

| Escape | Meaning |
|---|---|
| `\n` | new line |
| `\t` | tab |
| `\\` | a backslash |
| `\"` / `\'` | a quote inside the same kind of quotes |

```python
print("Name:\tAsha\nCity:\tChennai")
print("She said \"hi\"")
print(r"C:\new\folder")   # r"..." = raw: backslashes stay as they are
```

> **Tip:** Use raw strings `r"..."` for Windows paths and regular expressions.

## Checking content

```python
text = "Invoice 2026 total"
print("total" in text)
print(text.lower().startswith("invoice"))
print("2026".isdigit(), "20.5".isdigit())   # isdigit is False for decimals
```

> **In automation:** cleaning text is a huge part of the job: trimming spaces from form inputs, lowercasing emails before comparing, splitting CSV lines, and finding keywords in email subjects.

```exercise
id: strings-1
title: Clean up an email address
`raw` holds a messy email address. Create `email` with surrounding spaces removed and all lowercase. Then create `username` (the part before `@`) and `domain` (the part after).
---starter
raw = "   Ravi.Kumar@GMAIL.com  "

---hint
`raw.strip().lower()`, then `email.split("@")` gives a list of two parts.
---solution
raw = "   Ravi.Kumar@GMAIL.com  "
email = raw.strip().lower()
username, domain = email.split("@")
print(email, username, domain)
---tests
assert email == "ravi.kumar@gmail.com", "email is 'ravi.kumar@gmail.com'"
assert username == "ravi.kumar", "username is 'ravi.kumar'"
assert domain == "gmail.com", "domain is 'gmail.com'"
```

```exercise
id: strings-2
title: Format a receipt line
Using one f-string, print `item` left-aligned in 12 characters followed by `price` right-aligned in 8 characters with 2 decimals. Expected output: `Coffee          3.50`
---starter
item = "Coffee"
price = 3.5

---hint
`f"{item:<12}{price:>8.2f}"`
---solution
item = "Coffee"
price = 3.5
print(f"{item:<12}{price:>8.2f}")
---tests
assert "Coffee          3.50" in OUTPUT, "Prints 'Coffee' + spaces + '3.50' (20 characters wide)"
```

```exercise
id: strings-3
title: Initials and reverse
For `full_name = "grace brewster hopper"`, create `initials` as `"G.B.H."` and `backwards` as the whole name reversed.
---starter
full_name = "grace brewster hopper"

---hint
Split into words, take `word[0].upper() + "."` for each, and `"".join(...)`. Reverse with `[::-1]`.
---solution
full_name = "grace brewster hopper"
parts = full_name.split()
initials = "".join([p[0].upper() + "." for p in parts])
backwards = full_name[::-1]
print(initials, backwards)
---tests
assert initials == "G.B.H.", "initials is 'G.B.H.'"
assert backwards == "reppoh retswerb ecarg", "backwards is the name reversed"
```

```quiz
? What is `"Python"[1:4]`?
+ "yth"
- "Pyth"
- "ytho"
= Slicing starts at index 1 and stops before index 4.
? What does `name.upper()` do to `name`?
- Changes name to uppercase
+ Returns a new uppercase string; name is unchanged
- Raises an error
= Strings are immutable. Store the result: `name = name.upper()`.
? Which prints `3.14`?
- f"{3.14159:.3f}"
+ f"{3.14159:.2f}"
- f"{3.14159:2}"
= `.2f` means two digits after the decimal point.
```
