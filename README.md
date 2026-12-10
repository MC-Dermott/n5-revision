# National 5 Applications of Maths revision site

A static website: no server, no logins. Pupils' progress is saved in their own browser.
Open `site/index.html`, or upload the contents of `site/` to any static web host.

## Rebuild the questions after the app changes

    ~/Documents/Projects/Maths/N5apps/venv/bin/python export_bank.py
    node tests/test_site.js

`export_bank.py` only reads N5apps. Lessons (from each topic's notes, split by `lessons.py`), questions, hints, worked solutions, common mistakes,
diagrams and past paper links all come from there. Gap Buster areas are in `site/gaps.js`.
Lessons follow the class worksheets: `worksheet_lessons.py` reads their sections, worked examples and
common-error notes from the OneDrive library, and maps each section to app skills. Update that map
when a worksheet's sections change (the export stops if they no longer match).
Hand-written lesson extras (big idea, diagrams, simulations) are in `site/extras.js`.

## Multiplication and division scaffolds

Non-calculator questions involving × or ÷ get buttons for the lattice and bus stop tools (pupils type in their own numbers).
The tools and the choice of questions come from N5apps `core/ui/working_tools.py`; the timed test has none.

Where the app's Non-calculator switch changes the numbers (ratio, percentages, gradient ...), the exporter adds a
second skill marked "(non-calculator)". These are for practice; the timed test does not draw on them.

## Ratio and proportion simulations

`site/ratio_sims.js` holds simple picture simulations (recipes; people and a clock for inverse proportion). They sit in the
Ratio, Direct Proportion and Indirect Proportion lessons, and all together on `site/sims.html` for projecting.

Finance pictures are in `site/finance_sims.js` (currency, percentage change, interest, hire purchase, pay), shown in the
matching lessons and on `site/sims.html?set=finance`. Tax bands use the app's own widget.

Statistics: `site/stats_sims.js` (pictures, lesson placement) and `site/stats_labs.js` (pupils order data, draw boxplot
lines, plot scatter and line graphs, build comparison sentences). Also on `site/sims.html?set=stats`, and as a
"Plot it yourself" button on the matching practice questions. Comparison questions use sentence blanks from the app.

Geometry and measure: `site/geometry_sims.js` (pictures, lesson placement) and `site/geometry_labs.js` (step-by-step
tools: tap the hypotenuse or the perimeter edges, split a shape, draw a gradient, pack boxes, reject bolts, time zones).
Also on `site/sims.html?set=geometry`.

Numeracy: `site/numeracy_sims.js` (pictures, lesson placement) and `site/numeracy_labs.js` (order of operations, fractions,
percentages, rounding, time, speed-distance-time, drawing a pie chart). Also on `site/sims.html?set=numeracy`.

## Never-miss topics (Practice and Test pages)
`site/never_miss.js` lists the exam topics that came up in every sat exam since 2018, with the marks each is worth a year, and which site
skills cover each. It is made by `python3 build_never_miss.py` from `N5 Apps/References/question-type-frequency.json` (rebuild that report
first when a new year's paper is added, and edit `MAP` in the script if topics change). It feeds the "Never miss" section on Practice
and the "Never-miss test" on Test (topics drawn in proportion to their marks). Task diagrams are in the list of every-year topics but have no site lessons yet.

## Reading level
Every explanation must suit pupils with a low reading age: short sentences, everyday words, numbered steps, a number example,
no abstract wording, no exam-report references. Lesson notes: `site/plain_lessons_*.js` (they replace the worksheet notes).
App feedback, hints, worked examples and worked solutions are reworded by `site/plain_feedback.js` (words only; the test fails if a number is lost). Question wording is left as in the exam.

## Live class questions (stage 1: runs on your own computer)
Set a question, pupils answer on their phones with a code and a PIN, you watch the answers arrive and download them to track weak skills.
Nothing is stored on a website: answers pass through a small relay that keeps them in memory only, and the teacher's page holds them
until you close it (download first).

Start it: `node relay/server.js` (or the `n5-live` launcher), then open http://localhost:8530/live/classes.html.
Phones on the same Wi-Fi: `LAN=1 node relay/server.js`, then open the teacher page at `http://<this Mac's address>:8530/live/teach.html`
so the QR code carries that address.

| Page (`site/live/`) | What it does |
|---|---|
| `classes.html` | Makes a 5-character PIN per pupil from a list of names; downloads the PIN list (class, name, pin) and prints slips. Names never leave the browser. |
| `teach.html` | Start a session (code + QR), pick unit / topic / question type, same question for all or different numbers for each pupil, see answers, wrong-answer notes and a 2-devices warning, download results. |
| `join.html` | Pupil page: code + PIN, then the question. Never sent the answers. |
| `track.html` | Drop in downloaded results files (and the PIN list). Class by topic with one column per lesson, week or month, trend arrows, and each topic opening into its question types and common mistakes. Pupils: topics and question types they often struggle with (under half right in at least 2 separate lessons), full detail per pupil, pupil-by-topic grid, and a suggested 5-question quiz for the class (worst types first, at most 2 per topic) that can be sent to the question page. All on your computer. The sums are in `analyse.js`. |

- `relay/server.js` is the whole back end (join, set question, send answer, collect, end; also serves the site for local use). Collecting removes answers
  from the relay; sessions end on End or after 24 hours. To go live later the same API will be run as a Cloudflare script (in memory only), with the site hosted.
- PINs: 4 random characters + 1 check character from an alphabet without look-alikes, always at least one digit; a mistyped PIN is refused. A PIN does not prove who is typing it.
- The results file has one row per pupil per part: date, class, session, round, topic, skill, question, part, pin, name (blank unless you choose to include names), answer, correct, mistake, seconds, attempts.
- Marking uses `check.js` on the teacher's page, so wrong answers are matched to the same common-error notes as the practice pages.
- Not in stage 1: scaffolds and working tools on pupils' screens, showing pupils their result, putting it online.
- Quizzes: on the question page, "Add to a quiz" collects up to 10 question types (or "Put all of these in a quiz" from the suggestion), then "Set the quiz".
  Pupils work through the questions one at a time (Back / Next), see a summary of what is answered, and send once; they can change answers and send again.
  The teacher sees a pupils-by-questions grid with each pupil's score, the percentage right per question and the most common mistakes. In the results file each
  question of a quiz is its own round (numbered in order), so the tracking page treats a quiz like any other questions. The relay carries a quiz as one round with `items`.
- Suggested quiz: the tracking page saves the five question types in this browser; the question page then shows them with a Set button for each (it picks a fresh question of that type). It holds no pupil data.
- Tests: `node tests/test_live.js` (PINs, files, relay, every question's payload has no answers, and the tracking sums against a class worked out by hand).

## Publishing (GitHub Pages)

Live at https://mc-dermott.github.io/n5-revision/ (repo `MC-Dermott/n5-revision`, public, served from the `gh-pages` branch).
To update after a change: `git add -A && git commit -m "..." && git push`, then `./deploy.sh`.
`deploy.sh` publishes `site/` without `live/` (the live-class pages need the local relay, so they are not public).
The GitHub login has no `workflow` scope, which is why this uses a branch rather than a GitHub Actions workflow.

## Live class questions online (stage 2: Cloudflare Worker) — deployed 2026-12-09 at https://n5-live.n5maths-live.workers.dev

Redeploy after any change to `site/live` or `worker/`: `./build_worker.sh && npx wrangler deploy`. Secrets PASSCODE and KEY_SECRET are already set on the Worker. The revision site itself stays on GitHub Pages; only the live tools go on Cloudflare.

- `worker/index.js` is the same relay as `relay/server.js`, as a Cloudflare Worker. Each class code is one Durable Object that holds the session **in memory only** (never written to storage). `wrangler.toml` sets it up (free plan: SQLite-backed Durable Objects, used as memory only).
- `build_worker.sh` copies just the live pages, the question bank, the answer checker, pictures and QR code into `dist/` (about 9 MB).
- **Teacher key**: not stored. It is `HMAC(KEY_SECRET, code)`, so the Worker can check it without remembering anything.
- **Restore**: if Cloudflare drops a quiet session from memory, the teacher's page notices on its next check and sends the current question back (rebuilt from the question ids), keeping the same class code and round. Pupil pages wait 20 seconds before saying "All done", so they carry on. Answers sent in the last couple of seconds before the drop are lost; pupils can send again.
- **Passcode**: starting a session needs the passcode (a Worker secret). The teacher page asks for it the first time. Pupils joining need no passcode. Failed passcode tries and code-guessing are throttled.
- Local tests: `npm run dev:worker` (needs a `.dev.vars` file with `PASSCODE=` and `KEY_SECRET=`, any text, 16+ characters) then `npm run test:worker`. Checked 2026-12-09: passcode, wrong keys, join, question, answers, collect-and-remove, quiz, restore, end, folder safety, plus a browser run (passcode prompt, question set, session dropped and restored).

### To put it online (you do these; I haven't touched any account)
1. Make a free Cloudflare account. Ask school IT that `*.workers.dev` isn't blocked for pupils.
2. In this folder: `npm install`, then `npx wrangler login`.
3. `npx wrangler secret put PASSCODE` (choose a long one), and `npx wrangler secret put KEY_SECRET` (any long random text; keep a copy, changing it breaks running sessions).
4. `./build_worker.sh && npx wrangler deploy`. It prints the address, like `https://n5-live.<your-name>.workers.dev`. Pupils open that address (it goes to the join page); you use `…/live/teach.html`.
5. Try it with a colleague's phones on the school wifi before a class.
- Free plan: about 100,000 Worker requests and 100,000 Durable Object requests a day (check the current limits). Each pupil device checks every 2.5 s, so one lesson of 30 pupils is very roughly 20,000 to 40,000 of each. If you hit the limit, slow the polling in `join.js` or change plan.
- The "Class tools" links at the top of the live pages point at the site's home (`../index.html`); on the Worker that goes to the join page.
