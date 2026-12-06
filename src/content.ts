export type Objective = 'assets' | 'spread' | 'horizon'

type Question = {
  objective: Objective
  prompt: string
  options: { text: string; explanation: string }[]
  correct: number
}

type Topic = {
  id: Objective
  title: string
  summary: string
  objective: string
  lesson: string
  example: string
  check: Question
  understanding: Question
  exercise: Question
}

const unknown = (explanation: string) => ({ text: 'I don’t know', explanation })

export const topics: Topic[] = [
  {
    id: 'assets',
    title: 'Stocks and ETFs',
    summary: 'Get to know the building blocks of investing.',
    objective: 'Distinguish owning one company from owning a basket of companies.',
    lesson: 'A stock represents a share of ownership in one company. An exchange-traded fund (ETF) holds a collection of investments and trades on an exchange. A broad equity ETF spreads exposure across many companies, while a narrow ETF can still concentrate on a single industry.',
    example: 'If fictional Northstar falls after losing a contract, its shareholders feel the full drop. In a broad ETF, Northstar would be only one holding. The ETF can still lose value if many of its holdings fall together.',
    check: {
      objective: 'assets', prompt: 'What do you own when you buy an individual stock?',
      correct: 0, options: [
        { text: 'A share of one company', explanation: 'A stock is a share of ownership in one company.' },
        { text: 'A basket of different companies', explanation: 'A broad equity ETF holds a basket. An individual stock represents one company.' },
        { text: 'A deposit with a guaranteed return', explanation: 'A stock price can rise or fall. Its return is uncertain.' },
        unknown('Think of a stock as a small ownership share in one business.'),
      ],
    },
    understanding: {
      objective: 'assets', prompt: 'A fund holds shares in 100 companies. One company loses a major contract. What can you conclude?',
      correct: 1, options: [
        { text: 'The fund falls by the same percentage as that company.', explanation: 'The fund’s return depends on all its holdings and their weights.' },
        { text: 'The impact depends on the company’s weight and what the other holdings do.', explanation: 'A smaller weight generally means less direct impact from that one company.' },
        { text: 'The fund cannot lose value.', explanation: 'The fund can lose value if enough of its holdings fall.' },
        unknown('Start by asking how much of the fund is invested in the affected company.'),
      ],
    },
    exercise: {
      objective: 'assets', prompt: 'A company with a 10% weight in a fund falls 20%. Everything else stays flat. How much does the fund fall?',
      correct: 2, options: [
        { text: '20%', explanation: 'The 20% drop applies to just one-tenth of the fund.' },
        { text: '0%', explanation: 'A falling holding still contributes to the fund’s return.' },
        { text: '2%', explanation: 'Multiply the 10% weight by the 20% decline to get a 2% fund decline.' },
        unknown('Try multiplying the holding’s weight by its percentage change.'),
      ],
    },
  },
  {
    id: 'spread',
    title: 'Diversification',
    summary: 'See what changes when you spread your risk.',
    objective: 'Explain how diversification reduces company-specific risk while broad market risk remains.',
    lesson: 'Diversification means spreading investments across assets that do not all depend on the same thing. A broad equity ETF can reduce the impact of one company’s bad news, but its holdings may still fall together when the entire market declines.',
    example: 'Owning ten airlines still leaves you exposed to higher fuel costs. Owning companies across industries can dilute that exposure, though a recession may hurt many of them at the same time.',
    check: {
      objective: 'spread', prompt: 'Which portfolio spreads company-specific risk most broadly?',
      correct: 1, options: [
        { text: 'One company I know well', explanation: 'Familiarity does not reduce exposure to one company.' },
        { text: 'An ETF holding companies across industries', explanation: 'One company’s performance has less influence when exposure is spread widely.' },
        { text: 'Several shares of the same company', explanation: 'Buying more shares of the same company increases exposure to that company.' },
        unknown('Look for exposure spread across companies and industries.'),
      ],
    },
    understanding: {
      objective: 'spread', prompt: 'Why could a diversified equity ETF fall during a recession?',
      correct: 2, options: [
        { text: 'It can only fall if every company goes bankrupt.', explanation: 'Lower prices across some holdings can reduce the ETF’s value.' },
        { text: 'Diversification only works while prices rise.', explanation: 'Spreading exposure can dilute an individual loss even while the fund declines.' },
        { text: 'A broad downturn can affect many companies at once.', explanation: 'Diversification reduces company-specific exposure. Shared market risk remains.' },
        unknown('Think about a recession affecting several industries at once.'),
      ],
    },
    exercise: {
      objective: 'spread', prompt: 'In this scenario the broad ETF falls 15% and the stock falls 30%. What would swapping half an all-stock allocation into the ETF do?',
      correct: 0, options: [
        { text: 'Reduce the decline to 22.5%.', explanation: 'The two equally weighted losses average 22.5%. Both assets still decline.' },
        { text: 'Prevent any loss.', explanation: 'Both the stock and ETF lose value in this scenario.' },
        { text: 'Guarantee smaller losses in every downturn.', explanation: 'Other downturns could affect these assets differently.' },
        unknown('Take the average of the two losses because the allocations are equal.'),
      ],
    },
  },
  {
    id: 'horizon',
    title: 'Risk and Losses',
    summary: 'Understand what a downturn means for your goals.',
    objective: 'Explain how the timing of a cash need affects the consequences of an investment loss.',
    lesson: 'Investment risk includes the possibility of losing money when you need it. A longer horizon can give you more time to wait through a downturn, but recovery is uncertain. Cash is held flat in our simulation. In real life, inflation can reduce its purchasing power.',
    example: 'Money for next semester’s rent has a near-term deadline. After a drop, you might have to sell at a loss to pay rent. A flexible goal years away gives you more time to decide, with no guarantee of recovery.',
    check: {
      objective: 'horizon', prompt: 'Which goal is most vulnerable to having to sell investments during a downturn?',
      correct: 1, options: [
        { text: 'A flexible goal ten years away', explanation: 'A flexible, distant deadline gives you more time to decide.' },
        { text: 'Rent due next month', explanation: 'An imminent payment can force a sale while prices are down.' },
        { text: 'Both face the same need to sell immediately', explanation: 'Prices can fall for both investors, but their deadlines differ.' },
        unknown('Compare how soon each investor actually needs the money.'),
      ],
    },
    understanding: {
      objective: 'horizon', prompt: 'Your investment drops 20%. Your goal is five years away. What does the longer horizon change?',
      correct: 0, options: [
        { text: 'There may be time to wait, and recovery is uncertain.', explanation: 'A longer horizon gives flexibility, though losses can persist.' },
        { text: 'It guarantees that you recover the 20%.', explanation: 'Time offers flexibility. No recovery is guaranteed.' },
        { text: 'It erases the loss today.', explanation: 'The current value has fallen regardless of when you need the money.' },
        unknown('Separate today’s portfolio value from the flexibility of a later deadline.'),
      ],
    },
    exercise: {
      objective: 'horizon', prompt: 'What should you check first if you need part of your portfolio for tuition next month?',
      correct: 1, options: [
        { text: 'Whether the stock will definitely rebound', explanation: 'A rebound by the deadline is uncertain.' },
        { text: 'How much cash you need, by when, and what cash is already available', explanation: 'Those facts tell you whether the decline threatens a near-term obligation.' },
        { text: 'Which investment rose the most before the drop', explanation: 'Past gains do not tell you how to cover tuition on time.' },
        unknown('Identify the amount due and when it must be paid.'),
      ],
    },
  },
]

export const findTopic = (id: Objective) => topics.find(topic => topic.id === id)!
export type { Question }
