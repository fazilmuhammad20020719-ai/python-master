## Why files?

Programs forget everything when they stop. Files let you **save results, read data, and swap information with other tools** like Excel. The examples here really run: this site gives Python a small private disk in your browser.

## Writing and reading text

Use `open(path, mode)` inside a `with` block. `with` closes the file automatically, even if an error happens.

| Mode | Meaning |
|---|---|
| `"r"` | read (default); error if missing |
| `"w"` | write: creates the file, or **erases** it first |
| `"a"` | append to the end |
| `"x"` | create; error if it exists |
| `"rb"` / `"wb"` | binary (images, PDFs) |

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("First line\n")
    f.write("Second line\n")

with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("Added later\n")

with open("notes.txt", encoding="utf-8") as f:
    content = f.read()
print(content)
```

> **Tip:** always pass `encoding="utf-8"`. Without it, Windows may use an old encoding and break names like "José" or emoji.

## Reading line by line

```python
with open("log.txt", "w", encoding="utf-8") as f:
    f.write("INFO start\nERROR disk full\nINFO retry\nERROR timeout\n")

errors = []
with open("log.txt", encoding="utf-8") as f:
    for line in f:                 # memory-friendly, even for huge files
        line = line.strip()
        if line.startswith("ERROR"):
            errors.append(line)
print(errors)

with open("log.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()  # all lines, no "\n"
print(len(lines), "lines")
```

`f.writelines(list_of_strings)` writes many lines (you add the `\n` yourself).

## CSV files

CSV (comma-separated values) is the universal table format: Excel and Google Sheets export it. Use the `csv` module; it correctly handles commas inside quotes.

```python
import csv

rows = [
    ["name", "email", "spent"],
    ["Asha", "asha@x.com", 950],
    ["Ravi", "ravi@y.com", 300],
]
with open("customers.csv", "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows(rows)

with open("customers.csv", newline="", encoding="utf-8") as f:
    for row in csv.reader(f):
        print(row)
```

> **Tip:** `newline=""` is needed for CSV files, or Windows adds blank lines between rows.

### DictReader and DictWriter: rows as dicts

Much clearer, because you use column names instead of positions:

```python
import csv

with open("customers.csv", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["name"], float(row["spent"]) * 1.1)

new = [{"name": "Meena", "total": 120}, {"name": "John", "total": 80}]
with open("totals.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["name", "total"])
    w.writeheader()
    w.writerows(new)
print(open("totals.csv", encoding="utf-8").read())
```

> **Careful:** every value from a CSV is a **string**. Convert numbers with `int()` or `float()`.

## JSON files

JSON is how APIs, config files and web apps exchange data. Python's `json` module converts between JSON text and dicts/lists.

| Function | Direction |
|---|---|
| `json.dumps(obj)` | Python → JSON **string** |
| `json.loads(text)` | JSON string → Python |
| `json.dump(obj, f)` | Python → JSON **file** |
| `json.load(f)` | JSON file → Python |

(The `s` stands for "string".)

```python
import json

settings = {"theme": "dark", "retries": 3, "emails": ["a@x.com"], "debug": False}
with open("settings.json", "w", encoding="utf-8") as f:
    json.dump(settings, f, indent=2)

with open("settings.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded["retries"], loaded["emails"])

text = '{"name": "Asha", "active": true, "manager": null}'
data = json.loads(text)
print(data, type(data))
print(json.dumps(data, indent=2))
```

| JSON | Python |
|---|---|
| object `{}` | dict |
| array `[]` | list |
| string | str |
| number | int / float |
| `true` / `false` | `True` / `False` |
| `null` | `None` |

## Paths with pathlib

`pathlib.Path` is the modern way to work with file and folder paths. It works on Windows, Mac and Linux.

```python
from pathlib import Path

folder = Path("reports")
folder.mkdir(exist_ok=True)              # create if missing
(folder / "jan.txt").write_text("January", encoding="utf-8")
(folder / "feb.txt").write_text("February", encoding="utf-8")
(folder / "chart.png").write_bytes(b"fake")

for p in sorted(folder.iterdir()):
    print(p.name, p.stem, p.suffix, p.stat().st_size, "bytes")

print([p.name for p in folder.glob("*.txt")])
print((folder / "jan.txt").read_text(encoding="utf-8"))
print(Path("data.csv").exists())
```

| Path feature | Example |
|---|---|
| join paths | `Path("a") / "b" / "c.txt"` |
| name parts | `.name`, `.stem`, `.suffix`, `.parent` |
| check | `.exists()`, `.is_file()`, `.is_dir()` |
| find files | `.glob("*.csv")`, `.rglob("*.pdf")` (all subfolders) |
| quick read/write | `.read_text()`, `.write_text()` |
| move/rename/delete | `.rename(new)`, `.unlink()` |

## A real automation: file organiser

On your own PC, this sorts a Downloads folder by file type:

```py-local
from pathlib import Path
import shutil

downloads = Path.home() / "Downloads"
groups = {
    "Images": {".jpg", ".jpeg", ".png", ".gif"},
    "Documents": {".pdf", ".docx", ".txt", ".xlsx"},
    "Archives": {".zip", ".rar"},
}
for file in downloads.iterdir():
    if not file.is_file():
        continue
    for folder, exts in groups.items():
        if file.suffix.lower() in exts:
            target = downloads / folder
            target.mkdir(exist_ok=True)
            shutil.move(str(file), target / file.name)
            print(f"Moved {file.name} → {folder}")
            break
```

> **Warning:** test file-moving or deleting scripts on a **copy** of your folder first. There's no undo.

```exercise
id: files-1
title: Count error lines
The starter writes `app.log`. Read it back and set `error_count` to the number of lines containing `ERROR`, and `last_error` to the text of the last such line (without the newline).
---starter
with open("app.log", "w", encoding="utf-8") as f:
    f.write("INFO boot\nERROR db down\nINFO ok\nERROR api timeout\nINFO done\n")

error_count = 0
last_error = None

print(error_count, last_error)
---hint
`with open("app.log", encoding="utf-8") as f:` then `for line in f:` and `if "ERROR" in line:`. Use `line.strip()`.
---solution
with open("app.log", "w", encoding="utf-8") as f:
    f.write("INFO boot\nERROR db down\nINFO ok\nERROR api timeout\nINFO done\n")

error_count = 0
last_error = None
with open("app.log", encoding="utf-8") as f:
    for line in f:
        if "ERROR" in line:
            error_count += 1
            last_error = line.strip()
print(error_count, last_error)
---tests
assert error_count == 2, "error_count is 2"
assert last_error == "ERROR api timeout", "last_error is 'ERROR api timeout'"
```

```exercise
id: files-2
title: CSV to JSON report
The starter creates `sales.csv`. Read it with `csv.DictReader`, total the `amount` column per `region` into a dict `totals` (amounts as floats), then save `totals` to `totals.json` with `json.dump`.
---starter
import csv, json
with open("sales.csv", "w", newline="", encoding="utf-8") as f:
    f.write("region,amount\nnorth,100.5\nsouth,40\nnorth,20\n")

totals = {}

---hint
`for row in csv.DictReader(f): totals[row["region"]] = totals.get(row["region"], 0) + float(row["amount"])`
---solution
import csv, json
with open("sales.csv", "w", newline="", encoding="utf-8") as f:
    f.write("region,amount\nnorth,100.5\nsouth,40\nnorth,20\n")

totals = {}
with open("sales.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        totals[row["region"]] = totals.get(row["region"], 0) + float(row["amount"])
with open("totals.json", "w", encoding="utf-8") as f:
    json.dump(totals, f)
print(totals)
---tests
assert totals == {"north": 120.5, "south": 40.0}, "totals is {'north': 120.5, 'south': 40.0}"
import json as _j
assert _j.load(open("totals.json")) == {"north": 120.5, "south": 40.0}, "totals.json contains the totals"
```

```quiz
? Which mode erases a file's contents before writing?
+ "w"
- "a"
- "r"
= "w" truncates (empties) the file. Use "a" to add to the end.
? Which function turns a JSON string into a Python object?
- json.dumps
+ json.loads
- json.dump
= `loads` = load from a string. `load` reads from a file.
? What type is every value read by csv.DictReader?
- It depends on the column
+ str
- float for numbers
= CSV is plain text; convert numbers yourself.
```
