## The batteries included

Python's **standard library** comes with every installation, so nothing extra to `pip install`. These are the modules automation engineers use most.

## datetime: dates and times

```python
from datetime import datetime, date, timedelta

now = datetime.now()
today = date.today()
print(type(now), type(today))

meeting = datetime(2026, 12, 24, 15, 30)
print(meeting.year, meeting.month, meeting.hour)
print(meeting.strftime("%d %b %Y, %I:%M %p"))
print(meeting.weekday())          # Monday = 0 … Sunday = 6
```

### Formatting and parsing

`strftime` turns a date into text; `strptime` turns text into a date.

| Code | Means | Example |
|---|---|---|
| `%Y` / `%y` | year | 2026 / 26 |
| `%m` / `%b` / `%B` | month | 12 / Dec / December |
| `%d` | day | 05 |
| `%H` / `%I` / `%p` | hour (24h) / hour (12h) / AM-PM | 15 / 03 / PM |
| `%M` / `%S` | minute / second | 30 / 00 |
| `%A` / `%a` | weekday | Thursday / Thu |

```python
from datetime import datetime, date, timedelta

d = datetime.strptime("11/12/2026", "%d/%m/%Y")
print(d.date(), d.strftime("%A"))
print(d.isoformat())
print(datetime.fromisoformat("2026-12-11T09:30:00"))

deadline = date(2026, 12, 31)
start = date(2026, 12, 11)
left = deadline - start           # subtracting dates gives a timedelta
print(left.days, "days left")
print(start + timedelta(days=30))
print(start - timedelta(weeks=1))
```

> **In automation:** reports ask for "last 7 days" constantly: `since = date.today() - timedelta(days=7)`. Use ISO format (`2026-12-11`) in file names so they sort correctly.

### Time zones

```py-local
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

utc_now = datetime(2026, 12, 11, 9, 0, tzinfo=timezone.utc)
print(utc_now.astimezone(ZoneInfo("Asia/Kolkata")))
print(utc_now.astimezone(ZoneInfo("America/New_York")))
```

> **Tip:** store times in UTC and convert to local time only for display.

## time: pausing and timing

```py-local
import time
start = time.perf_counter()
time.sleep(0.5)                     # wait half a second
print(f"took {time.perf_counter() - start:.2f}s")
print(int(time.time()))             # Unix timestamp: seconds since 1970
```

## collections: smarter containers

```python
from collections import Counter, defaultdict, deque, namedtuple

c = Counter(["pdf", "jpg", "pdf", "png", "pdf"])
print(c, c.most_common(1), c["pdf"])

groups = defaultdict(list)          # missing keys get an empty list automatically
for name, team in [("Asha", "red"), ("Ravi", "blue"), ("Meena", "red")]:
    groups[team].append(name)
print(dict(groups))

recent = deque(maxlen=3)            # keeps only the last 3 items
for n in range(6):
    recent.append(n)
print(recent)

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p.x, p.y, p)
```

## itertools: loop power tools

```python
from itertools import chain, islice, groupby, combinations, product, count, batched

print(list(chain([1, 2], [3], [4, 5])))           # join iterables
print(list(islice(count(10), 3)))                 # first 3 of an endless count
print(list(combinations(["a", "b", "c"], 2)))
print(list(product(["S", "M"], ["red", "blue"])))

rows = [("north", 5), ("north", 2), ("south", 7)]
for region, items in groupby(rows, key=lambda r: r[0]):   # data must be sorted by key
    print(region, sum(i[1] for i in items))

for batch in batched(range(7), 3):                # Python 3.12+: chunks
    print(batch)
```

> **In automation:** `batched` is perfect for sending items to an API in groups of 50 or 100.

## random

```python
import random
random.seed(42)                     # same results every run (good for tests)
print(random.randint(1, 6))
print(random.random())
print(random.choice(["red", "green", "blue"]))
deck = list(range(10))
random.shuffle(deck)
print(deck, random.sample(deck, 3))
```

For passwords and tokens, use `secrets`, not `random`:

```python
import secrets
print(secrets.token_hex(8))
print(secrets.token_urlsafe(12))
```

## math and statistics

```python
import math, statistics
print(math.floor(2.7), math.ceil(2.1), math.isclose(0.1 + 0.2, 0.3))
print(math.log10(1000), math.gcd(12, 18))
data = [4, 8, 6, 5, 3, 8]
print(statistics.mean(data), statistics.median(data), statistics.mode(data))
print(round(statistics.stdev(data), 2))
```

## os and sys: the system

```python
import os, sys
print(os.getcwd())                         # current folder
print(os.environ.get("HOME", "not set"))   # environment variables
print(sys.version.split()[0])              # Python version
print(sys.platform)
```

| Need | Use |
|---|---|
| read an environment variable | `os.environ.get("API_KEY")` |
| list a folder | `os.listdir(".")` or `Path(".").iterdir()` |
| command-line arguments | `sys.argv` |
| stop the program | `sys.exit(1)` |
| copy / move files | `shutil.copy`, `shutil.move` |
| run another program | `subprocess.run(["git", "status"])` |

## Other modules worth knowing

| Module | Purpose |
|---|---|
| `json`, `csv` | data files (Files lesson) |
| `re` | regular expressions (next lesson) |
| `pathlib`, `shutil` | paths, copying, zipping |
| `logging` | proper log messages (Quality lesson) |
| `hashlib` | fingerprints of files and text |
| `uuid` | unique IDs |
| `urllib.parse` | building and splitting URLs |
| `textwrap` | wrapping long text |
| `argparse` | command-line options for scripts |
| `sqlite3` | a database in a single file |

```python
import uuid, hashlib, textwrap
from urllib.parse import urlencode, urlparse
print(uuid.uuid4())
print(hashlib.sha256(b"hello").hexdigest()[:16])
print("https://api.example.com/search?" + urlencode({"q": "python jobs", "page": 2}))
print(urlparse("https://shop.com/items/42?ref=mail").path)
print(textwrap.shorten("A very long product description that keeps going", width=30))
```

```exercise
id: stdlib-1
title: Days until deadline
Parse `text = "31-12-2026"` into a date, then set `days_left` to the number of days from `start = date(2026, 12, 11)` until it, and `reminder` to the date 3 days before the deadline formatted like `Mon 28 Dec`.
---starter
from datetime import datetime, date, timedelta
text = "31-12-2026"
start = date(2026, 12, 11)

---hint
`deadline = datetime.strptime(text, "%d-%m-%Y").date()`. Then `(deadline - start).days`, and `(deadline - timedelta(days=3)).strftime("%a %d %b")`.
---solution
from datetime import datetime, date, timedelta
text = "31-12-2026"
start = date(2026, 12, 11)
deadline = datetime.strptime(text, "%d-%m-%Y").date()
days_left = (deadline - start).days
reminder = (deadline - timedelta(days=3)).strftime("%a %d %b")
print(days_left, reminder)
---tests
assert days_left == 20, "days_left is 20"
assert reminder == "Mon 28 Dec", "reminder is 'Mon 28 Dec'"
```

```exercise
id: stdlib-2
title: Group files by type
Using `defaultdict(list)`, build `by_ext` mapping each lowercase extension (without the dot) to a list of file names. Then set `top_ext` to the most common extension using `Counter`.
---starter
from collections import defaultdict, Counter
files = ["a.PDF", "b.jpg", "c.pdf", "d.png", "e.pdf", "f.JPG"]

---hint
`ext = name.rsplit(".", 1)[1].lower()`, then `by_ext[ext].append(name)`. For the counter: `Counter({k: len(v) ...})` or count the extensions directly.
---solution
from collections import defaultdict, Counter
files = ["a.PDF", "b.jpg", "c.pdf", "d.png", "e.pdf", "f.JPG"]
by_ext = defaultdict(list)
for name in files:
    ext = name.rsplit(".", 1)[1].lower()
    by_ext[ext].append(name)
top_ext = Counter(n.rsplit(".", 1)[1].lower() for n in files).most_common(1)[0][0]
print(dict(by_ext), top_ext)
---tests
assert dict(by_ext) == {"pdf": ["a.PDF", "c.pdf", "e.pdf"], "jpg": ["b.jpg", "f.JPG"], "png": ["d.png"]}, "by_ext groups files by lowercase extension"
assert top_ext == "pdf", "top_ext is 'pdf'"
```

```quiz
? Which function turns the text "2026-12-11" into a datetime with a format string?
+ datetime.strptime
- datetime.strftime
- date.format
= str-p-time = parse; str-f-time = format.
? What do you get when you subtract two dates?
- An int
+ A timedelta
- A date
= Use `.days` on the timedelta to get the number of days.
? Which module should you use for secure random tokens?
- random
+ secrets
- uuid
= `random` is predictable; `secrets` is made for security.
```
