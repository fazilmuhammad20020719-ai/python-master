# Python Master

A free Python course website, from your first line of code to AI automation: 32 lessons in 8 stages, Python you can run in the browser, auto-checked exercises and quizzes.

Built with **React + Vite**:

- Python runs in the visitor's browser with [Pyodide](https://pyodide.org) (in a Web Worker: `public/worker.js`).
- Lessons are Markdown files in `public/lessons/`.
- Progress is saved in the browser. Learners who **sign in with a name and a 4-digit code** (no email) can continue on any device: one small Vercel serverless function (`api/account.js`) saves their progress in a free Upstash Redis database.

## Continue on any device: database setup (one time, free)

Without a database the site still works fully; only the **Sign in** feature reports that accounts aren't set up yet.

1. Open your project on **vercel.com** and go to the **Storage** tab.
2. Click **Create Database**, choose **Upstash for Redis** (in the Marketplace list), and pick the **Free** plan.
3. Connect it to this project (all environments). Vercel adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables for you.
4. Go to **Deployments**, open the menu on the latest deployment and click **Redeploy**, so it picks up the new variables.

Test it: open the site, click **Sign in → Register**, then log in with the same name and code on your phone.

How it works and how it's protected:

- The code is never stored as-is: it's stored as a salted scrypt hash.
- After 5 wrong codes, an account locks for 15 minutes, and each network is limited to 40 sign-in attempts an hour.
- Signing in gives the device a random session token (valid 180 days). Progress saves automatically 1.5 seconds after each change.
- Progress from both devices is combined: a lesson done on either one counts as done.
- Logging out clears progress from that device; it stays in the account.
- A 4-digit code is meant for convenience, not security, which suits study progress. Don't reuse a bank PIN. There's no email, so a forgotten code can't be reset; register a new name instead.

When you run `npm run dev` or `npm run preview` on your own computer, accounts use a temporary in-memory store that resets when the server restarts.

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
├── api/
│   ├── account.js          ← register / log in / save progress (serverless)
│   └── _store.js           ← Upstash Redis (or in-memory on your PC)
├── public/
│   ├── worker.js           ← runs Python (Pyodide) off the main thread
│   ├── favicon.svg
│   └── lessons/*.md        ← the 32 lessons + cheat sheet
└── src/
    ├── main.jsx            ← starts React
    ├── App.jsx             ← layout and #hash routing
    ├── course.js           ← the course outline (stages, lessons)
    ├── lib.js              ← highlighting, progress store, routing hook
    ├── account.js          ← sign in, welcome back, automatic sync
    ├── markdown.js         ← turns lesson files into React segments
    ├── runner.js           ← talks to the Python worker
    ├── styles.css
    └── components/
        ├── Layout.jsx      ← header, search, sidebar
        ├── Account.jsx     ← sign-in window, account menu, welcome message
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
