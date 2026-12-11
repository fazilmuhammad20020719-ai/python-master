## Why loops?

Automation means doing the same thing many times: process 500 emails, rename 1,000 files, check 50 prices. A loop repeats a block of code so you write it once.

## for loops

A `for` loop goes through each item in a sequence (a string, list, range, file, and more).

```python
for fruit in ["apple", "banana", "mango"]:
    print(f"I like {fruit}")

for letter in "Hi!":
    print(letter)
```

The variable (`fruit`, `letter`) takes each value in turn. You choose its name.

## range(): counting

| Call | Gives |
|---|---|
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(2, 6)` | 2, 3, 4, 5 |
| `range(0, 10, 2)` | 0, 2, 4, 6, 8 |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 |

The stop number is **never included**.

```python
for i in range(1, 6):
    print(f"Sending email {i} of 5")

for n in range(10, 0, -3):
    print(n)
```

## Accumulating results

A very common pattern: start with an empty or zero value, then update it in the loop.

```python
prices = [12.5, 8.0, 15.25, 4.75]
total = 0
for p in prices:
    total += p
print(f"Total: {total:.2f}")

count = 0
for word in "the cat and the hat".split():
    if word == "the":
        count += 1
print("'the' appears", count, "times")
```

## while loops

A `while` loop repeats **as long as a condition is True**. Use it when you don't know in advance how many times to repeat.

```python
balance = 1000
years = 0
while balance < 2000:
    balance *= 1.07       # 7% growth
    years += 1
print(f"Doubled after {years} years: {balance:.2f}")
```

> **Warning:** if the condition never becomes False, the loop runs forever. Make sure something inside the loop moves it towards stopping. (On this site, code is stopped after 15 seconds.)

## break, continue and else

| Keyword | Effect |
|---|---|
| `break` | leave the loop immediately |
| `continue` | skip to the next round |
| `else` (on a loop) | runs only if the loop **wasn't** stopped by `break` |

```python
for n in [4, 9, -1, 7]:
    if n < 0:
        print("Negative found, stopping")
        break
    print(n)

for n in range(1, 8):
    if n % 2 == 0:
        continue          # skip even numbers
    print("odd:", n)

for email in ["a@x.com", "b@x.com"]:
    if email.endswith("@spam.com"):
        print("Spam!")
        break
else:
    print("No spam found")
```

A `while True` loop with `break` is common for retrying until success:

```python
attempt = 0
while True:
    attempt += 1
    print("Trying to connect, attempt", attempt)
    if attempt == 3:       # pretend it worked on try 3
        print("Connected")
        break
```

## enumerate(): index and value together

```python
tasks = ["Read email", "Update sheet", "Send report"]
for i, task in enumerate(tasks, start=1):
    print(f"{i}. {task}")
```

> **Tip:** don't write `for i in range(len(tasks))` just to get the index. `enumerate` is cleaner.

## zip(): loop over several lists at once

```python
names = ["Asha", "Ravi", "Meena"]
scores = [88, 92, 79]
for name, score in zip(names, scores):
    print(f"{name}: {score}")
```

`zip` stops at the shortest list.

## Nested loops

A loop inside a loop runs the inner loop completely for every outer round.

```python
for row in range(1, 4):
    line = ""
    for col in range(1, 4):
        line += f"{row * col:4}"
    print(line)
```

## Looping patterns cheat sheet

```python
nums = [3, 8, 1, 9, 4]
biggest = nums[0]
for n in nums:              # find a maximum by hand
    if n > biggest:
        biggest = n
print("max:", biggest)

evens = []
for n in nums:              # build a new list
    if n % 2 == 0:
        evens.append(n)
print("evens:", evens)

found = False
for n in nums:              # search with a flag
    if n == 9:
        found = True
        break
print("found 9:", found)
```

> **In automation:** almost every script has the shape "get a list of things → loop over them → do something to each → count successes and failures".

```exercise
id: loops-1
title: Sum of even numbers
Use a loop to add up all even numbers from 1 to 100 (inclusive) and store the result in `total`.
---starter
total = 0

print(total)
---hint
`for n in range(2, 101, 2):` gives the even numbers directly. Or loop 1–100 and check `n % 2 == 0`.
---solution
total = 0
for n in range(2, 101, 2):
    total += n
print(total)
---tests
assert total == 2550, "total is 2550"
```

```exercise
id: loops-2
title: FizzBuzz 1 to 15
Print the numbers 1 to 15, one per line, but print `Fizz` for multiples of 3, `Buzz` for multiples of 5, and `FizzBuzz` for multiples of both.
---starter
for n in range(1, 16):
    pass  # replace with your code
---hint
Inside the loop, use the same if / elif chain as in the Conditions lesson. Check `n % 15 == 0` first.
---solution
for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
---tests
assert OUTPUT.split() == ["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"], "Prints the 15 correct lines in order"
```

```exercise
id: loops-3
title: Retry until success
`responses` simulates an API: each item is the status code from one attempt. Loop through it, counting attempts in `attempts`, and `break` as soon as you get `200`. Set `ok` to True if you got a 200.
---starter
responses = [500, 503, 200, 500]
attempts = 0
ok = False

print(attempts, ok)
---hint
`for code in responses:` add 1 to attempts, then `if code == 200: ok = True` and `break`.
---solution
responses = [500, 503, 200, 500]
attempts = 0
ok = False
for code in responses:
    attempts += 1
    if code == 200:
        ok = True
        break
print(attempts, ok)
---tests
assert attempts == 3, "Stops after 3 attempts"
assert ok is True, "ok is True"
```

```quiz
? How many times does `for i in range(2, 8):` run?
- 8
+ 6
- 7
= It gives 2, 3, 4, 5, 6, 7: the stop value 8 is not included.
? What does `continue` do?
- Stops the loop
+ Skips the rest of this round and moves to the next
- Restarts the loop from the beginning
= `break` stops; `continue` skips to the next item.
? Which gives both the index and the item?
- zip(items)
+ enumerate(items)
- range(items)
= `enumerate` yields (index, item) pairs.
```
