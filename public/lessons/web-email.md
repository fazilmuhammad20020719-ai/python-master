## The automation toolbox

This lesson covers four everyday jobs: **getting data from web pages**, **sending emails**, **messaging with bots**, and **running scripts on a schedule**. They need internet access, so most examples run on your PC. The parsing parts run here.

## Web scraping with BeautifulSoup

When a site has no API, you can read its HTML. First check the site's terms and `robots.txt`, and prefer an official API if one exists.

```powershell
pip install requests beautifulsoup4
```

HTML is a tree of tags. BeautifulSoup lets you find elements by tag, class or CSS selector:

```py-local
import requests
from bs4 import BeautifulSoup

html = requests.get("https://books.toscrape.com/", timeout=10,
                    headers={"User-Agent": "Mozilla/5.0 (learning project)"}).text
soup = BeautifulSoup(html, "html.parser")

for book in soup.select("article.product_pod")[:5]:
    title = book.h3.a["title"]
    price = book.select_one(".price_color").get_text(strip=True)
    print(title, price)
```

| Method | Finds |
|---|---|
| `soup.find("h1")` | first `<h1>` |
| `soup.find_all("a")` | every link |
| `soup.select(".price")` | all elements with class `price` (CSS selector) |
| `soup.select_one("#total")` | the element with id `total` |
| `el.get_text(strip=True)` | the visible text |
| `el["href"]` / `el.get("href")` | an attribute |

You can practise parsing right here with Python's built-in HTML parser, the same idea without BeautifulSoup:

```python
from html.parser import HTMLParser

html = """
<ul>
  <li class="item"><span class="name">Desk lamp</span> <span class="price">₹1,299</span></li>
  <li class="item"><span class="name">Notebook</span> <span class="price">₹149</span></li>
</ul>"""

class Prices(HTMLParser):
    def __init__(self):
        super().__init__()
        self.field, self.rows = None, []
    def handle_starttag(self, tag, attrs):
        cls = dict(attrs).get("class")
        if cls in ("name", "price"):
            self.field = cls
    def handle_data(self, data):
        if self.field == "name":
            self.rows.append({"name": data})
        elif self.field == "price":
            self.rows[-1]["price"] = int(data.replace("₹", "").replace(",", ""))
        self.field = None

p = Prices()
p.feed(html)
print(p.rows)
```

### JavaScript-heavy sites: Playwright

If content only appears after JavaScript runs, use a real browser:

```powershell
pip install playwright
playwright install chromium
```

```py-local
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto("https://example.com")
    print(page.title())
    print(page.locator("h1").inner_text())
    page.screenshot(path="page.png")
    browser.close()
```

> **Tip:** scrape politely: add delays (`time.sleep(1)`), cache pages while developing, and never scrape personal data or anything behind a login you don't own.

## Sending email with smtplib

For Gmail, turn on 2-step verification and create an **App Password** (Google Account → Security → App passwords). Put it in `.env`, never in code.

```py-local
import os, smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()
msg = EmailMessage()
msg["Subject"] = "Daily sales report"
msg["From"] = os.getenv("SMTP_USER")
msg["To"] = "manager@example.com"
msg.set_content("Hi,\n\nToday's report is attached.\n\nBot")

with open("report.xlsx", "rb") as f:
    msg.add_attachment(f.read(), maintype="application",
                       subtype="octet-stream", filename="report.xlsx")

with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
    server.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASSWORD"))
    server.send_message(msg)
print("Sent")
```

Building the message itself runs anywhere:

```python
from email.message import EmailMessage
msg = EmailMessage()
msg["Subject"] = "Report ready"
msg["From"] = "bot@example.com"
msg["To"] = "team@example.com"
msg.set_content("Rows processed: 120\nErrors: 0")
print(msg)
```

> **In automation:** to **read** Gmail (search, labels, attachments), use the Gmail API with OAuth, or a no-code tool like n8n. To send at scale, use a provider like SendGrid, Mailgun or Amazon SES.

## Telegram bots: instant alerts

Telegram bots are the easiest way to get alerts on your phone:

1. In Telegram, message **@BotFather**, send `/newbot`, and copy the token into `.env`.
2. Message your bot once, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` to find your chat ID.

```py-local
import os, requests
from dotenv import load_dotenv

load_dotenv()

def notify(text):
    token = os.getenv("TELEGRAM_TOKEN")
    chat_id = os.getenv("TELEGRAM_CHAT_ID")
    r = requests.post(f"https://api.telegram.org/bot{token}/sendMessage",
                      json={"chat_id": chat_id, "text": text}, timeout=10)
    r.raise_for_status()

notify("✅ Price tracker: lamp dropped to ₹999")
```

Slack and Discord work the same way through **incoming webhooks**: you POST JSON to a URL they give you.

## Scheduling scripts

### Inside Python: the schedule library

```py-local
import schedule, time

def job():
    print("Checking prices…")

schedule.every(30).minutes.do(job)
schedule.every().day.at("09:00").do(job)
schedule.every().monday.at("08:30").do(job)

while True:
    schedule.run_pending()
    time.sleep(30)
```

This only runs while the script (and the computer) is on.

### The operating system scheduler (more reliable)

| System | Tool |
|---|---|
| Windows | **Task Scheduler**: Create Basic Task → Trigger → Action: start `python.exe` with your script path |
| Mac / Linux | **cron**: `crontab -e` |
| Cloud | GitHub Actions on a schedule, a VPS with cron, or a serverless function |

```bash
# crontab: minute hour day month weekday command
0 9 * * 1-5 /home/me/bot/.venv/bin/python /home/me/bot/main.py >> /home/me/bot/cron.log 2>&1
```

That runs at 9:00 every weekday and appends output to a log.

## Putting it together: a price tracker

```py-local
import json, requests, re
from pathlib import Path
from bs4 import BeautifulSoup

URL = "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html"
STATE = Path("last_price.json")

def current_price():
    html = requests.get(URL, timeout=10).text
    text = BeautifulSoup(html, "html.parser").select_one(".price_color").get_text()
    return float(re.sub(r"[^\d.]", "", text))

def main():
    price = current_price()
    last = json.loads(STATE.read_text())["price"] if STATE.exists() else None
    if last is not None and price < last:
        print(f"Price dropped: {last} → {price}")   # call notify() here
    STATE.write_text(json.dumps({"price": price}))

if __name__ == "__main__":
    main()
```

```exercise
id: web-email-1
title: Extract links from HTML
Using `re` (no extra packages), set `links` to a list of every `href` value in `html`, and `external` to only those starting with `http`.
---starter
import re
html = '<a href="/about">About</a> <a href="https://python.org">Python</a> <a class="x" href="https://pypi.org/">PyPI</a> <a href="#top">Top</a>'

---hint
`re.findall(r'href="([^"]+)"', html)` captures what's inside the quotes.
---solution
import re
html = '<a href="/about">About</a> <a href="https://python.org">Python</a> <a class="x" href="https://pypi.org/">PyPI</a> <a href="#top">Top</a>'
links = re.findall(r'href="([^"]+)"', html)
external = [l for l in links if l.startswith("http")]
print(links, external)
---tests
assert links == ["/about", "https://python.org", "https://pypi.org/", "#top"], "links has all 4 hrefs in order"
assert external == ["https://python.org", "https://pypi.org/"], "external keeps only http(s) links"
```

```exercise
id: web-email-2
title: Build an alert message
Write `price_alert(name, old, new)` that returns `None` if the price didn't drop, or a message like `"Desk lamp dropped 23% to ₹999 (was ₹1,299)"`. Round the percentage to a whole number and use thousands separators.
---starter
def price_alert(name, old, new):
    pass

print(price_alert("Desk lamp", 1299, 999))
---hint
`pct = round((old - new) / old * 100)`, then an f-string with `{new:,}` and `{old:,}`.
---solution
def price_alert(name, old, new):
    if new >= old:
        return None
    pct = round((old - new) / old * 100)
    return f"{name} dropped {pct}% to ₹{new:,} (was ₹{old:,})"

print(price_alert("Desk lamp", 1299, 999))
---tests
assert price_alert("Desk lamp", 1299, 999) == "Desk lamp dropped 23% to ₹999 (was ₹1,299)", "builds the alert message"
assert price_alert("Pen", 10, 10) is None and price_alert("Pen", 10, 12) is None, "no alert when the price didn't drop"
```

```quiz
? What should you check before scraping a site?
+ Its terms, robots.txt, and whether an official API exists
- Nothing, all public pages are free to scrape
- Only that the page loads fast
= Scrape responsibly and prefer APIs.
? Where should your Gmail app password be stored?
- In the script
+ In .env, loaded with python-dotenv
- In the email subject
= Secrets never go in code.
? Which tool runs a Windows script every morning even after a restart?
+ Task Scheduler
- A while True loop in VS Code
- pip
= OS schedulers survive restarts; a loop only runs while the script is open.
```
