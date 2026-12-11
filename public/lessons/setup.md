## What is Python?

Python is a programming language: a way to give a computer exact instructions in words that are close to English. It is the most popular language for **automation, data and AI** because it is short to write and easy to read.

```python
print("Hello, World!")
```

That one line is a complete program. Press **Run ▶** on the box above. Every grey Python box on this site is editable: change the text inside the quotes and run it again.

> **Tip:** You can also press **Ctrl + Enter** inside any code box to run it.

## Install Python on your computer

You can practise everything in stages 1–6 right here in the browser. For real projects (stage 7 onwards) you need Python on your own PC.

**Windows**

1. Go to **python.org/downloads** and download Python 3.12 or newer.
2. Run the installer and tick **Add python.exe to PATH** before clicking Install.
3. Open PowerShell and check it worked:

```powershell
python --version
```

You should see something like `Python 3.12.10`.

**Mac:** install from python.org, then use `python3 --version` in Terminal.

> **Common mistake:** forgetting to tick "Add python.exe to PATH". If `python` is "not recognized", run the installer again, choose **Modify**, and tick it.

## Install VS Code (your code editor)

1. Download **VS Code** from code.visualstudio.com.
2. Open it, click the **Extensions** icon (four squares) and install **Python** by Microsoft.
3. Create a folder such as `python-learning`, then **File → Open Folder**.
4. Make a new file called `hello.py`. The `.py` ending tells everyone it is Python.

## Run a Python file

Type your code in `hello.py`, save it, then either press the **▶** button in the top right of VS Code or run it in the terminal:

```powershell
python hello.py
```

Python reads your file **from top to bottom, one line at a time**. That order matters:

```python
print("Step 1: wake up")
print("Step 2: drink water")
print("Step 3: learn Python")
```

## print(): showing output

`print()` displays whatever you put inside the brackets. Text goes inside quotes; numbers do not.

```python
print("Hello")
print(25)
print("I am", 25, "years old")   # commas join items with a space
print()                          # an empty print gives a blank line
print("Line 1\nLine 2")          # \n starts a new line
```

`print()` has two useful options:

| Option | What it controls | Default |
|---|---|---|
| `sep` | what goes **between** items | a space `" "` |
| `end` | what goes at the **end** | a new line `"\n"` |

```python
print("A", "B", "C", sep="-")
print("2026", "12", "11", sep="/")
print("Loading", end="...")
print("done!")
```

## Comments: notes for humans

Python ignores everything after a `#` on a line. Use comments to explain **why** your code does something.

```python
# This program greets the user
print("Hi!")  # a comment can follow code too

# print("This line is switched off")
```

> **Tip:** "Commenting out" a line (putting `#` in front) is a quick way to switch code off while testing. In VS Code, select lines and press **Ctrl + /**.

## Errors are normal

Every programmer sees errors daily. Python tells you the **line number** and the **type** of problem. Run this broken code and read the message:

```python
print("Hello"
```

`SyntaxError` means Python couldn't understand the grammar: here, the closing bracket is missing. Fix it and run again.

| Error | Usual cause |
|---|---|
| `SyntaxError` | Missing bracket, quote or colon |
| `NameError` | Misspelled name, or using something before creating it |
| `IndentationError` | Spaces at the start of a line where there shouldn't be |

```exercise
id: setup-1
title: Your first program
Write a program that prints exactly these two lines:

`Hello, Python!` and then `I am learning to code.`
---starter
# Write your two print() lines below

---hint
Use two separate `print()` calls, and put each sentence inside quotes.
---solution
print("Hello, Python!")
print("I am learning to code.")
---tests
assert "Hello, Python!" in OUTPUT, "Prints Hello, Python!"
assert "I am learning to code." in OUTPUT, "Prints I am learning to code."
assert OUTPUT.strip().split("\n") == ["Hello, Python!", "I am learning to code."], "Prints exactly two lines, in order"
```

```exercise
id: setup-2
title: Use sep and end
Using **one** `print()` call with `sep`, print the date `11/12/2026` from the three values `"11"`, `"12"` and `"2026"`. Then, using `end`, make `Saving` and `done` appear on one line as `Saving... done`.
---starter
print("11", "12", "2026")
print("Saving")
print("done")
---hint
`print("a", "b", sep="/")` gives `a/b`. `print("Saving", end="... ")` stops the new line.
---solution
print("11", "12", "2026", sep="/")
print("Saving", end="... ")
print("done")
---tests
assert "11/12/2026" in OUTPUT, "Prints 11/12/2026"
assert "Saving... done" in OUTPUT, "Prints Saving... done on one line"
```

```quiz
? What does Python do with a line that starts with `#`?
- Prints it in bold
+ Ignores it
- Runs it twice
= Anything after `#` is a comment for humans; Python skips it.
? What is the output of `print("a", "b", sep="")`?
- a b
+ ab
- a,b
= `sep` sets what goes between items. An empty string means nothing goes between them.
? Which error do you get if you forget a closing bracket?
- NameError
- ValueError
+ SyntaxError
= Missing brackets, quotes or colons break Python's grammar rules, which is a SyntaxError.
```
