# FinQuest

FinQuest is a self-contained financial education prototype for university students who are new to investing. It runs in the browser with React, TypeScript, and Vite.

## Install and run

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
```

Open the development URL printed by Vite. In a cloud environment, use its preview or port-forwarding controls for port 3000.

```sh
npm test          # Focused calculation and feedback tests
npm run build     # Type-check and create dist/
npm run preview   # Serve the production build locally
```

## Learning journey

Choose **Continue learning** on the overview or open any of the three topics. Answer an initial question and record how sure you are, read the lesson, check your understanding, allocate virtual money and run the market decline, then explain the outcome. **Demo feedback** suggests a follow-up exercise and explains why it selected it. The progress page shows lesson completion, quiz answers and confidence, objectives needing practice, follow-up exercises, and activity badges.

The portfolio and learning record are saved in localStorage on the current browser and origin. Resetting the portfolio restores €10,000 cash and keeps your learning record. Clearing browser site data removes both.

## Simulation assumptions

- The starting budget is €10,000. Northstar Stock starts at €100 per unit and Atlas Equity ETF at €50. Both are fictional and fractional units are permitted.
- Allocation amounts use integer euro cents. Savings left out of the stock and ETF allocations remain in cash. The simulator rejects negative amounts and allocations above the budget.
- The one-time scenario cuts the stock price by 30% and the ETF by 15%, with cash unchanged. Each holding's ending value is rounded to the nearest cent before summing. The changes never compound or mutate saved holdings.
- An all-cash learner can see a labeled example in the lesson path with €4,000 in each asset and €2,000 cash. In the Portfolio tab the scenario uses the actual saved allocation, including all-cash portfolios.
- The scenario illustrates one possible outcome. It has no price history and excludes fees, taxes, inflation and exchange-rate effects. Diversification can reduce exposure to one company while broad market losses remain possible.

## Demo feedback

The feedback interface lives in `src/model.ts`. The current implementation looks for terms in three concept rubrics:

| Objective | Wording the rule looks for |
| --- | --- |
| Stocks and ETFs | Basket or holdings and the influence of a holding's weight or exposure |
| Diversification | Spread of exposure, broad market risk, and possible losses |
| Risk and Losses | Timing of a cash need and flexibility to wait, withdraw or sell |

Sparse or ambiguous answers prompt a clarifying question. When the rule finds the expected terms, it points learners to an outstanding quiz objective or to practice for the current objective. The rules also redirect requests for stock recommendations to a general risk exercise. This is a limited text heuristic. It can miss paraphrases or misunderstand a statement that includes contradictory reasoning. Rubric matches, confidence ratings and completion badges do not establish financial competence. A different implementation can replace the rule-based provider through the feedback interface.

## Outside the MVP

FinQuest is for education. It uses no account registration, backend database, paid services, AI model, personalized investment advice, live prices, broker integration, real-money trading, payments or advertisements.
