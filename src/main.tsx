import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, BadgeCheck, BookOpen,
  ChartNoAxesCombined, Check, ChevronRight, CircleHelp, Compass, FlaskConical, GraduationCap,
  House, Layers3, PieChart, Shield, Wallet, Waypoints,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import { findTopic, topics } from './content.ts'
import type { Objective, Question } from './content.ts'
import {
  answerKey, assets, budget, demoFeedback, emptyAllocation, initialProgress,
  money, practiceObjectives, simulate, validateAllocation,
} from './model.ts'
import type { Allocation, Confidence, Feedback, Progress } from './model.ts'
import './styles.css'

type Page = 'Overview' | 'Learn' | 'Portfolio' | 'Progress'
type Step = 'check' | 'lesson' | 'understanding' | 'scenario' | 'reflection' | 'exercise'
const steps: Step[] = ['check', 'lesson', 'understanding', 'scenario', 'reflection', 'exercise']
const stepTitles = ['Knowledge check', 'Lesson', 'Understanding check', 'Market decline', 'Reflection', 'Follow-up exercise']
const navigation = [
  { title: 'Overview', icon: House }, { title: 'Learn', icon: BookOpen },
  { title: 'Portfolio', icon: Wallet }, { title: 'Progress', icon: Activity },
] as const
const icons = { assets: ChartNoAxesCombined, spread: Layers3, horizon: Shield }
const storageKey = 'finquest-progress-v1'

function loadProgress(): Progress {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved ? { ...initialProgress, ...JSON.parse(saved) } : initialProgress
  } catch {
    return initialProgress
  }
}

function AllocationBar({ allocation }: { allocation: Allocation }) {
  const cash = simulate(allocation).cash
  const parts = [
    { name: 'Stock', amount: allocation.stock, color: 'var(--lime)' },
    { name: 'ETF', amount: allocation.etf, color: 'var(--blue)' },
    { name: 'Cash', amount: cash, color: 'var(--cash)' },
  ]
  return <>
    <div className="allocation-bar" aria-hidden="true">
      {parts.filter(part => part.amount > 0).map(part =>
        <span key={part.name} style={{ width: part.amount / budget * 100 + '%', background: part.color }} />)}
    </div>
    <div className="legend">
      {parts.map(part => <span key={part.name}><i style={{ background: part.color }} />{part.name} <strong>{+(part.amount / budget * 100).toFixed(2)}%</strong></span>)}
    </div>
  </>
}

function PortfolioSummary({ progress, open }: { progress: Progress; open: () => void }) {
  return <section className="panel portfolio-summary">
    <div className="panel-heading"><span className="mini-icon lime"><Wallet size={17} /></span><h2>Virtual portfolio</h2></div>
    <p className="balance-label">Total virtual balance</p>
    <p className="balance">{money(budget)}</p>
    <span className="simulation"><FlaskConical size={13} /> Simulation only</span>
    <div className="allocation-caption">Allocation</div>
    <AllocationBar allocation={progress.allocation} />
    <button className="button outline wide" onClick={open}>Open portfolio <ArrowRight size={16} /></button>
  </section>
}

function Quiz({ question, previous, onAnswer, onNext, next }: {
  question: Question
  previous?: Progress['answers'][string]
  onAnswer: (option: number, confidence: Confidence) => void
  onNext: () => void
  next: string
}) {
  const [option, setOption] = useState<number | null>(previous?.option ?? null)
  const [confidence, setConfidence] = useState<Confidence | ''>(previous?.confidence ?? '')
  const [submitted, setSubmitted] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (submitted) resultRef.current?.focus() }, [submitted])
  const correct = option === question.correct
  return <form className="panel content-card" onSubmit={event => {
    event.preventDefault()
    if (option !== null && confidence && !submitted) {
      onAnswer(option, confidence)
      setSubmitted(true)
    }
  }}>
    <fieldset disabled={submitted}>
      <legend>{question.prompt}</legend>
      {question.options.map((choice, index) => <label className="choice" key={choice.text}>
        <input type="radio" name="answer" checked={option === index} onChange={() => setOption(index)} required />
        {choice.text}
      </label>)}
    </fieldset>
    <label className="field confidence">How sure are you?
      <select value={confidence} disabled={submitted} onChange={event => setConfidence(event.target.value as Confidence)} required>
        <option value="">Select your confidence</option>
        <option>Unsure</option><option>Somewhat sure</option><option>Very sure</option>
      </select>
    </label>
    {submitted && option !== null ? <>
      <div className="notice" role="status" tabIndex={-1} ref={resultRef}>
        <strong>{correct ? 'Correct' : 'Review this idea'}</strong>
        <p>{question.options[option].explanation}</p>
        <p>{!correct && confidence === 'Very sure'
          ? 'You felt very sure about this answer. Try explaining the difference in your own words.'
          : correct && confidence === 'Unsure' ? 'You were unsure and chose the correct answer. Try explaining why it works.' : null}</p>
      </div>
      <details><summary>See explanations for all answers</summary>
        <ul className="explanations">{question.options.map(choice => <li key={choice.text}><strong>{choice.text}</strong><br />{choice.explanation}</li>)}</ul>
      </details>
      <div className="actions">
        {next === 'Finish practice' && !correct && <button className="button outline" type="button" onClick={() => setSubmitted(false)}>Try again</button>}
        <button className="button primary" type="button" onClick={onNext}>{next} <ArrowRight size={17} /></button>
      </div>
    </> : <button className="button primary" type="submit">Check answer <ArrowRight size={17} /></button>}
  </form>
}

function PortfolioEditor({ allocation, save, scenario = false }: {
  allocation: Allocation; save: (allocation: Allocation) => void; scenario?: boolean
}) {
  const [stock, setStock] = useState(String(allocation.stock / 100))
  const [etf, setEtf] = useState(String(allocation.etf / 100))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const current = simulate(allocation)
  function change(set: (value: string) => void, value: string) {
    set(value)
    setMessage('')
    setError('')
  }

  return <section className="panel content-card">
    <div className="panel-heading"><span className="mini-icon lime"><PieChart size={18} /></span><h2>{scenario ? 'Choose a starting allocation' : 'Allocate your virtual money'}</h2></div>
    <p className="muted">You have €10,000 to allocate. Money you leave uninvested stays in cash. Both assets and all prices are fictional simulation data.</p>
    <form onSubmit={event => {
      event.preventDefault()
      const result = validateAllocation(stock, etf)
      if (!result.allocation) {
        setError(result.error)
        setMessage('')
        return
      }
      save(result.allocation)
      setError('')
      setMessage('Allocation saved.')
    }}>
      <div className="asset-grid">
        {assets.map(asset => <label key={asset.key} className="field asset-field">
          <span><strong>{asset.name}</strong><small>{asset.symbol} · {money(asset.price)} per unit</small></span>
          <span className="amount-field"><span aria-hidden="true">€</span>
            <input aria-label={asset.name + ' allocation in euros'} inputMode="decimal" value={asset.key === 'stock' ? stock : etf}
              onChange={event => change(asset.key === 'stock' ? setStock : setEtf, event.target.value)} />
          </span>
        </label>)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {message && <p className="success" role="status">{message}</p>}
      <div className="actions">
        <button className="button primary" type="submit">Save allocation <Check size={16} /></button>
        <button className="button outline" type="button" onClick={() => {
          save(emptyAllocation)
          setStock('0')
          setEtf('0')
          setError('')
          setMessage('Portfolio reset to €10,000 virtual cash.')
        }}>Reset portfolio</button>
      </div>
    </form>
    <div className="holding-summary">
      <div><span>Total value</span><strong>{money(budget)}</strong></div>
      <div><span>Uninvested cash</span><strong>{money(current.cash)}</strong></div>
      <div><span>Gain / loss at starting prices</span><strong>{money(0)}</strong></div>
    </div>
    <AllocationBar allocation={allocation} />
    <div className="table-scroll">
      <table>
        <caption>Saved holdings at starting prices</caption>
        <thead><tr><th scope="col">Asset</th><th scope="col">Units</th><th scope="col">Value</th></tr></thead>
        <tbody>
          {current.rows.map(row => <tr key={row.key}><th scope="row">{row.name}</th><td>{row.before / row.price}</td><td>{money(row.before)}</td></tr>)}
          <tr><th scope="row">Cash</th><td>—</td><td>{money(current.cash)}</td></tr>
        </tbody>
      </table>
    </div>
  </section>
}

function Scenario({ allocation, practice, show }: { allocation: Allocation; practice: boolean; show: boolean }) {
  const { rows, cash, total, change } = simulate(allocation)
  return <section className="panel content-card">
    <div className="panel-heading"><span className="mini-icon amber"><ArrowDownRight size={20} /></span><h2>{practice ? 'Example market decline' : 'Market decline results'}</h2></div>
    <p className="muted">Northstar Stock falls 30%, Atlas Equity ETF falls 15%, and cash stays flat. This is one hypothetical outcome using fictional prices. It illustrates how a downturn could affect your allocation.</p>
    {practice && <p className="notice">Your saved portfolio is all cash. This example uses €4,000 in stock, €4,000 in the ETF, and €2,000 in cash.</p>}
    {show && <>
      <div className="comparison" aria-label="Portfolio value comparison">
        <div><span>Before</span><strong>{money(budget)}</strong><div><i style={{ width: '100%' }} /></div></div>
        <div><span>After</span><strong>{money(total)}</strong><div><i style={{ width: total / budget * 100 + '%' }} /></div></div>
      </div>
      <div className="table-scroll">
        <table>
          <caption>Before and after by holding</caption>
          <thead><tr><th scope="col">Holding</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead>
          <tbody>
            {rows.map(row => <tr key={row.key}><th scope="row">{row.name}</th><td>{money(row.before)}</td><td>{money(row.after)}</td><td>{money(row.after - row.before)}</td></tr>)}
            <tr><th scope="row">Cash</th><td>{money(cash)}</td><td>{money(cash)}</td><td>{money(0)}</td></tr>
            <tr><th scope="row">Total</th><td>{money(budget)}</td><td>{money(total)}</td><td className="loss">{money(change)} ({+(change / budget * 100).toFixed(2)}%)</td></tr>
          </tbody>
        </table>
      </div>
    </>}
    <p className="muted">Actual markets can behave differently. These results are not forecasts.</p>
  </section>
}

const quizTotal = topics.length * 2
const exampleAllocation = { stock: 400_000, etf: 400_000 }

function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [page, setPage] = useState<Page>('Overview')
  const [active, setActive] = useState<Objective>(progress.activeTopic)
  const [step, setStep] = useState<Step>('check')
  const [exercise, setExercise] = useState<Objective>('spread')
  const [scenarioVisible, setScenarioVisible] = useState(false)
  const [reflection, setReflection] = useState(progress.reflection)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [storageFailed, setStorageFailed] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const topic = findTopic(active)
  const currentExercise = findTopic(exercise)
  const completed = progress.lessons.length
  const answered = Object.keys(progress.answers).filter(key => !key.endsWith(':exercise')).length
  const objectives = practiceObjectives(progress)
  const progressPercent = Math.round((completed + answered) / (topics.length + quizTotal) * 100)
  const badges = [
    { name: 'First lesson', earned: completed > 0, icon: BookOpen },
    { name: 'Scenario explorer', earned: progress.scenario, icon: Compass },
    { name: 'Practice completed', earned: progress.exercises.length > 0, icon: BadgeCheck },
  ]

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress))
    } catch {
      setStorageFailed(true)
    }
  }, [progress])
  useEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [page, step, active, exercise])

  function navigate(next: Page) {
    setPage(next)
  }

  function goToStep(next: Step) {
    setStep(next)
    if (next === 'scenario') setScenarioVisible(false)
  }

  function start(id: Objective) {
    const hasAnswer = (kind: 'check' | 'understanding') => Boolean(progress.answers[answerKey(id, kind)])
    const next = !hasAnswer('check') ? 'check' : !progress.lessons.includes(id) ? 'lesson'
      : !hasAnswer('understanding') ? 'understanding' : !progress.scenario ? 'scenario'
        : !progress.reflection ? 'reflection' : progress.exercises.length === 0 ? 'reflection' : 'lesson'
    if (id !== active) {
      setReflection('')
      setFeedback(null)
    }
    setActive(id)
    setProgress(previous => ({ ...previous, activeTopic: id }))
    goToStep(next)
    setPage('Learn')
  }

  function continueLearning() {
    const hasFinishedJourney = progress.reflection && progress.exercises.length > 0
    const hasAnsweredTopic = progress.answers[answerKey(active, 'understanding')]
    if (hasFinishedJourney && hasAnsweredTopic) {
      const next = topics.find(item => !progress.answers[answerKey(item.id, 'understanding')])
      if (next) start(next.id)
      else navigate('Progress')
      return
    }
    start(active)
  }

  function practice(id: Objective) {
    setExercise(id)
    goToStep('exercise')
    setPage('Learn')
  }

  function storeAnswer(id: Objective, kind: 'check' | 'understanding' | 'exercise', option: number, confidence: Confidence) {
    setProgress(previous => ({
      ...previous,
      answers: { ...previous.answers, [answerKey(id, kind)]: { option, confidence } },
    }))
  }

  function saveAllocation(allocation: Allocation) {
    setProgress(previous => ({ ...previous, allocation }))
    setScenarioVisible(false)
  }

  const pageTitles: Record<Page, string> = { Overview: 'Overview', Learn: 'Learning path', Portfolio: 'Virtual portfolio', Progress: 'Your progress' }
  const scenarioAllocation = progress.allocation.stock || progress.allocation.etf ? progress.allocation : exampleAllocation

  return <div className="app-shell">
    <a className="skip" href="#main">Skip to content</a>
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('Overview')} aria-label="FinQuest overview">
        <span className="brand-icon"><Waypoints size={22} strokeWidth={2.2} /></span><span>Fin<span>Quest</span></span>
      </button>
      <nav aria-label="Main navigation">
        {navigation.map(({ title, icon: Icon }) => <button key={title} className={page === title ? 'nav-item selected' : 'nav-item'}
          aria-current={page === title ? 'page' : undefined} onClick={() => title === 'Learn' ? continueLearning() : navigate(title)}>
          <Icon size={18} /><span>{title}</span>{page === title && <ChevronRight className="nav-indicator" size={15} />}
        </button>)}
      </nav>
      <div className="sidebar-note"><span className="mini-icon lime"><GraduationCap size={17} /></span><div><strong>Learning sandbox</strong><small>Virtual money only</small></div></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><span>{pageTitles[page]}</span><span className="sandbox"><i /> Practice mode</span></header>
      <main id="main" className="main" ref={mainRef} tabIndex={-1}>
        {storageFailed && <p className="error" role="alert">This browser could not save your progress. It may be lost when you leave.</p>}
        {page === 'Overview' && <>
          <section className="hero">
            <div className="hero-art" aria-hidden="true" />
            <div className="hero-copy">
              <div className="eyebrow"><Compass size={15} /> YOUR INVESTING LAB</div>
              <h1>Learn to invest.<br /><em>Practice first.</em></h1>
              <p>Build your investing knowledge, test decisions with virtual money, and learn what happens when markets fall.</p>
              <button className="button primary" onClick={continueLearning}>Continue learning <ArrowRight size={18} /></button>
            </div>
          </section>
          <div className="dashboard-grid">
            <section className="learning-section">
              <div className="section-heading"><div><h2>Learning path</h2><p>Start with the fundamentals, then put them to work.</p></div><span className="path-count">{completed} / {topics.length} complete</span></div>
              <div className="topic-list">
                {topics.map(({ id, title, summary }) => {
                  const Icon = icons[id]
                  return <button className="topic-card panel" key={id} onClick={() => start(id)}>
                    <span className={'topic-icon ' + id}><Icon size={23} strokeWidth={1.7} /></span>
                    <span className="topic-copy"><strong>{title}</strong><span>{summary}</span></span>
                    {progress.lessons.includes(id) ? <Check className="completed-icon" size={19} aria-label="Completed" /> : <ChevronRight size={19} className="topic-arrow" />}
                  </button>
                })}
              </div>
            </section>
            <PortfolioSummary progress={progress} open={() => navigate('Portfolio')} />
          </div>
          <section className="panel dashboard-progress">
            <div className="panel-heading"><span className="mini-icon purple"><Activity size={18} /></span><h2>Learning progress</h2></div>
            <div className="metrics"><span><strong>{completed}/{topics.length}</strong> Lessons completed</span><span><strong>{answered}/{quizTotal}</strong> Quiz questions answered</span></div>
            <div className="progress-track" role="progressbar" aria-label="Lessons and quiz progress" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: progressPercent + '%' }} /></div>
          </section>
        </>}
        {page === 'Learn' && <>
          <div className="page-intro">
            <button className="text-button" onClick={() => navigate('Overview')}><ArrowLeft size={16} /> Back to overview</button>
            <div className="eyebrow"><BookOpen size={15} /> LEARNING PATH</div>
            <h1>{step === 'exercise' ? currentExercise.title : topic.title}</h1>
            <p>{step === 'exercise' ? currentExercise.objective : topic.objective}</p>
          </div>
          <ol className="step-list" aria-label="Learning journey">
            {stepTitles.map((label, index) => <li key={label} aria-current={steps[index] === step ? 'step' : undefined}>
              <span>{index + 1}</span>{label}
            </li>)}
          </ol>
          {(step === 'check' || step === 'understanding') && <Quiz key={answerKey(active, step)}
            question={topic[step]} previous={progress.answers[answerKey(active, step)]}
            onAnswer={(option, confidence) => storeAnswer(active, step, option, confidence)}
            onNext={() => goToStep(step === 'check' ? 'lesson' : 'scenario')}
            next={step === 'check' ? 'Read lesson' : 'Explore the scenario'} />}
          {step === 'lesson' && <section className="panel content-card">
            <div className="panel-heading"><span className="mini-icon lime"><BookOpen size={18} /></span><h2>{topic.title}</h2></div>
            <p>{topic.lesson}</p>
            <div className="notice"><strong>Example</strong><p>{topic.example}</p></div>
            <button className="button primary" onClick={() => {
              setProgress(previous => ({ ...previous, lessons: [...new Set([...previous.lessons, active])] }))
              goToStep('understanding')
            }}>Complete lesson <ArrowRight size={17} /></button>
          </section>}
          {step === 'scenario' && <div className="stack">
            <PortfolioEditor allocation={progress.allocation} save={saveAllocation} scenario />
            <Scenario allocation={scenarioAllocation} practice={scenarioAllocation === exampleAllocation} show={scenarioVisible} />
            <div className="actions">
              {scenarioVisible ? <button className="button primary" onClick={() => goToStep('reflection')}>Reflect on the outcome <ArrowRight size={17} /></button>
                : <button className="button primary" onClick={() => {
                  setScenarioVisible(true)
                  setProgress(previous => ({ ...previous, scenario: true }))
                }}>Run market decline <ArrowDownRight size={18} /></button>}
            </div>
          </div>}
          {step === 'reflection' && <section className="panel content-card">
            <div className="panel-heading"><span className="mini-icon purple"><CircleHelp size={18} /></span><h2>Explain what happened</h2></div>
            <form onSubmit={event => {
              event.preventDefault()
              if (!reflection.trim()) return
              const result = demoFeedback.assess(reflection.trim(), progress, active)
              setFeedback(result)
              setProgress(previous => ({
                ...previous, reflection: reflection.trim(), reflectionTopic: result.objective, reflectionResolved: !result.clarify,
              }))
            }}>
              <label className="field">{active === 'assets' ? 'Why did the stock and ETF behave differently? What could cause both to lose value?'
                : active === 'spread' ? 'Why could diversification reduce losses without preventing them?'
                  : 'How would a shorter investment horizon change how you assess these losses?'}
                <textarea value={reflection} maxLength={2000} required rows={5}
                  placeholder="Explain your reasoning in your own words…" onChange={event => {
                    setReflection(event.target.value)
                    setFeedback(null)
                  }} />
              </label>
              <p className="muted">Consider what information you would need before deciding what to do. Your cash needs, time horizon and the reason for the decline may all matter.</p>
              <button className="button primary" type="submit" disabled={!reflection.trim()}>Get demo feedback <ArrowRight size={17} /></button>
            </form>
            {feedback && <div className="feedback notice" aria-live="polite">
              <div className="eyebrow"><FlaskConical size={15} /> Demo feedback</div>
              <h3>{feedback.title}</h3>
              <p>{feedback.message}</p>
              <p className="muted">Predefined rules look for wording linked to lesson concepts. The result is a prompt for practice and cannot establish understanding.</p>
              <p><strong>Recommended practice: {findTopic(feedback.objective).title}</strong><br />{feedback.reason}</p>
              <button className="button outline" onClick={() => practice(feedback.objective)}>Start follow-up exercise <ArrowRight size={17} /></button>
            </div>}
          </section>}
          {step === 'exercise' && <Quiz key={answerKey(exercise, 'exercise')}
            question={currentExercise.exercise} previous={progress.answers[answerKey(exercise, 'exercise')]}
            onAnswer={(option, confidence) => storeAnswer(exercise, 'exercise', option, confidence)}
            onNext={() => {
              setProgress(previous => ({ ...previous, exercises: [...new Set([...previous.exercises, exercise])] }))
              navigate('Progress')
            }} next="Finish practice" />}
        </>}
        {page === 'Portfolio' && <>
          <div className="page-intro"><div className="eyebrow"><FlaskConical size={15} /> SIMULATION ONLY</div><h1>Virtual portfolio</h1>
            <p>Build an allocation with fictional assets and see how it responds to a market decline.</p></div>
          <div className="stack">
            <PortfolioEditor allocation={progress.allocation} save={saveAllocation} />
            <Scenario allocation={progress.allocation} practice={false} show={scenarioVisible} />
            <div className="actions">
              <button className="button primary" onClick={() => {
                setScenarioVisible(true)
                setProgress(previous => ({ ...previous, scenario: true }))
              }}>Run market decline <ArrowDownRight size={18} /></button>
            </div>
          </div>
        </>}
        {page === 'Progress' && <>
          <div className="page-intro"><div className="eyebrow"><Activity size={15} /> LEARNING RECORD</div><h1>Your progress</h1><p>Review completed activities and find what to practise next.</p></div>
          <div className="stack">
            <section className="panel content-card">
              <h2>Lessons and quizzes</h2>
              <div className="metrics"><span><strong>{completed}/{topics.length}</strong> Lessons completed</span><span><strong>{answered}/{quizTotal}</strong> Quiz questions answered</span><span><strong>{progress.exercises.length}</strong> Follow-up exercises completed</span></div>
              <div className="progress-track" role="progressbar" aria-label="Lessons and quiz progress" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: progressPercent + '%' }} /></div>
              <div className="table-scroll" tabIndex={0} role="region" aria-label="Quiz answer history">
                <table>
                  <thead><tr><th scope="col">Topic</th><th scope="col">Lesson</th><th scope="col">Knowledge check</th><th scope="col">Understanding check</th><th scope="col">Follow-up</th></tr></thead>
                  <tbody>{topics.map(item => <tr key={item.id}>
                    <th scope="row">{item.title}</th><td>{progress.lessons.includes(item.id) ? 'Completed' : 'To do'}</td>
                    {(['check', 'understanding', 'exercise'] as const).map(kind => {
                      const response = progress.answers[answerKey(item.id, kind)]
                      return <td key={kind}>{response ? <>{item[kind].options[response.option].text}<small className="answer-confidence">{response.confidence} · {response.option === item[kind].correct ? 'Correct' : 'Needs review'}</small></> : '—'}</td>
                    })}
                  </tr>)}</tbody>
                </table>
              </div>
            </section>
            <section className="panel content-card">
              <h2>Objectives to practise</h2>
              {objectives.length ? objectives.map(id => <div className="practice-row" key={id}>
                <span><strong>{findTopic(id).title}</strong><br />{findTopic(id).objective}</span>
                <button className="button outline" onClick={() => practice(id)}>Practise <ArrowRight size={16} /></button>
              </div>) : <p className="muted">{answered ? 'No objectives are currently flagged. Keep going to explore another topic.' : 'Complete a knowledge check to find out which ideas you can practise.'}</p>}
            </section>
            <section className="panel content-card">
              <h2>Completion badges</h2>
              <p className="muted">Badges track activities you’ve completed. They don’t measure financial competence.</p>
              <div className="badge-grid">{badges.map(({ name, earned, icon: Icon }) => <div className="badge" key={name}>
                <span className={'mini-icon ' + (earned ? 'lime' : '')}><Icon size={19} /></span>
                <strong>{name}</strong><small>{earned ? 'Earned' : 'To do'}</small>
              </div>)}</div>
            </section>
          </div>
        </>}
        <footer><Shield size={15} /> FinQuest is for education. All assets and money are virtual. FinQuest provides no investment advice.</footer>
      </main>
    </div>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
