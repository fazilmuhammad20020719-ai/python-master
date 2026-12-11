# Python Master

A free Python course website, from your first line of code to AI automation: 32 lessons in 8 stages, Python you can run in the browser, auto-checked exercises and quizzes.

Built with **React + Vite**. It's a **static site, so no backend server is needed**:

- Python runs in the visitor's browser with [Pyodide](https://pyodide.org) (in a Web Worker: `public/worker.js`).
- Lessons are Markdown files in `public/lessons/`.
- Progress is saved in the browser's localStorage.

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
│   └── lessons/*.md        ← the 32 lessons + cheat sheet
└── src/
    ├── main.jsx            ← starts React
    ├── App.jsx             ← layout and #hash routing
    ├── course.js           ← the course outline (stages, lessons)
    ├── lib.js              ← highlighting, progress store, routing hook
    ├── markdown.js         ← turns lesson files into React segments
    ├── runner.js           ← talks to the Python worker
    ├── styles.css
    └── components/
        ├── Layout.jsx      ← header, search, sidebar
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
