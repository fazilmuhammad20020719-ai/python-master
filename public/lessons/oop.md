## Objects bundle data and behaviour

So far, data (variables) and behaviour (functions) have been separate. **Object-oriented programming (OOP)** puts them together. A **class** is a blueprint; an **object** (or **instance**) is one thing built from it.

| Class (blueprint) | Objects (instances) |
|---|---|
| `Customer` | Asha, Ravi, Meena |
| `EmailMessage` | each email in the inbox |
| `BankAccount` | each person's account |

You've used objects all along: `"hi".upper()` calls the `upper` **method** on a `str` object.

## Your first class

```python
class Dog:
    def __init__(self, name, age):
        self.name = name      # attributes: data stored on the object
        self.age = age

    def bark(self):           # a method: a function that belongs to the class
        return f"{self.name} says woof!"

rex = Dog("Rex", 3)
luna = Dog("Luna", 5)
print(rex.name, rex.age)
print(luna.bark())
print(type(rex))
```

Key parts:

1. `class Dog:` defines the class. Class names use **CapWords** style.
2. `__init__` is the **constructor**: it runs automatically when you create an object with `Dog(...)`.
3. `self` is the object itself. Python passes it in automatically; you write `rex.bark()`, not `bark(rex)`.
4. `self.name = name` stores data **on that object**, so each dog has its own name.

> **Common mistake:** forgetting `self` as the first parameter of a method gives `TypeError: bark() takes 0 positional arguments but 1 was given`.

## Methods that change the object

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def statement(self):
        return f"{self.owner}: {self.balance:.2f} ({len(self.history)} transactions)"

acct = BankAccount("Asha", 100)
acct.deposit(50)
acct.withdraw(30)
print(acct.statement())
print(acct.history)
try:
    acct.withdraw(1000)
except ValueError as e:
    print("Error:", e)
```

This is the power of classes: the rules (no negative deposits, no overdrafts) live **with** the data, so nobody can forget them.

## Each object has its own data

```python
class Counter:
    def __init__(self):
        self.count = 0
    def click(self):
        self.count += 1
        return self.count

a = Counter()
b = Counter()
a.click(); a.click(); b.click()
print(a.count, b.count)
```

## Class attributes vs instance attributes

A **class attribute** is shared by every object. An **instance attribute** (set via `self.`) belongs to one object.

```python
class Employee:
    company = "Acme Ltd"       # class attribute: shared
    raise_pct = 0.05

    def __init__(self, name, salary):
        self.name = name        # instance attributes
        self.salary = salary

    def apply_raise(self):
        self.salary = round(self.salary * (1 + self.raise_pct))

e1 = Employee("Asha", 50000)
e2 = Employee("Ravi", 42000)
e1.apply_raise()
print(e1.salary, e2.salary, e1.company, Employee.company)
```

## Printing objects nicely: __str__ and __repr__

By default, printing an object shows something like `<__main__.Book object at 0x…>`. Define `__str__` (for users) and `__repr__` (for developers):

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
    def __str__(self):
        return f"{self.title} by {self.author}"
    def __repr__(self):
        return f"Book({self.title!r}, {self.author!r})"

b = Book("Dune", "Frank Herbert")
print(b)            # uses __str__
print([b])          # lists use __repr__
```

## Objects working together

Objects can hold other objects. This is how real programs are modelled:

```python
class Item:
    def __init__(self, name, price, qty=1):
        self.name, self.price, self.qty = name, price, qty
    def total(self):
        return self.price * self.qty

class Cart:
    def __init__(self):
        self.items = []
    def add(self, item):
        self.items.append(item)
        return self          # returning self allows chaining
    def total(self):
        return sum(i.total() for i in self.items)
    def summary(self):
        return [f"{i.qty} × {i.name}" for i in self.items]

cart = Cart().add(Item("Pen", 1.5, 4)).add(Item("Notebook", 3.25))
print(cart.summary(), cart.total())
```

## When should you use a class?

| Use a class when… | Stick with functions and dicts when… |
|---|---|
| data and the rules for it belong together | you're transforming data step by step |
| you need many similar objects with state | a short script does one job |
| you want to hide details behind methods | a dict holds everything you need |

> **In automation:** you'll mostly **use** classes from libraries (`requests.Session`, `pandas.DataFrame`, `anthropic.Anthropic`). Writing your own is useful for things like an `EmailBot` or `ReportBuilder` that keep settings and state together.

```exercise
id: oop-1
title: A Task class
Create a class `Task` with attributes `title` and `done` (False by default). Add a method `complete()` that sets `done` to True, and `__str__` returning `"[x] title"` when done or `"[ ] title"` when not.
---starter
class Task:
    pass

t = Task("Send report")
print(t)
t.complete()
print(t)
---hint
`def __init__(self, title, done=False):` and `def __str__(self): return f"[{'x' if self.done else ' '}] {self.title}"`
---solution
class Task:
    def __init__(self, title, done=False):
        self.title = title
        self.done = done

    def complete(self):
        self.done = True

    def __str__(self):
        mark = "x" if self.done else " "
        return f"[{mark}] {self.title}"

t = Task("Send report")
print(t)
t.complete()
print(t)
---tests
assert Task("A").done is False, "done is False by default"
_t = Task("Call Ravi")
assert str(_t) == "[ ] Call Ravi", "str() of a new task is '[ ] Call Ravi'"
_t.complete()
assert _t.done is True and str(_t) == "[x] Call Ravi", "after complete(), str() is '[x] Call Ravi'"
```

```exercise
id: oop-2
title: Inventory with rules
Create `Inventory` with an empty dict `stock`. Methods: `add(name, qty)` increases stock; `remove(name, qty)` decreases it but raises `ValueError` if there isn't enough; `count(name)` returns the quantity (0 if unknown).
---starter
class Inventory:
    pass

inv = Inventory()
inv.add("pen", 10)
inv.remove("pen", 3)
print(inv.count("pen"))
---hint
In `remove`: `if self.count(name) < qty: raise ValueError("not enough")`. In `count`: `return self.stock.get(name, 0)`.
---solution
class Inventory:
    def __init__(self):
        self.stock = {}

    def add(self, name, qty):
        self.stock[name] = self.stock.get(name, 0) + qty

    def remove(self, name, qty):
        if self.count(name) < qty:
            raise ValueError("not enough stock")
        self.stock[name] -= qty

    def count(self, name):
        return self.stock.get(name, 0)

inv = Inventory()
inv.add("pen", 10)
inv.remove("pen", 3)
print(inv.count("pen"))
---tests
_i = Inventory()
_i.add("pen", 10); _i.add("pen", 5); _i.remove("pen", 3)
assert _i.count("pen") == 12, "10 + 5 - 3 = 12 pens"
assert _i.count("cup") == 0, "count of an unknown item is 0"
def _err():
    try:
        _i.remove("pen", 100)
    except ValueError:
        return True
    return False
assert _err(), "removing too many raises ValueError"
assert Inventory().stock == {}, "each Inventory starts with its own empty stock"
```

```quiz
? What is `self` in a method?
+ The object the method was called on
- The class itself
- A keyword that must be typed as an argument when calling
= Python passes the object in automatically: `acct.deposit(5)` becomes `deposit(acct, 5)`.
? When does `__init__` run?
- When the class is defined
+ Each time you create an object from the class
- When you print the object
= It's the constructor, called by `ClassName(...)`.
? A class attribute is…
+ Shared by every instance
- Different for every instance
- Only readable inside __init__
= Instance attributes are set with `self.x = ...`; class attributes are defined in the class body.
```
