# Msimbo Lab

A Python coding lab for Kenyan Senior School Computer Science (Grade 10, with Grade 11 to follow), mapped to the KICD curriculum design. Learners write and run real Python in the browser, get marked the moment they submit, and see their CBC level for each sub-strand. Teachers see the whole class at a glance and export CBC reports.

*Msimbo* is Kiswahili for "code".

## What's in this release

| Area | What works |
| --- | --- |
| Curriculum | Grade 10 Strand 3.0 Software Development: 6 sub-strands, 8 lessons with runnable examples, 48 auto-graded exercises, at least 8 per sub-strand (174 checks, including hidden ones). Strands 1.0 and 2.0 listed with learning outcomes; quizzes come next. |
| Coding | CodeMirror 6 editor, Python 3 (Pyodide) in a Web Worker, `input()` from a Program input box, 5-second limit for endless loops, error line highlighted, plain-English explanations of common errors. |
| Marking | Visible checks run in the browser instantly. With accounts connected, the `/api/grade` Netlify Function (Node.js + Pyodide) re-runs every check, hidden ones included, and records the official score. |
| CBC levels | EE / ME / AE / BE per sub-strand from best scores, challenge exercises and hint use. Same rules in the browser (`src/lib/cbc.ts`) and the database (`recompute_competency`). Teachers can override with a reason. |
| Teachers | Class heat map (learners by sub-strand), needs-attention list, learner drawer with submitted code and line comments, CBC report as CSV or print/PDF. |
| Live lesson | `/teach/live`: every learner's current exercise, runs, submits and hints, updated the moment they run or submit (Supabase Realtime, Row Level Security applies). Flags learners stuck after 3 failed submits in 30 minutes, lists the checks the class keeps failing ("Teach this now"), and shows the code a learner last ran. |
| CATs | `/teach/cats`: timed class tests from chosen exercises. Hints and lessons are off, each learner's clock starts when they press Start and is kept by the database, answers after time-up are refused by the server, time-up submits changed answers automatically, and leaving the page is counted. Results fill in live and download as CSV. |
| Offline | Installable PWA. Python is cached after first use; submissions made offline are queued and sent on reconnect. |
| Step through | Learners watch their program run one line at a time: the line about to run, every variable's value (changes highlighted), function return values and the output so far. |
| Theory strands | Strands 1.0 and 2.0: key notes and a 5-question auto-marked quiz for each of the 11 sub-strands, with CBC levels from the best score. |
| Live demo | The welcome page has a real exercise visitors can edit and get marked before signing in. |
| Practice mode | With no Supabase keys, the app runs fully on its own: no accounts, progress on the device, sample class for teachers. |

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. With no `.env`, the app starts in practice mode.

## Deploy

The app is a static site (`npm run build` → `dist/`), so any static host works. Config for both is in the repo:

- **Netlify** uses `netlify.toml` (build `npm run build`, publish `dist`) and `public/_redirects` / `public/_headers`.
- **Vercel** uses `vercel.json` (Vite framework, SPA rewrites, caching and security headers).

Deploying from the terminal:

```bash
npx netlify-cli deploy --build --prod     # first time: it asks you to log in and pick the site
npx vercel --prod                          # first time: it asks you to log in and link the project
```

To deploy on every push instead, connect the GitHub repo in the Netlify or Vercel dashboard. For accounts and official marking, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as environment variables in the host's settings and redeploy.

`npm run build:preview` makes a single-folder build with hash routes that loads Python from jsDelivr, for hosts that serve the app from a sub-path.

## Connect Supabase (accounts, official marking, real classes)

1. Create a Supabase project, then copy `.env.example` to `.env` and fill in the URL and publishable key.
2. In Authentication > Providers > Email, turn **off** "Confirm email". Learners sign in with class code + admission number + PIN, which uses an internal address that can't receive mail.
3. Apply the schema and content with the Supabase CLI:

   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

   Then load the curriculum: open `supabase/seed.sql`, paste it into the Supabase SQL editor and run it. With `psql`, `psql "<connection string>" -f supabase/seed.sql` does the same.

4. Set up official marking. It runs as a Netlify Function (`netlify/functions/grade.mts`), because Supabase Edge Functions can't start Pyodide. The function proves itself to the database with a secret, so it needs no service-role key:

   - Make a random secret, e.g. `openssl rand -hex 32`.
   - In the Supabase SQL editor: `insert into private.grader_keys (key_hash, note) values (encode(sha256(convert_to('<secret>', 'UTF8')), 'hex'), 'Netlify');`
   - In Netlify, add the environment variables `GRADER_SECRET=<secret>`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then redeploy.

5. First teacher: create an account on the Teacher tab, choose **Set up my school**, then **New class**. Write the class code on the board; learners use it once to create their account.

> Official marking needs the Netlify deploy. On Vercel or another host, the app still works, but submissions stay practice scores until a marking endpoint is set with `VITE_GRADER_URL`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (copies Pyodide into `public/pyodide` first) |
| `npm run build` | Type-check and build the PWA into `dist/` |
| `npm test` | Unit tests (CBC rules, content rules) |
| `npm run check:content` | Run every reference solution against its visible and hidden checks; fails if any starter code already passes |
| `npm run build:seed` | Regenerate `supabase/seed.sql` from the content files |

## Adding or editing exercises

1. Edit `src/content/grade10.ts`: lesson text, the exercise prompt, starter code, hints and **visible** checks.
2. Add the reference solution and **hidden** checks to `content-private/grade10.private.ts`. This file is never bundled into the app.
3. Run `npm run check:content`, then `npm run build:seed`, and commit both.

Check kinds: `io` (stdin in, exact stdout out; prompts from `input()` are ignored), `function` (call an expression, compare with `==`), `assert` (run statements; `__source__` holds the learner's code).

## Project layout

```text
src/
  content/        Curriculum: grades, strands, sub-strands, lessons, exercises (public side)
  grading/        The Python harness used by browser, server and CI
  runner/         Pyodide Web Worker and client (time limit, restart)
  lib/            Session, progress store and offline queue, CBC rules, error explanations
  components/     App shell, code editor, markdown with runnable examples, UI parts
  routes/         Pages: welcome, learner home, curriculum, sub-strand, workspace, progress, teacher
content-private/  Reference solutions and hidden checks
netlify/
  functions/      grade.mts: official marking (Node.js + Pyodide)
supabase/
  migrations/     Schema, Row Level Security, RPCs, grader gateway
  seed.sql        Generated curriculum seed
scripts/          Content check, seed builder, Pyodide copy, harness sync
docs/             Project spec
```

## Security model

- Every table has Row Level Security. Learners read only their own work; teachers read only learners in their classes; schools never see each other.
- Hidden checks and reference solutions can't be read by learners. Only the marking function can read hidden checks, through `grader_tests`, which requires its secret.
- Scores are written only by the marking function (`grader_record` requires the secret; `record_graded_submission` can't be called from the browser at all).
- New sign-ups are always learners. Staff roles come from creating a school or joining one with its staff code.
