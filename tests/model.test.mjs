import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answerKey, budget, demoFeedback, initialProgress, practiceObjectives, simulate, validateAllocation } from '../src/model.ts'

test('calculates the scenario by holding without changing starting balances', () => {
  const allocation = { stock: 400_000, etf: 400_000 }
  const outcome = simulate(allocation)
  assert.deepEqual(outcome.rows.map(row => row.after), [280_000, 340_000])
  assert.equal(outcome.cash, 200_000)
  assert.equal(outcome.total, 820_000)
  assert.equal(outcome.change, -180_000)
  assert.deepEqual(allocation, { stock: 400_000, etf: 400_000 })
})

test('keeps an all-cash allocation unchanged and rounds each asset to a cent', () => {
  const cash = simulate({ stock: 0, etf: 0 })
  assert.equal(cash.total, budget)
  assert.equal(cash.change, 0)
  assert.deepEqual(simulate({ stock: 105, etf: 110 }).rows.map(row => row.after), [74, 94])
})

test('rejects overspending, negative holdings and malformed amounts', () => {
  assert.equal(validateAllocation('9900', '100.01').allocation, undefined)
  for (const invalid of ['-1', 'Infinity', '1e3', '100.001', '']) {
    assert.equal(validateAllocation(invalid, '0').allocation, undefined)
  }
  assert.deepEqual(validateAllocation('9999.99', '0.01').allocation, { stock: 999_999, etf: 1 })
})

test('prioritizes an earlier quiz gap when the explanation matches the selected rubric', () => {
  const progress = { ...initialProgress, answers: {
    [answerKey('assets', 'understanding')]: { option: 2, confidence: 'Very sure' },
  } }
  const result = demoFeedback.assess('Holding many companies spreads risk. They can still fall together in a market downturn.', progress, 'spread')
  assert.equal(result.objective, 'assets')
  assert.equal(result.clarify, false)
  assert.match(result.reason, /earlier quiz/)
  assert.deepEqual(practiceObjectives(progress), ['assets'])
})

test('requests clarification for unclear or ambiguous explanations', () => {
  for (const explanation of ['I am unsure.', 'Diversification means no losses when the market falls.']) {
    const result = demoFeedback.assess(explanation, initialProgress, 'spread')
    assert.equal(result.clarify, true)
    assert.equal(result.objective, 'spread')
    assert.match(result.message, /\?/)
  }
})

test('redirects a request for a stock recommendation to risk practice', () => {
  const result = demoFeedback.assess('Should I buy Apple stock?', initialProgress, 'assets')
  assert.equal(result.objective, 'horizon')
  assert.match(result.message, /hypothetical investment/)
})

test('keeps a practice objective flagged until a correct follow-up or understanding answer', () => {
  const key = answerKey('spread', 'exercise')
  const progress = {
    ...initialProgress, exercises: ['spread'], answers: {
      [answerKey('spread', 'check')]: { option: 3, confidence: 'Unsure' },
      [key]: { option: 1, confidence: 'Very sure' },
    },
  }
  assert.deepEqual(practiceObjectives(progress), ['spread'])
  assert.deepEqual(practiceObjectives({ ...progress, answers: {
    ...progress.answers, [key]: { option: 0, confidence: 'Somewhat sure' },
  } }), [])
})
