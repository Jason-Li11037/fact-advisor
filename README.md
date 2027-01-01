# Fact Advisor

Fact Advisor turns a vague question into a decision you can check. You talk to it in a chat, one question and one answer at a time. It covers one decision: which Medicare plan fits a person in Morris County, New Jersey who has both Medicare and Medicaid.

## Run

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev
```

`npm test` checks the conversation and the calculations. `npm run typecheck` checks types.

## Deploy with Portainer

The page is static: it needs no secrets, no database and no volumes. `compose.yml` is the stack text.

- **From a file:** build with `docker buildx build --platform linux/amd64 -t fact-advisor:1.0 --load .`, save it with `docker save fact-advisor:1.0 -o fact-advisor-1.0.tar`, import the file under Images in Portainer, then deploy the stack.
- **From GitHub:** every push to `main` publishes `ghcr.io/<owner>/<repository>:latest`. Set the stack variable `FACT_ADVISOR_IMAGE` to that name.

`FACT_ADVISOR_PORT` sets the port on the server (24600 by default).

## How it works

1. **Retrieve.** Read the question into a template, mark each field as stated, ambiguous or missing, and ask for what is missing (`lib/chat.ts`).
2. **Populate.** Find the plans the person may join (rows), then look up each criterion (columns). Every value carries its source and status (`lib/tools.ts`).
3. **Weight.** Hard constraints remove plans. Ratings from 0 to 10 are divided by their sum to give weights.
4. **Optimize.** Score each remaining plan with `sum(w_k * u_k(x_jk))` and recommend the highest (`lib/decision.ts`).

An unverified value is never read as "no". The plan gets a score range, and a plan is recommended only if its lowest score is above every other plan's highest.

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

The original fact checker is the first commit on `main`.
