## Inheritance: building on another class

A **child class** inherits all attributes and methods of a **parent class**, and can add or change (override) them. Use it for "is a" relationships: a `SavingsAccount` *is a* `BankAccount`.

```python
class Notifier:
    def __init__(self, recipient):
        self.recipient = recipient

    def format(self, message):
        return f"To {self.recipient}: {message}"

    def send(self, message):
        print("Generic:", self.format(message))

class EmailNotifier(Notifier):        # inherits from Notifier
    def send(self, message):          # override
        print("Email →", self.format(message))

class SmsNotifier(Notifier):
    def format(self, message):        # override a different method
        return f"SMS to {self.recipient}: {message[:20]}"
    def send(self, message):
        print(self.format(message))

for n in [EmailNotifier("asha@x.com"), SmsNotifier("+91 98000 00000")]:
    n.send("Your report for December is ready to download")
```

This is **polymorphism**: the loop calls `send()` without caring which kind of notifier it has.

## super(): calling the parent

Use `super()` to run the parent's version of a method, usually in `__init__`:

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.04):
        super().__init__(owner, balance)   # let the parent set owner and balance
        self.rate = rate

    def add_interest(self):
        self.balance = round(self.balance * (1 + self.rate), 2)

s = SavingsAccount("Ravi", 1000)
s.add_interest()
print(s.owner, s.balance)
print(isinstance(s, Account), issubclass(SavingsAccount, Account))
```

> **Tip:** prefer shallow inheritance (one or two levels). Often **composition**, where one object holds another (like `Cart` holding `Item`s), is simpler.

## Dunder (magic) methods

Methods with **d**ouble **under**scores let your objects work with Python's built-in syntax.

| Method | Makes this work |
|---|---|
| `__str__`, `__repr__` | `print(obj)`, `repr(obj)` |
| `__len__` | `len(obj)` |
| `__eq__`, `__lt__` | `obj == other`, `obj < other`, sorting |
| `__add__` | `obj + other` |
| `__getitem__` | `obj[i]` |
| `__contains__` | `x in obj` |
| `__iter__` | `for x in obj` |
| `__call__` | `obj()` |

```python
class Money:
    def __init__(self, amount, currency="INR"):
        self.amount = amount
        self.currency = currency
    def __add__(self, other):
        if self.currency != other.currency:
            raise ValueError("currency mismatch")
        return Money(self.amount + other.amount, self.currency)
    def __eq__(self, other):
        return (self.amount, self.currency) == (other.amount, other.currency)
    def __lt__(self, other):
        return self.amount < other.amount
    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

a, b = Money(100), Money(250)
print(a + b, a == Money(100), sorted([b, a]))

class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)
    def __len__(self):
        return len(self.songs)
    def __getitem__(self, i):
        return self.songs[i]
    def __contains__(self, song):
        return song in self.songs

p = Playlist(["Intro", "Theme", "Outro"])
print(len(p), p[1], "Theme" in p)
for song in p:          # __getitem__ also makes it loopable
    print(song)
```

## @property: computed attributes and validation

A property looks like an attribute but runs a method. Use it for values that are calculated, or to check values when they're set.

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius            # goes through the setter below

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):                 # read-only, computed
        return self._celsius * 9 / 5 + 32

t = Temperature(25)
print(t.fahrenheit)
t.celsius = 30
print(t.celsius, t.fahrenheit)
```

A leading underscore (`_celsius`) means "internal: please don't use this directly". Python doesn't enforce it; it's a convention.

## @classmethod and @staticmethod

| Decorator | Gets | Typical use |
|---|---|---|
| (none) | `self` (the object) | normal methods |
| `@classmethod` | `cls` (the class) | alternative constructors like `from_dict` |
| `@staticmethod` | nothing | a helper that belongs with the class |

```python
class User:
    def __init__(self, name, email):
        self.name, self.email = name, email

    @classmethod
    def from_dict(cls, d):
        return cls(d["name"], d["email"])

    @staticmethod
    def is_valid_email(email):
        return "@" in email

u = User.from_dict({"name": "Asha", "email": "asha@x.com"})
print(u.name, User.is_valid_email(u.email))
```

> **In automation:** `from_dict` / `from_json` classmethods are the standard way to turn API responses into objects.

## Dataclasses: classes without the boilerplate

For classes that mainly **hold data**, `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you.

```python
from dataclasses import dataclass, field, asdict

@dataclass
class Order:
    id: int
    customer: str
    amount: float
    items: list = field(default_factory=list)   # safe mutable default
    paid: bool = False

    def total_with_tax(self, rate=0.18):
        return round(self.amount * (1 + rate), 2)

o = Order(1, "Asha", 500.0, ["pen"])
print(o)
print(o == Order(1, "Asha", 500.0, ["pen"]))
print(o.total_with_tax(), asdict(o))

@dataclass(frozen=True)       # immutable, and usable as a dict key
class Point:
    x: int
    y: int
print(Point(1, 2))
```

The `: int` parts are **type hints** (covered in the Quality lesson). Dataclasses need them to know the fields.

## Abstract base classes

An abstract class defines methods that children **must** implement, a contract:

```python
from abc import ABC, abstractmethod

class Exporter(ABC):
    @abstractmethod
    def export(self, rows): ...

class CsvExporter(Exporter):
    def export(self, rows):
        return "\n".join(",".join(map(str, r)) for r in rows)

print(CsvExporter().export([[1, 2], [3, 4]]))
try:
    Exporter()
except TypeError as e:
    print("Can't create:", e)
```

```exercise
id: oop-advanced-1
title: Shapes with inheritance
Create a base class `Shape` with a method `area()` returning 0 and `describe()` returning `f"{type(self).__name__} with area {self.area():.1f}"`. Create `Rectangle(w, h)` and `Circle(r)` that override `area()` (use 3.14159 for pi).
---starter
class Shape:
    pass

class Rectangle(Shape):
    pass

class Circle(Shape):
    pass

print(Rectangle(3, 4).describe())
print(Circle(1).describe())
---hint
`describe` lives only in `Shape`; the children just define `__init__` and `area`.
---solution
class Shape:
    def area(self):
        return 0

    def describe(self):
        return f"{type(self).__name__} with area {self.area():.1f}"

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h

    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2

print(Rectangle(3, 4).describe())
print(Circle(1).describe())
---tests
assert Rectangle(3, 4).area() == 12, "Rectangle(3, 4).area() is 12"
assert Rectangle(3, 4).describe() == "Rectangle with area 12.0", "describe() for a rectangle"
assert Circle(1).describe() == "Circle with area 3.1", "describe() for a circle"
assert isinstance(Circle(2), Shape), "Circle inherits from Shape"
```

```exercise
id: oop-advanced-2
title: Product dataclass
Make a dataclass `Product` with fields `name: str`, `price: float` and `tags: list` (default empty list, using `field(default_factory=list)`). Add a classmethod `from_api(d)` that builds a Product from a dict with keys `"title"`, `"cost"` (a string) and optional `"labels"`.
---starter
from dataclasses import dataclass, field

p = Product.from_api({"title": "Lamp", "cost": "24.99"})
print(p)
---hint
`return cls(d["title"], float(d["cost"]), d.get("labels", []))`
---solution
from dataclasses import dataclass, field

@dataclass
class Product:
    name: str
    price: float
    tags: list = field(default_factory=list)

    @classmethod
    def from_api(cls, d):
        return cls(d["title"], float(d["cost"]), d.get("labels", []))

p = Product.from_api({"title": "Lamp", "cost": "24.99"})
print(p)
---tests
assert Product.from_api({"title": "Lamp", "cost": "24.99"}) == Product("Lamp", 24.99, []), "from_api builds Product('Lamp', 24.99, [])"
assert Product.from_api({"title": "Pen", "cost": "2", "labels": ["office"]}).tags == ["office"], "labels become tags"
_a, _b = Product("A", 1.0), Product("B", 2.0)
_a.tags.append("x")
assert _b.tags == [], "each product gets its own tags list"
```

```quiz
? What does `super().__init__(...)` do?
+ Runs the parent class's __init__
- Creates a new parent object
- Deletes the child's attributes
= It lets the parent set up its part of the object.
? Which dunder method makes `len(obj)` work?
- __size__
+ __len__
- __count__
= `len()` calls `obj.__len__()`.
? What does `@dataclass` generate for you?
+ __init__, __repr__ and __eq__
- Only __str__
- Database tables
= Dataclasses remove boilerplate for data-holding classes.
```
