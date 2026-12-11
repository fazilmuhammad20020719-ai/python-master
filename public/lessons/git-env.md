## Why Git?

**Git** records every version of your code, so you can see what changed, undo mistakes, and work with others. **GitHub** hosts Git projects online, and it's your **portfolio**: employers will look at it.

Install Git from **git-scm.com**, then tell it who you are (once per computer):

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

## The everyday Git workflow

```powershell
cd my_project
git init
git status
git add .
git commit -m "First version of the email bot"
```

| Command | What it does |
|---|---|
| `git init` | start tracking this folder |
| `git status` | what changed since the last commit? |
| `git add file.py` / `git add .` | stage changes for the next commit |
| `git commit -m "message"` | save a snapshot with a message |
| `git log --oneline` | list past commits |
| `git diff` | show unstaged line changes |
| `git restore file.py` | throw away uncommitted changes to a file |

Think of it as: **edit → add → commit**, many times a day. Write messages that say *what and why*: "Add retry to Gmail fetch", not "update".

## Pushing to GitHub

1. Create a free account at github.com and click **New repository** (leave it empty).
2. Connect and upload:

```powershell
git remote add origin https://github.com/YOUR-NAME/email-bot.git
git branch -M main
git push -u origin main
```

After that, just `git push` after each commit. To copy a project onto another computer, use `git clone URL`.

## Branches

A branch lets you try something without breaking the working version:

```powershell
git switch -c add-telegram-alerts
git add .
git commit -m "Send Telegram alert on failure"
git switch main
git merge add-telegram-alerts
```

On GitHub, teams push branches and open a **Pull Request** so others can review before merging.

## .gitignore: what NOT to commit

A `.gitignore` file lists files Git should never track:

```text
# Python
__pycache__/
*.pyc
.venv/

# Secrets and local data
.env
*.log
credentials.json
token.json

# OS / editor
.DS_Store
.vscode/
```

> **Warning:** **never commit passwords or API keys.** Bots scan GitHub constantly and can abuse a leaked key within minutes. If you ever push a key, **revoke it immediately** on the provider's website. Deleting the commit isn't enough.

## Keeping secrets in a .env file

Store keys in a `.env` file (which is in `.gitignore`), and load them as environment variables:

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
TELEGRAM_TOKEN=123456:ABC-xxxx
SMTP_PASSWORD=app-password-here
```

```powershell
pip install python-dotenv
```

```py-local
import os
from dotenv import load_dotenv

load_dotenv()                       # reads .env into environment variables
api_key = os.getenv("ANTHROPIC_API_KEY")
if not api_key:
    raise SystemExit("ANTHROPIC_API_KEY is missing; add it to .env")
print("Key loaded:", api_key[:6] + "…")   # never print the whole key
```

Commit a `.env.example` with the variable **names** but fake values, so others know what to set.

Here's the idea in the browser, using a fake environment variable:

```python
import os
os.environ["DEMO_API_KEY"] = "sk-demo-1234567890"
key = os.getenv("DEMO_API_KEY")
missing = os.getenv("NOT_SET", "default-value")
print(key[:7] + "…", missing)
```

## A professional project layout

```text
email-bot/
├── .env                 ← secrets (ignored)
├── .env.example         ← names only (committed)
├── .gitignore
├── README.md            ← what it does, how to run it
├── requirements.txt
├── src/
│   └── email_bot/
│       ├── __init__.py
│       ├── config.py    ← loads settings from the environment
│       ├── gmail.py
│       ├── classify.py
│       └── main.py
└── tests/
    └── test_classify.py
```

## A good README

Your README is the first thing a recruiter reads. Include:

1. **What it does** in one sentence, plus a screenshot or GIF.
2. **How to run it**: install steps and the `.env` variables needed.
3. **How it works**: a short diagram or list of steps.
4. **Tech used**: Python, APIs, libraries.

> **In automation:** the job is often "build it, document it, hand it over". A clear README and a clean repo are part of the deliverable.

```exercise
id: git-env-1
title: Load settings safely
Write `load_settings()` that returns a dict with `api_key` from env var `APP_API_KEY` (raise `RuntimeError` if missing), `timeout` from `APP_TIMEOUT` as an int (default 10), and `debug` True only if `APP_DEBUG` is `"1"` or `"true"` (any case).
---starter
import os

def load_settings():
    pass

os.environ["APP_API_KEY"] = "abc123"
os.environ["APP_DEBUG"] = "True"
print(load_settings())
---hint
`key = os.getenv("APP_API_KEY")`, `int(os.getenv("APP_TIMEOUT", "10"))`, `os.getenv("APP_DEBUG", "").lower() in ("1", "true")`.
---solution
import os

def load_settings():
    key = os.getenv("APP_API_KEY")
    if not key:
        raise RuntimeError("APP_API_KEY is not set")
    return {
        "api_key": key,
        "timeout": int(os.getenv("APP_TIMEOUT", "10")),
        "debug": os.getenv("APP_DEBUG", "").lower() in ("1", "true"),
    }

os.environ["APP_API_KEY"] = "abc123"
os.environ["APP_DEBUG"] = "True"
print(load_settings())
---tests
import os as _o
_o.environ.update({"APP_API_KEY": "k1", "APP_DEBUG": "TRUE"}); _o.environ.pop("APP_TIMEOUT", None)
assert load_settings() == {"api_key": "k1", "timeout": 10, "debug": True}, "defaults timeout to 10 and reads debug"
_o.environ.update({"APP_TIMEOUT": "30", "APP_DEBUG": "no"})
assert load_settings()["timeout"] == 30 and load_settings()["debug"] is False, "reads APP_TIMEOUT as an int; 'no' is not debug"
_o.environ.pop("APP_API_KEY")
def _missing():
    try:
        load_settings()
    except RuntimeError:
        return True
    return False
assert _missing(), "raises RuntimeError when APP_API_KEY is missing"
```

```quiz
? What's the right order for saving work in Git?
+ edit → git add → git commit → git push
- git commit → git add → edit
- git push → git commit → git add
= Stage changes, commit a snapshot, then push it to GitHub.
? Where should an API key live?
- In the Python file, so it's easy to find
+ In a .env file listed in .gitignore
- In the README
= Keep secrets out of code and out of Git.
? You accidentally pushed a key to GitHub. What first?
+ Revoke/rotate the key on the provider's site
- Delete the repository's README
- Nothing, if the repo is new
= Assume it's compromised; deleting history isn't enough.
```
