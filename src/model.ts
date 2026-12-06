import { findTopic, topics } from './content.ts'
import type { Objective } from './content.ts'

export const budget = 1_000_000
export const assets = [
  { key: 'stock', name: 'Northstar Stock', symbol: 'NSTR', price: 10000, decline: 30, color: '#c4f566' },
  { key: 'etf', name: 'Atlas Equity ETF', symbol: 'ATLS', price: 5000, decline: 15, color: '#75a9f3' },
] as const

export type Allocation = { stock: number; etf: number }
export const emptyAllocation: Allocation = { stock: 0, etf: 0 }
export const euro = (cents: number, precision = 0) => new Intl.NumberFormat('en-IE', {
  style: 'currency', currency: 'EUR', minimumFractionDigits: precision, maximumFractionDigits: precision,
}).format(cents / 100)
export const money = (cents: number) => euro(cents, cents % 100 ? 2 : 0)

function toCents(value: string) {
  const clean = value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return NaN
  return Math.round(Number(clean) * 100)
}

export function validateAllocation(stock: string, etf: string) {
  const allocation = { stock: toCents(stock), etf: toCents(etf) }
  if (!Object.values(allocation).every(Number.isSafeInteger)) {
    return { error: 'Enter a non-negative euro amount for each asset, using up to two decimal places.' }
  }
  if (allocation.stock + allocation.etf > budget) {
    return { error: 'That exceeds your €10,000 virtual budget. Reduce one or both amounts.' }
  }
  return { allocation }
}

export function simulate(allocation: Allocation) {
  const cash = budget - allocation.stock - allocation.etf
  const rows = assets.map(asset => {
    const before = allocation[asset.key]
    return { ...asset, before, after: Math.round(before * (100 - asset.decline) / 100) }
  })
  const total = rows.reduce((sum, row) => sum + row.after, cash)
  return { cash, rows, total, change: total - budget }
}

export type Confidence = 'Unsure' | 'Somewhat sure' | 'Very sure'
type Answer = { option: number; confidence: Confidence }
export type Progress = {
  allocation: Allocation
  activeTopic: Objective
  lessons: Objective[]
  answers: Partial<Record<string, Answer>>
  exercises: Objective[]
  scenario: boolean
  reflection: string
  reflectionTopic: Objective | null
  reflectionResolved: boolean
}
export const initialProgress: Progress = {
  allocation: emptyAllocation, activeTopic: "assets", lessons: [], answers: {}, exercises: [],
  scenario: false, reflection: '', reflectionTopic: null, reflectionResolved: false,
}

export const answerKey = (topic: Objective, kind: 'check' | 'understanding' | 'exercise') => topic + ':' + kind

export function practiceObjectives(progress: Progress) {
  return topics.filter(topic => {
    const exercise = progress.answers[answerKey(topic.id, 'exercise')]
    if (exercise?.option === topic.exercise.correct) return false
    const understanding = progress.answers[answerKey(topic.id, 'understanding')]
    const check = progress.answers[answerKey(topic.id, 'check')]
    const quizGap = understanding ? understanding.option !== topic.understanding.correct
      : check && check.option !== topic.check.correct
    return quizGap || (progress.reflectionTopic === topic.id && !progress.reflectionResolved)
  }).map(topic => topic.id)
}

export type Feedback = { title: string; message: string; objective: Objective; reason: string; clarify: boolean }
export interface FeedbackEngine {
  assess(explanation: string, progress: Progress, focus: Objective): Feedback
}

export const riskPrompt = 'Pick a hypothetical investment. What could cause it to lose value, when would you need the money, and what would you check before deciding?'
const rubric = {
  assets: [/\b(basket|holdings|companies|businesses)\b/i, /\b(weight|share|spread|exposure|depends)\b/i],
  spread: [/\b(diversif\w*|spread|basket|companies)\b/i, /\b(downturn|recession|market|together|correlated)\b/i, /\b(loss\w*|fall\w*|drop\w*|declin\w*)\b/i],
  horizon: [/\b(horizon|deadline|rent|tuition|months?|years?|cash)\b/i, /\b(wait|withdraw\w*|sell\w*|recover\w*|need\w*|pay)\b/i],
}
const clarifications: Record<Objective, string> = {
  assets: 'How would a drop in one company affect the ETF differently from owning only that company?',
  spread: 'What risk is spread across companies, and what could still cause many holdings to fall together?',
  horizon: 'How would your decision change if you needed the money next month? What would remain uncertain?',
}

export const demoFeedback: FeedbackEngine = {
  assess(explanation, progress, focus) {
    if (/\b(should (i|we|you) (buy|sell|invest)|recommend\w*|what stocks? (should|to)|is .+ a (good buy|buy))\b/i.test(explanation)) {
      return {
        title: 'Explore the risk first', message: 'FinQuest supports learning about investment risk. ' + riskPrompt,
        objective: 'horizon', reason: 'The exercise connects your time horizon and cash needs to the consequences of a loss.', clarify: true,
      }
    }
    const missed = practiceObjectives({ ...progress, reflectionTopic: null })[0]
    const ruleMatched = rubric[focus].every(pattern => pattern.test(explanation))
    const ambiguous = /\b(no (risk|loss\w*)|risk[- ]free|always|never|guarantee\w*|cannot|can’t|can't)\b/i.test(explanation)
    const clarify = !ruleMatched || ambiguous
    const objective = clarify ? focus : missed ?? focus
    const recommended = findTopic(objective)
    return {
      title: clarify ? 'Tell us a little more' : 'Build on your explanation',
      message: clarify ? clarifications[focus] : 'Your wording mentions ideas related to the lesson objective. Use the exercise to check how those ideas apply in a specific case.',
      objective,
      reason: !clarify && missed
        ? 'An earlier quiz answer flagged this objective for more practice. ' + recommended.objective
        : recommended.objective,
      clarify,
    }
  },
}
