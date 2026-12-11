## What are regular expressions?

A **regular expression** (regex) is a pattern that describes text: "an @ with letters on both sides", "three digits, a dash, four digits". They are perfect for **finding and extracting** things like emails, phone numbers, order IDs and amounts from messy text.

```python
import re
text = "Contact asha@shop.in or ravi.k@mail.com before 31/12/2026."
print(re.findall(r"[\w.]+@[\w.]+\.\w+", text))
print(re.findall(r"\d{2}/\d{2}/\d{4}", text))
```

> **Tip:** always write patterns as raw strings `r"..."` so backslashes reach the regex engine unchanged.

## The building blocks

| Pattern | Matches |
|---|---|
| `.` | any character except newline |
| `\d` / `\D` | a digit / not a digit |
| `\w` / `\W` | letter, digit or underscore / anything else |
| `\s` / `\S` | whitespace / not whitespace |
| `[abc]` | one of a, b, c |
| `[a-z0-9]` | a range |
| `[^0-9]` | anything **except** a digit |
| `^` / `$` | start / end of the text (or line) |
| `\b` | word boundary |
| `\.` | a real dot (escape special characters) |

### How many? (quantifiers)

| Pattern | Means |
|---|---|
| `*` | 0 or more |
| `+` | 1 or more |
| `?` | 0 or 1 (optional) |
| `{3}` | exactly 3 |
| `{2,4}` | 2 to 4 |
| `*?` / `+?` | as **few** as possible (non-greedy) |

```python
import re
print(re.findall(r"\d+", "Order 66 has 3 items costing 1250"))
print(re.findall(r"colou?r", "color colour colr"))
print(re.findall(r"\b\w{5}\b", "the quick brown foxes jumped"))
print(re.findall(r"<.+?>", "<b>bold</b>"))   # non-greedy
```

## The main functions

| Function | Returns |
|---|---|
| `re.search(p, text)` | the **first** match object, or `None` |
| `re.match(p, text)` | a match only at the **start** |
| `re.fullmatch(p, text)` | a match only if the **whole** text fits |
| `re.findall(p, text)` | a list of all matches (strings) |
| `re.finditer(p, text)` | match objects, one by one |
| `re.sub(p, repl, text)` | text with matches replaced |
| `re.split(p, text)` | text split on the pattern |

```python
import re
m = re.search(r"\d+", "Invoice INV-2048 due")
if m:
    print(m.group(), m.start(), m.end())

print(re.sub(r"\s+", " ", "too    many     spaces"))
print(re.split(r"[,;]\s*", "a, b;c ,d"))
print(bool(re.fullmatch(r"\d{6}", "560001")))   # a 6-digit PIN code
```

> **Careful:** `re.search` returns `None` when nothing matches. Always check `if m:` before calling `m.group()`, or you'll get an AttributeError.

## Groups: extracting parts

Round brackets `( )` capture parts of a match.

```python
import re
m = re.search(r"(\d{2})/(\d{2})/(\d{4})", "Due: 31/12/2026")
day, month, year = m.groups()
print(day, month, year, m.group(0))

print(re.findall(r"(\w+)@(\w+\.\w+)", "a@x.com, b@y.org"))   # list of tuples
```

### Named groups

`(?P<name>...)` gives a group a name, which makes code much more readable:

```python
import re
line = "2026-12-11 14:02:33 ERROR payment failed for order 8812"
pattern = r"(?P<date>\S+) (?P<time>\S+) (?P<level>[A-Z]+) (?P<msg>.*)"
m = re.match(pattern, line)
print(m.group("level"), "|", m.group("msg"))
print(m.groupdict())
```

## Flags

```python
import re
print(re.findall(r"error", "Error ERROR error", flags=re.IGNORECASE))
text = "first line\nsecond line"
print(re.findall(r"^\w+", text, flags=re.MULTILINE))
```

## Compiling patterns you reuse

```python
import re
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
for t in ["mail me: a.b+news@gmail.com", "no email here"]:
    print(EMAIL.findall(t))
```

## Practical patterns

| Want | Pattern |
|---|---|
| email (practical) | `[\w.+-]+@[\w-]+\.[\w.]+` |
| amount like 1,250.50 | `\d{1,3}(?:,\d{3})*(?:\.\d{2})?` |
| ISO date | `\d{4}-\d{2}-\d{2}` |
| hashtag | `#\w+` |
| URL (simple) | `https?://\S+` |

`(?:...)` is a group that doesn't capture, used just for grouping.

```python
import re
email_body = """Hi team, invoice INV-0042 for Rs 12,450.00 is attached.
Second invoice INV-0043 total Rs 980.50. Pay by 2026-12-20. Details: https://pay.example.com/inv/42"""
print(re.findall(r"INV-\d+", email_body))
print([float(a.replace(",", "")) for a in re.findall(r"Rs (\d{1,3}(?:,\d{3})*(?:\.\d{2})?)", email_body)])
print(re.search(r"\d{4}-\d{2}-\d{2}", email_body).group())
print(re.findall(r"https?://\S+", email_body))
```

> **In automation:** regex is how you pull invoice numbers out of email subjects, amounts out of PDFs, and IDs out of log files. For HTML, use a parser like BeautifulSoup instead; for complex free text, an LLM may be better.

```exercise
id: regex-1
title: Extract order details
From `text`, set `order_ids` to a list of all order IDs (format `ORD-` followed by digits), and `total` to the sum of all amounts written as `$` followed by a number with optional decimals (as a float).
---starter
import re
text = "Shipped ORD-1001 ($25.50) and ORD-1002 ($4). Refund pending for ORD-0999 ($10.25)."

---hint
`re.findall(r"ORD-\d+", text)`. For amounts: `re.findall(r"\$(\d+(?:\.\d+)?)", text)` gives strings; convert with `float` and `sum`.
---solution
import re
text = "Shipped ORD-1001 ($25.50) and ORD-1002 ($4). Refund pending for ORD-0999 ($10.25)."
order_ids = re.findall(r"ORD-\d+", text)
total = sum(float(a) for a in re.findall(r"\$(\d+(?:\.\d+)?)", text))
print(order_ids, total)
---tests
assert order_ids == ["ORD-1001", "ORD-1002", "ORD-0999"], "order_ids has all three IDs in order"
assert total == 39.75, "total is 39.75"
```

```exercise
id: regex-2
title: Parse log lines
Write `parse(line)` that uses a regex with named groups to return a dict with keys `level` and `code` from lines like `"[WARN] code=504 upstream slow"`. Return `None` if the line doesn't match. `code` should be an int.
---starter
import re

def parse(line):
    pass

print(parse("[WARN] code=504 upstream slow"))
---hint
Pattern: `r"\[(?P<level>[A-Z]+)\] code=(?P<code>\d+)"`. Use `re.search`, check `if not m: return None`.
---solution
import re

def parse(line):
    m = re.search(r"\[(?P<level>[A-Z]+)\] code=(?P<code>\d+)", line)
    if not m:
        return None
    return {"level": m.group("level"), "code": int(m.group("code"))}

print(parse("[WARN] code=504 upstream slow"))
---tests
assert parse("[WARN] code=504 upstream slow") == {"level": "WARN", "code": 504}, "parses level WARN and code 504"
assert parse("[ERROR] code=500 boom") == {"level": "ERROR", "code": 500}, "parses an ERROR line"
assert parse("hello world") is None, "returns None for non-matching lines"
```

```quiz
? What does `\d+` match?
- Exactly one digit
+ One or more digits
- Any character
= `\d` is a digit and `+` means one or more.
? What does `re.search` return when there's no match?
+ None
- An empty string
- False
= Always check `if m:` before using the match.
? Why write patterns as `r"..."`?
+ So backslashes like `\d` aren't treated as Python escape sequences
- It makes the regex case-insensitive
- It's required for findall
= Raw strings pass backslashes through unchanged.
```
