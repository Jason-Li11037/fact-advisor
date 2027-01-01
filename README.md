# Fact Advisor: a fact checker for decisions

Fact Advisor is a fact checker that goes one step further: it looks up the facts behind a decision, shows the source and status of each one, and uses them to recommend an option. It grew out of the Veritas AI fact checker, which checks single claims.

It turns a vague question into a decision you can check. You describe what you need, it asks for what is missing, and the comparison opens beside the conversation. It covers one decision: which Medicare plan fits a person in Morris County, New Jersey who has both Medicare and Medicaid.

## Run

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev
```

`npm test` checks the conversation and the calculations. `npm run typecheck` checks types.

## Deploy with Portainer

The page is static: it needs no secrets, no database and no volumes. `compose.yml` is the stack text.

- **One file, no image:** `npm run stack` writes `release/fact-advisor-stack.yml`, which holds the whole page. Upload it as a new stack.
- **From an image file:** build with `docker buildx build --platform linux/amd64 -t fact-advisor:1.0 --load .`, save it with `docker save fact-advisor:1.0 -o fact-advisor-1.0.tar`, import the file under Images in Portainer, then deploy the stack.
- **From GitHub:** every push to `main` publishes `ghcr.io/<owner>/<repository>:latest`. Set the stack variable `FACT_ADVISOR_IMAGE` to that name.

`FACT_ADVISOR_PORT` sets the port on the server (24600 by default).

## How it works

1. **Retrieve.** Read the question into a template, mark each field as stated, ambiguous or missing, and ask for what is missing (`lib/chat.ts`).
2. **Populate.** Find the plans the person may join (rows), then look up each criterion (columns). Every value carries its source and status (`lib/tools.ts`).
3. **Weight.** Hard constraints remove plans. Ratings from 0 to 10 are divided by their sum to give weights.
4. **Optimize.** Score each remaining plan with `sum(w_k * u_k(x_jk))` and recommend the highest (`lib/decision.ts`).

The ratings start at 7, 6, 3, 2 and 2, which are the weights of the worked case in the technical report (35, 30, 15, 10 and 10%).

An unverified value is never read as "no". The plan gets a score range, and a plan is recommended only if its lowest score is above every other plan's highest.

## Screens

- **Sidebar:** saved decisions with their progress. They are stored in the browser (`lib/store.ts`) and never sent anywhere.
- **Conversation:** each question brings its own input: choices, a directory lookup or a medication list. Any earlier message can be edited and sent again.
- **Plan comparison:** the decision matrix, the points behind each score, live ratings and the source of every value. Earlier comparisons stay available.
- **Sources and method:** how a recommendation is made and where each value comes from.

Colors are set once in `index.css` for light and dark. The typeface is Atkinson Hyperlegible, drawn for readers with low vision.

## What is real and what is not

| Part | Status |
|---|---|
| Plan names, plan IDs and service area | Real: CMS plan file, December 2026 |
| Eligibility rules | Real: New Jersey Department of Human Services |
| Constraints, weights, scores, score ranges | Implemented and tested |
| Allowances | Reported 2027 amounts, not yet confirmed |
| Doctor, day care, medication and transportation values | Illustrative |
| Reading the messages | Fixed text rules; a language model is planned |
| Lookups | Local data behind tool-style functions; Model Context Protocol servers and Fact Tracker checks are planned |

## History

The original Veritas AI fact checker is the first commit, [`49369b3`](../../tree/49369b3), and is also what the `main` branch holds. Every later commit builds on it.
