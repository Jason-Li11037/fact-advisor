# Fact Advisor

Fact Advisor turns a personal question into a transparent decision. You talk to it in a chat, one question and one answer at a time. It covers one decision: which health insurance plan fits an older adult in New York.

## Run

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev
```

`npm test` checks the calculations. `npm run typecheck` checks types.

## How it works

1. **Understand** the question and ask for missing facts (`lib/extract.ts`).
2. **Plan** which information is needed. Criteria the user did not mention are skipped.
3. **Compare** the plans on verified facts. Unverified is never treated as "no".
4. **Rank** plans with `U = sum(w * s)`, after removing plans that fail a requirement (`lib/decision.ts`).
5. **Test** how the advice changes when the priorities change.

`lib/chat.ts` decides what to say next. It follows fixed rules, so the same conversation always gives the same answers.

Costs are scored against a $0–$2,000 range and out-of-pocket maximums against $0–$5,000. Doctor and daycare are 0 or 1.

## What is real and what is not

| Part | Status |
|---|---|
| Cost calculation, filtering, ranking, sensitivity analysis | Implemented and tested |
| Program screening | Simplified rules, 2026 federal poverty guidelines |
| Reading the question | Simple text rules; a language model is planned |
| Plans, prices, doctor network, daycare coverage | Illustrative data; live retrieval is planned |

The original fact checker is the first commit on `main`.
