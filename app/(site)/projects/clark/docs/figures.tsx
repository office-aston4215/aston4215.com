import styles from './figures.module.css'

// The figures of the Docs page. They are text in boxes, not images: they wrap on a phone and read aloud in order.

type Box = readonly [name: string, text: string]

function Figure({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <figure className={styles.figure}>
      <figcaption>{title}</figcaption>
      {children}
      {note && <p className={styles.note}>{note}</p>}
    </figure>
  )
}

/** Boxes side by side. `strong` marks the one the rest depends on. */
function Row({ label, boxes, strong }: { label?: string; boxes: readonly Box[]; strong?: boolean }) {
  return (
    <div>
      {label && <p className={styles.label}>{label}</p>}
      <ul className={styles.row} data-strong={strong || undefined}>
        {boxes.map(([name, text]) => <li key={name}><strong>{name}</strong><span>{text}</span></li>)}
      </ul>
    </div>
  )
}

/** The line between two rows, with what passes along it. `both` has a head at each end. */
const Wire = ({ children, both }: { children: React.ReactNode; both?: boolean }) => <p className={styles.wire} data-both={both || undefined}><span>{children}</span></p>

export function Architecture() {
  return (
    <Figure title="The parts of Clark, and what passes between them" note="To use a phone, a watch or a second PC, an agent goes back out through the device link. On the main PC itself, the Windows app connects without the tunnel.">
      <Row label="Your devices" boxes={[
        ['Windows app', 'Chat, voice, settings'],
        ['Android phone', 'Chat, voice, calls, its screen'],
        ['Wear OS watch', 'Voice, calls, its screen'],
      ]} />
      <Wire both>Through a Cloudflare tunnel, after a sign-in with a second factor</Wire>
      <div className={styles.frame}>
        <p className={styles.frameName}><strong>Your main PC</strong><span>A supervisor starts, watches and restarts every process</span></p>
        <Row label="Ways in" boxes={[
          ['App server', 'What the apps show and ask for'],
          ['Device link', 'One connection to each device'],
          ['Triggers', 'Schedules, email, calendar, files, webhooks'],
        ]} />
        <Wire both>Write rows, read rows</Wire>
        <Row strong boxes={[['Postgres', 'Messages, events, tasks, memories, settings and the audit log']]} />
        <Wire both>A new row wakes the agent it is for</Wire>
        <Row label="Agents, one process each" boxes={[
          ['Core', 'The one that talks to you'],
          ['Other agents', 'Get work from Core, from triggers and from each other'],
        ]} />
        <Wire>Call directly</Wire>
        <Row label="What agents use" boxes={[
          ['Voice', 'Listens and speaks'],
          ['Memory', 'Writes and searches'],
          ['Browser', 'Clark’s own, apart from yours'],
          ['Screen control', 'Reads, taps and types'],
          ['MCP servers', 'Tools you add'],
        ]} />
      </div>
      <Wire both>Requests and answers</Wire>
      <Row label="Outside" boxes={[
        ['Models', 'Claude, ChatGPT, Gemini. A local model stays on the PC'],
        ['Google', 'Gmail, Calendar, Drive'],
        ['Websites', 'Public addresses only'],
      ]} />
    </Figure>
  )
}

/** Steps from left to right, and under each what happens when it does not go on. */
function Flow({ steps, otherwise }: { steps: readonly (readonly [name: string, text: string, fallback: string])[]; otherwise: string }) {
  return (
    <ol className={styles.flow} style={{ '--steps': steps.length } as React.CSSProperties}>
      {steps.map(([name, text, fallback]) => (
        <li key={name}>
          <div><strong>{name}</strong><span>{text}</span></div>
          <p><b>{otherwise}</b> {fallback}</p>
        </li>
      ))}
    </ol>
  )
}

export function Event() {
  return (
    <Figure title="From an event to a finished task, and what a crash does at each step">
      <Flow otherwise="Crash here:" steps={[
        ['Event', 'Stored under a key that names the occurrence', 'it is written again, and the key drops the copy.'],
        ['Task', 'The agent wakes and claims it', 'the row stays, and is read again within 30 seconds.'],
        ['Work', 'Each action is recorded before and after it runs', 'the task reopens. A cut-off action counts as “may have happened”.'],
        ['Result', 'Saved in one transaction with its messages', 'all of it is saved, or none.'],
      ]} />
    </Figure>
  )
}

export function ScreenLoop() {
  return (
    <Figure title="One step of a task on a screen">
      <ol className={styles.loop}>
        <li><strong>Read</strong><span>The elements on the screen, and a screenshot when they are too few</span></li>
        <li><strong>Decide</strong><span>A model answers with the next few actions, or ends the task</span></li>
        <li><strong>Act</strong><span>Clark performs them in order, and stops at the first that fails</span></li>
      </ol>
      <p className={styles.back}><span>Again, until the task is done, fails or needs you. Your key and the emergency stop end it at any point.</span></p>
    </Figure>
  )
}

export function MemorySearch() {
  return (
    <Figure title="A search in memory">
      <Row strong boxes={[['Question', 'As the agent asks it, in Korean or English']]} />
      <Wire>Three searches, then the graph</Wire>
      <Row boxes={[
        ['Words', 'The same terms'],
        ['Spelling', 'Similar letters, so word endings may differ'],
        ['Meaning', 'Vectors from bge-m3'],
        ['Graph', 'What is linked to the people and things found by the others'],
      ]} />
      <Wire>Merged by rank</Wire>
      <Row boxes={[['Reranker', 'bge-reranker-v2-m3 reads the best 20 against the question and reorders them']]} />
      <Wire>In the new order</Wire>
      <Row strong boxes={[['Memories', 'Only those the agent is allowed to see']]} />
    </Figure>
  )
}

export function Gates() {
  return (
    <Figure title="What stands between an agent and your screen">
      <Flow otherwise="If not:" steps={[
        ['Permitted', 'The device is on the agent’s list', 'refused.'],
        ['Approved', 'Only if the tool is on the approval list: you said yes', 'the call waits for you.'],
        ['Not stopped', 'The emergency stop is off', 'refused.'],
        ['Free', 'You are not using the device', 'you get three seconds’ notice first.'],
      ]} />
    </Figure>
  )
}

/** nDCG@10 of each method. White is what Clark uses. */
const scores = [
  ['Earlier prototype', 0.484, 0.202],
  ['Words and vectors', 0.571, 0.229],
  ['With the graph', 0.558, 0.411],
  ['With the reranker', 0.756, 0.33],
  ['With both, as in Clark', 0.76, 0.411],
] as const

export function SearchScores() {
  return (
    <Figure title="Memory search, nDCG@10. Higher is better, and 1 is perfect">
      <div className={styles.panels}>
        {(['All 300 questions', '50 that join several memories'] as const).map((panel, p) => (
          <div key={panel}>
            <p className={styles.label}>{panel}</p>
            <ul className={styles.bars}>
              {scores.map(([name, ...values], i) => (
                <li key={name} data-main={i === scores.length - 1 || undefined}>
                  <span>{name}</span>
                  <div><i style={{ width: `${values[p] * 100}%` }} /><b>{values[p].toFixed(3)}</b></div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  )
}

/** Milliseconds of each stage with Claude Opus: the gaps between the median times at which each stage ended. */
const answers = [
  ['Cloud recognition, cloud speech', [495, 1559, 585]],
  ['Cloud recognition, local speech', [478, 1580, 838]],
  ['Local recognition, cloud speech', [762, 1567, 609]],
  ['Local recognition, local speech', [727, 1498, 840]],
] as const
const stages = ['Hearing', 'Thinking', 'Speaking']
const seconds = (ms: number) => (ms / 1000).toFixed(1)

export function VoiceTimes() {
  return (
    <Figure title="Where the time of a voice answer goes, in seconds" note="The stages are the gaps between median times. Rounded, so they may not add up to the total.">
      <ul className={styles.legend} aria-hidden="true">{stages.map((s) => <li key={s}><i data-stage={s} />{s}</li>)}</ul>
      <ul className={styles.bars}>
        {answers.map(([name, parts]) => {
          const total = parts.reduce((a, b) => a + b, 0)
          return (
            <li key={name}>
              <span>{name}</span>
              <div>
                <span className={styles.stack} style={{ width: `${total / 35}%` }}>
                  {parts.map((ms, i) => <i key={stages[i]} data-stage={stages[i]} style={{ flexGrow: ms }}><span className={styles.hidden}>{stages[i]} </span>{seconds(ms)}</i>)}
                </span>
                <b><span className={styles.hidden}>Total </span>{seconds(total)}</b>
              </div>
            </li>
          )
        })}
      </ul>
    </Figure>
  )
}
