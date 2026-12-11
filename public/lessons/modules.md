## What is a module?

A **module** is simply a `.py` file whose code you can reuse in another file. A **package** is a folder of modules. Python comes with hundreds of modules (the **standard library**), and over 500,000 more can be installed from PyPI.

## Importing

```python
import math
print(math.sqrt(25), math.pi)

from math import floor, ceil      # import specific names
print(floor(3.7), ceil(3.2))

import datetime as dt             # a shorter alias
print(dt.date.today().year >= 2024)

from collections import Counter
print(Counter("banana"))
```

| Style | Use |
|---|---|
| `import math` | clear where names come from: `math.sqrt` |
| `from math import sqrt` | shorter, for names you use a lot |
| `import pandas as pd` | conventional aliases (`pd`, `np`, `dt`) |
| `from math import *` | avoid: you can't tell where names come from |

Useful tools to explore a module:

```python
import random
print(dir(random)[:12])         # names inside the module
help(random.choice)
```

## Your own modules

Any `.py` file can be imported by another file in the same folder. Suppose your project looks like this:

```text
my_project/
├── main.py
└── helpers.py
```

```py-local
# helpers.py
TAX = 0.18

def with_tax(price):
    return round(price * (1 + TAX), 2)
```

```py-local
# main.py
import helpers
from helpers import with_tax

print(helpers.TAX)
print(with_tax(100))
```

Run it with `python main.py`.

You can try the same idea here: this code writes a module file to the browser's disk, then imports it.

```python
from pathlib import Path
Path("helpers.py").write_text("TAX = 0.18\ndef with_tax(p):\n    return round(p * (1 + TAX), 2)\n")

import sys, importlib
sys.path.insert(0, ".")
import helpers
importlib.reload(helpers)
print(helpers.with_tax(100))
```

## if __name__ == "__main__"

When a file is **run directly**, Python sets its `__name__` to `"__main__"`. When it is **imported**, `__name__` is the module name. This lets a file work both as a script and as an importable module:

```py-local
# report.py
def build_report(data):
    return f"{len(data)} rows"

def main():
    print(build_report([1, 2, 3]))

if __name__ == "__main__":   # only runs with: python report.py
    main()
```

```python
print(__name__)
```

> **Tip:** put your script's top-level steps in a `main()` function and call it under this check. Every professional Python script does this.

## Packages

A package is a folder of modules. An `__init__.py` file marks it as a package (and can be empty).

```text
my_project/
├── main.py
└── tools/
    ├── __init__.py
    ├── emailer.py
    └── sheets.py
```

```py-local
from tools.emailer import send_email
from tools import sheets
```

## pip: installing packages

`pip` downloads packages from PyPI (pypi.org). Run these in a terminal, not inside Python:

```powershell
pip install requests
pip install requests pandas openpyxl
pip install requests==2.32.3
pip install --upgrade requests
pip list
pip uninstall requests
```

> **Tip:** if `pip` isn't found on Windows, use `py -m pip install requests` or `python -m pip install requests`.

## Virtual environments (venv)

Different projects need different package versions. A **virtual environment** is a private folder of packages for one project, so projects don't clash. Make one per project:

```powershell
cd my_project
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install requests
```

On Mac or Linux, activate with `source .venv/bin/activate`. When it's active, your prompt shows `(.venv)`. Leave it with `deactivate`.

> **Common mistake:** If PowerShell says running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then activate again.

In VS Code, press **Ctrl + Shift + P → Python: Select Interpreter** and pick the `.venv` one.

## requirements.txt

Record your project's packages so anyone (or a server) can install exactly the same set:

```powershell
pip freeze > requirements.txt
pip install -r requirements.txt
```

```text
requests==2.32.3
pandas==2.2.3
python-dotenv==1.0.1
```

> **In automation:** every project you deploy (to a server, Docker, or the cloud) needs a `requirements.txt`. Keep `.venv` out of Git; commit `requirements.txt` instead.

## Packages you'll use in this course

| Package | For |
|---|---|
| `requests` / `httpx` | calling web APIs |
| `python-dotenv` | loading secrets from `.env` |
| `pandas`, `openpyxl` | tables and Excel |
| `beautifulsoup4`, `playwright` | web scraping |
| `fastapi`, `uvicorn` | building your own API |
| `anthropic` | calling Claude |
| `pytest` | testing |

```exercise
id: modules-1
title: Use the standard library
Using imports, set `root` to the square root of 144 (use `math`), `biggest` to the most common letter in `"mississippi"` (use `collections.Counter` and its `most_common`), and `joined` to the path `data/2026/report.csv` built with `pathlib.PurePosixPath`.
---starter
# import what you need

word = "mississippi"

---hint
`Counter(word).most_common(1)` returns `[('i', 4)]` or `[('s', 4)]`; take `[0][0]`. Paths: `PurePosixPath("data") / "2026" / "report.csv"`, then `str(...)`.
---solution
import math
from collections import Counter
from pathlib import PurePosixPath

word = "mississippi"
root = math.sqrt(144)
biggest = Counter(word).most_common(1)[0][0]
joined = str(PurePosixPath("data") / "2026" / "report.csv")
print(root, biggest, joined)
---tests
assert root == 12, "root is 12"
assert biggest in ("i", "s"), "biggest is one of the most common letters (i or s, 4 each)"
assert joined == "data/2026/report.csv", "joined is 'data/2026/report.csv'"
```

```quiz
? What is `__name__` when you run `python report.py` directly?
+ "__main__"
- "report"
- None
= Run directly, a file's `__name__` is "__main__"; imported, it's the module name.
? What's the main reason to use a virtual environment?
- It makes Python faster
+ Each project gets its own packages and versions
- It is required to use pip
= venvs keep projects' dependencies separate.
? Where do you type `pip install requests`?
+ In a terminal (PowerShell)
- Inside a Python file
- In the Python `>>>` prompt
= pip is a command-line tool.
```
