# Python Master

A free Python course website, from your first line of code to AI agent engineering: 38 lessons in 9 stages, Python you can run in the browser, auto-checked exercises and quizzes.

Built with **React + Vite**:

- Python runs in the visitor's browser with [Pyodide](https://pyodide.org) (in a Web Worker: `public/worker.js`).
- Lessons are Markdown files in `public/lessons/`.
- Progress is saved in the browser. To continue on another device, a learner uses a **progress code** (see below).

**No backend server and no database are needed**: it's a static site.

## Continue on any device: progress codes

1. Click **My code** (top right), type a name and click **Get my code**. You get a code like `FAZIL-0000-0GW8`.
2. On another phone or computer, click **My code → Enter a code** and type it in.
3. The site says **"Welcome back, Fazil!"** and restores the finished lessons.

How it works: the code itself carries the progress, so nothing is stored on a server. It holds the name, one bit per lesson, and a checksum that catches typos, written in base 32 without the easily confused letters I, L, O and U. The name part never changes; the rest grows as lessons are finished. Entering a code only ever adds progress, so an older code is safe to use. The code is built in `src/account.js`.

## Run it on your computer

Requires Node.js 18 or newer.

```powershell
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

To test the production build:

```powershell
npm run build
npm run preview
```

## Deploy to Vercel (free)

### Option A: from GitHub (recommended, auto-deploys on every push)

1. Create an empty repository on github.com (for example `python-master`).
2. In this folder:

   ```powershell
   git init
   git add .
   git commit -m "Python Master course site"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/python-master.git
   git push -u origin main
   ```

3. Go to **vercel.com → Add New → Project**, import the repository, and click **Deploy**. Vercel detects Vite automatically (settings are also in `vercel.json`: build `npm run build`, output `dist`).
4. You get a URL like `python-master.vercel.app`. Every `git push` redeploys.

### Option B: from the terminal

```powershell
npm install -g vercel
vercel          # first time: log in and answer the setup questions
vercel --prod   # publish to your production URL
```

## Project structure

```text
python-master-react/
├── index.html              ← tiny entry page (Vite needs it)
├── vercel.json             ← Vercel build settings
├── public/
│   ├── worker.js           ← runs Python (Pyodide) off the main thread
│   ├── favicon.svg
│   └── lessons/*.md        ← the 38 lessons, error types page and cheat sheet
└── src/
    ├── main.jsx            ← starts React
    ├── App.jsx             ← layout and #hash routing
    ├── course.js           ← the course outline (stages, lessons)
    ├── lib.js              ← highlighting, progress store, routing hook
    ├── account.js          ← progress codes and welcome back
    ├── markdown.js         ← turns lesson files into React segments
    ├── runner.js           ← talks to the Python worker
    ├── styles.css
    └── components/
        ├── Layout.jsx      ← header, search, sidebar
        ├── Account.jsx     ← progress code window and welcome message
        ├── Home.jsx        ← hero + snake learning path + stage cards
        ├── Lesson.jsx      ← one lesson page
        ├── Editor.jsx      ← code editor with highlighting
        ├── CodeBlocks.jsx  ← runnable and static code boxes
        ├── Exercise.jsx    ← auto-checked exercises
        └── Quiz.jsx
```

## Writing lessons

Lessons are Markdown with a few extra code-fence types:

| Fence | Becomes |
|---|---|
| ` ```python ` | an editable, runnable code box (`#! input: a\|b` pre-fills input; `#! name: x` / `#! uses: x` shares code between boxes) |
| ` ```py-local ` | display-only Python marked "run this on your computer" |
| ` ```powershell `, ` ```text `, ` ```json ` … | display-only code |
| ` ```exercise ` | an exercise: `id:`, `title:`, instructions, then `---starter`, `---hint`, `---solution`, `---tests` (Python `assert` lines; `OUTPUT` holds printed text), optional `---stdin` |
| ` ```quiz ` | `? question`, `+ right answer`, `- wrong answer`, `= explanation` |

To add a lesson: create `public/lessons/<id>.md` and add `[id, title, topics, minutes]` to `src/course.js`.
