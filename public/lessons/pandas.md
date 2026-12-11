## Why pandas?

**pandas** is Python's spreadsheet engine. It loads tables from CSV, Excel, JSON or databases into a **DataFrame**, then filters, cleans, groups and exports them in a few lines. It's the standard tool for data automation and reporting.

```powershell
pip install pandas openpyxl
```

The examples below run in your browser (the first run downloads pandas, which takes a few seconds).

## DataFrames and Series

A **DataFrame** is a table: rows and named columns. Each column is a **Series**.

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Asha", "Ravi", "Meena", "John", "Lina"],
    "region": ["north", "south", "north", "east", "south"],
    "sales": [1200, 850, 430, 990, 1500],
    "joined": ["2024-01-15", "2023-07-01", "2025-03-20", "2024-11-02", "2022-05-09"],
})
print(df)
print(df.shape)        # (rows, columns)
print(df.dtypes)
```

## Looking at your data

| Code | Shows |
|---|---|
| `df.head(n)` / `df.tail(n)` | first / last rows |
| `df.info()` | columns, types, missing values |
| `df.describe()` | stats for number columns |
| `df.columns` | column names |
| `df["col"].value_counts()` | how often each value appears |
| `df["col"].unique()` | distinct values |

```python
import pandas as pd
df = pd.DataFrame({"region": ["north", "south", "north", "east"], "sales": [1200, 850, 430, 990]})
print(df.head(2))
print(df.describe())
print(df["region"].value_counts())
```

## Selecting columns and rows

```python
import pandas as pd
df = pd.DataFrame({"name": ["Asha", "Ravi", "Meena"], "region": ["north", "south", "north"], "sales": [1200, 850, 430]})

print(df["sales"])                 # one column (Series)
print(df[["name", "sales"]])       # several columns (DataFrame)
print(df.iloc[0])                  # row by position
print(df.loc[df["name"] == "Ravi", "sales"])   # rows by condition, column by name
```

## Filtering

Conditions give True/False for each row; use them inside `df[...]`. Combine with `&` (and), `|` (or), `~` (not), and **brackets around each condition**.

```python
import pandas as pd
df = pd.DataFrame({"name": ["Asha", "Ravi", "Meena", "John"], "region": ["north", "south", "north", "east"], "sales": [1200, 850, 430, 990]})

print(df[df["sales"] > 900])
print(df[(df["region"] == "north") & (df["sales"] > 500)])
print(df[df["region"].isin(["south", "east"])])
print(df[df["name"].str.startswith("M")])
print(df.query("sales < 1000 and region != 'east'"))
```

> **Common mistake:** writing `and` / `or` between pandas conditions. Use `&` / `|` with brackets: `(a > 1) & (b < 2)`.

## Adding and changing columns

```python
import pandas as pd
df = pd.DataFrame({"name": ["Asha", "Ravi"], "sales": [1200, 850], "joined": ["2024-01-15", "2023-07-01"]})

df["bonus"] = df["sales"] * 0.1                         # maths on a whole column
df["tier"] = df["sales"].apply(lambda s: "gold" if s >= 1000 else "silver")
df["name_upper"] = df["name"].str.upper()               # string methods via .str
df["joined"] = pd.to_datetime(df["joined"])
df["year"] = df["joined"].dt.year                       # date parts via .dt
df = df.rename(columns={"sales": "revenue"})
print(df)
```

## Sorting

```python
import pandas as pd
df = pd.DataFrame({"name": ["Asha", "Ravi", "Meena"], "region": ["north", "south", "north"], "sales": [1200, 850, 430]})
print(df.sort_values("sales", ascending=False))
print(df.sort_values(["region", "sales"], ascending=[True, False]))
print(df.nlargest(2, "sales"))
```

## Grouping and summarising

`groupby` is pandas' superpower, like a pivot table:

```python
import pandas as pd
df = pd.DataFrame({
    "region": ["north", "south", "north", "east", "south"],
    "product": ["pen", "pen", "ink", "ink", "ink"],
    "sales": [1200, 850, 430, 990, 1500],
})
print(df.groupby("region")["sales"].sum())
print(df.groupby("region")["sales"].agg(["sum", "mean", "count"]))
summary = df.groupby("region", as_index=False).agg(total=("sales", "sum"), orders=("sales", "count"))
print(summary.sort_values("total", ascending=False))
print(df.pivot_table(index="region", columns="product", values="sales", aggfunc="sum", fill_value=0))
```

## Cleaning messy data

Real data has gaps, duplicates, wrong types and stray spaces:

```python
import pandas as pd
import numpy as np
raw = pd.DataFrame({
    "email": [" Asha@X.com", "ravi@y.com", "ravi@y.com", None, "meena@z.com "],
    "amount": ["1,200", "850", "850", "300", "n/a"],
})
df = raw.copy()
df["email"] = df["email"].str.strip().str.lower()
df = df.dropna(subset=["email"])                   # drop rows with no email
df = df.drop_duplicates()
df["amount"] = pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce")
df["amount"] = df["amount"].fillna(0)
print(df)
print(df.isna().sum())
```

| Task | Code |
|---|---|
| count missing values | `df.isna().sum()` |
| drop rows with missing values | `df.dropna()` |
| fill missing values | `df["col"].fillna(0)` |
| remove duplicates | `df.drop_duplicates()` |
| text to number (bad → NaN) | `pd.to_numeric(col, errors="coerce")` |
| text to date | `pd.to_datetime(col)` |

## Combining tables

```python
import pandas as pd
orders = pd.DataFrame({"order_id": [1, 2, 3], "customer_id": [10, 20, 10], "total": [250, 90, 40]})
customers = pd.DataFrame({"customer_id": [10, 20], "name": ["Asha", "Ravi"]})
merged = orders.merge(customers, on="customer_id", how="left")   # like VLOOKUP
print(merged)
more = pd.DataFrame({"order_id": [4], "customer_id": [20], "total": [60]})
print(pd.concat([orders, more], ignore_index=True))             # stack rows
```

## Reading and writing files

On your PC:

```py-local
import pandas as pd

df = pd.read_csv("sales.csv")
df = pd.read_excel("report.xlsx", sheet_name="Data")
df = pd.read_json("orders.json")

df.to_csv("clean_sales.csv", index=False)
df.to_excel("summary.xlsx", index=False, sheet_name="Summary")

with pd.ExcelWriter("monthly_report.xlsx") as writer:    # several sheets
    df.to_excel(writer, sheet_name="All", index=False)
    df.groupby("region")["sales"].sum().to_excel(writer, sheet_name="By region")
```

Turning API JSON into a table:

```python
import pandas as pd
api = [{"id": 1, "user": {"name": "Asha", "city": "Pune"}, "total": 250},
       {"id": 2, "user": {"name": "Ravi", "city": "Delhi"}, "total": 90}]
print(pd.json_normalize(api))
```

> **In automation:** "Every Monday, download last week's orders, clean them, total by region, and email an Excel report" is a classic job: requests + pandas + an email library.

```exercise
id: pandas-1
title: Regional sales report
From `df`, build `report`: a DataFrame with columns `region` and `total` (sum of `sales`), sorted from highest total to lowest, with a normal 0..n index. Ignore rows where `status` is `"cancelled"`.
---starter
import pandas as pd
df = pd.DataFrame({
    "region": ["north", "south", "north", "east", "south", "east"],
    "sales": [100, 250, 300, 80, 50, 450],
    "status": ["paid", "paid", "paid", "cancelled", "paid", "paid"],
})

print(report)
---hint
Filter with `df[df["status"] != "cancelled"]`, then `.groupby("region", as_index=False)["sales"].sum()`, rename `sales` to `total`, `sort_values("total", ascending=False)` and `reset_index(drop=True)`.
---solution
import pandas as pd
df = pd.DataFrame({
    "region": ["north", "south", "north", "east", "south", "east"],
    "sales": [100, 250, 300, 80, 50, 450],
    "status": ["paid", "paid", "paid", "cancelled", "paid", "paid"],
})
paid = df[df["status"] != "cancelled"]
report = (paid.groupby("region", as_index=False)["sales"].sum()
              .rename(columns={"sales": "total"})
              .sort_values("total", ascending=False)
              .reset_index(drop=True))
print(report)
---tests
assert list(report.columns) == ["region", "total"], "columns are region and total"
assert report["region"].tolist() == ["east", "north", "south"], "sorted east, north, south"
assert report["total"].tolist() == [450, 400, 300], "totals are 450, 400, 300 (cancelled row ignored)"
assert report.index.tolist() == [0, 1, 2], "index is 0, 1, 2"
```

```exercise
id: pandas-2
title: Clean a customer export
Clean `raw` into `clean`: emails stripped and lowercased, rows with no email removed, duplicate emails removed (keep the first), and `spent` converted to numbers with bad values as 0. Then set `total_spent` to the sum of `spent`.
---starter
import pandas as pd
raw = pd.DataFrame({
    "email": ["A@X.COM ", "b@y.com", None, "a@x.com", "c@z.com"],
    "spent": ["100", "50.5", "20", "999", "oops"],
})

---hint
`df["email"].str.strip().str.lower()`, `dropna(subset=["email"])`, `drop_duplicates(subset="email")`, `pd.to_numeric(..., errors="coerce").fillna(0)`.
---solution
import pandas as pd
raw = pd.DataFrame({
    "email": ["A@X.COM ", "b@y.com", None, "a@x.com", "c@z.com"],
    "spent": ["100", "50.5", "20", "999", "oops"],
})
clean = raw.copy()
clean["email"] = clean["email"].str.strip().str.lower()
clean = clean.dropna(subset=["email"]).drop_duplicates(subset="email")
clean["spent"] = pd.to_numeric(clean["spent"], errors="coerce").fillna(0)
total_spent = clean["spent"].sum()
print(clean, total_spent)
---tests
assert clean["email"].tolist() == ["a@x.com", "b@y.com", "c@z.com"], "emails are cleaned, deduplicated, blanks removed"
assert clean["spent"].tolist() == [100.0, 50.5, 0.0], "spent is numeric, with 'oops' as 0"
assert float(total_spent) == 150.5, "total_spent is 150.5"
```

```quiz
? How do you combine two pandas conditions with "and"?
- cond1 and cond2
+ (cond1) & (cond2)
- cond1 && cond2
= pandas uses `&`, `|` and `~`, with brackets around each condition.
? What does `df.groupby("region")["sales"].sum()` give?
+ Total sales for each region
- The number of regions
- Sales sorted by region
= groupby splits rows into groups, then sum adds each group.
? Which reads an Excel file?
+ pd.read_excel("file.xlsx")
- pd.open("file.xlsx")
- pd.read_csv("file.xlsx")
= read_excel needs the openpyxl package for .xlsx files.
```
