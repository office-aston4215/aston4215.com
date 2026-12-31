import { readFileSync } from 'node:fs'
import type { Viewport } from 'next'
import { clark } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import MemoryMap from './MemoryMap'
import Reveal from './Reveal'
import Wolf from './Wolf'
import styles from './clark.module.css'

export const metadata = pageMeta('/projects/clark', 'Clark', 'A personal assistant for advanced AI users. Clark runs on your own Windows PC and works across all of your devices simultaneously until the task is done.')
export const viewport: Viewport = { themeColor: '#000000' }

// One idea to a screen: a headline, a line, a picture. Every claim was read from the Clark repository at version 0.9.0.

const mark = readFileSync('public/projects/clark-mark.svg', 'utf8').match(/ d="([^"]+)"/)![1]

const platforms = [
  { id: 'windows', name: 'Windows', icon: <path d="M0 0h7.6v7.6H0zM8.4 0H16v7.6H8.4zM0 8.4h7.6V16H0zM8.4 8.4H16V16H8.4z" /> },
  { id: 'android', name: 'Android', icon: <path fillRule="evenodd" d="M3.2 2.4l.9-.5 1.5 2.6a7.4 7.4 0 0 1 4.8 0l1.5-2.6.9.5-1.5 2.6A7.6 7.6 0 0 1 16 12H0a7.6 7.6 0 0 1 4.7-7zM4.5 8a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm7 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8z" /> },
  { id: 'wear', name: 'Wear OS', icon: <path fillRule="evenodd" d="M5.2 0h5.6l.6 3a6 6 0 0 1 0 10l-.6 3H5.2l-.6-3a6 6 0 0 1 0-10zM8 3.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8z" /> },
] as const

/** Windows leads, because Clark runs there; the phone and the watch connect to it. */
function Download() {
  return (
    <>
      <div className={styles.downloads}>
        {platforms.map(({ id, name, icon }) => {
          const href = clark.downloads[id]
          const look = {
            className: id === 'windows' ? 'btn' : 'btn quiet',
            'aria-label': `Download for ${name}`,
            children: <><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{icon}</svg>{name}</>,
          }
          return href ? <a key={id} href={href} {...look} /> : <button key={id} type="button" disabled {...look} />
        })}
      </div>
      <p className={styles.note}><span>{Object.values(clark.downloads).some(Boolean) ? 'Download version' : 'Downloads coming soon. Version'} {clark.version} for</span>{' '}<span>Windows 11, Android 14+ and Wear OS 5+</span></p>
    </>
  )
}

function Screens() {
  const rows = [
    ['12 Dec', 'Train to Busan', '59,800'],
    ['12 Dec', 'Hotel, one night', '112,000'],
    ['13 Dec', 'Taxi', '14,300'],
    ['13 Dec', 'Conference fee', '180,000'],
  ]
  return (
    <div className={styles.screens} data-reveal role="img" aria-label="Clark fills in an expense sheet on a PC from the receipts on a phone. A red border around both screens shows that it is in control.">
      <div className={styles.pc} aria-hidden="true">
        <div className={styles.sheet}>
          <p>Travel expenses</p>
          <table><tbody>
            {rows.map((r) => <tr key={r[1]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}
            <tr><td>14 Dec</td><td className={styles.cell}><span>Train to Dae</span></td><td /></tr>
          </tbody></table>
        </div>
        <p className={styles.pill}>Press Copilot to take back control</p>
      </div>
      <div className={styles.phone} aria-hidden="true">
        <p>Receipts</p>
        <ul>
          <li>Train to Daejeon<span>23,700</span></li>
          <li>Conference fee<span>180,000</span></li>
          <li>Taxi<span>14,300</span></li>
          <li>Hotel, one night<span>112,000</span></li>
        </ul>
      </div>
    </div>
  )
}

/** Five minutes on a phone: a notification nobody read, then the call. */
function Call() {
  return (
    <div className={styles.call} data-reveal role="img" aria-label="A phone. At 18:02 a notification says that the 19:10 train is cancelled. At 18:07 Clark is calling.">
      <div aria-hidden="true">
        <p className={styles.clock}><span>18:02</span><span>18:07</span></p>
        <div className={styles.notice}><p>Clark</p><p>Your 19:10 train is cancelled.</p></div>
        <div className={styles.ringing}>
          <img src="/projects/clark-mark.svg" width={74} height={80} alt="" />
          <p>Clark is calling</p>
          <p className={styles.choices}><span>Decline</span><span>Answer</span></p>
        </div>
      </div>
    </div>
  )
}

/** Clark and its thirteen agents: in each group the one that leads it, and the ones below. */
function Team() {
  const groups = [['Devices', 4], ['Paperwork', 2], ['Research', 4]] as const
  return (
    <div className={styles.team} data-reveal role="img" aria-label="Clark leads three groups of agents: five for devices, three for paperwork and five for research">
      <p className={styles.top} aria-hidden="true"><img src="/projects/clark-mark.svg" width={28} height={30} alt="" />Clark</p>
      <ul aria-hidden="true">
        {groups.map(([name, below]) => (
          <li key={name}>
            <i className={styles.leader} />
            <div>{Array.from({ length: below }, (_, i) => <i key={i} />)}</div>
            <strong>{name}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Approval() {
  return (
    <div className={styles.approval} data-reveal role="img" aria-label="Clark asks before sending an email to Minji, with two buttons: Decline and Approve">
      <div aria-hidden="true">
        <p className={styles.approvalTitle}>Send email to Minji</p>
        <p className={styles.mail}>The seminar has moved to Friday at 14:00. Does that work for you?</p>
        <p className={styles.choices}><span>Decline</span><span>Approve</span></p>
      </div>
    </div>
  )
}

export default function ClarkPage() {
  return (
    <div className={styles.page} data-theme="dark">
      <Reveal />
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.intro}>
          <h1 className={styles.title}><span>Until everything ends, </span><span>Always on your side, </span><strong>Clark</strong></h1>
          <p className={styles.lead}><span>A personal assistant for advanced AI users. </span><span>It works across all of your devices at once </span><span>until the task is done. Talk to it anytime.</span></p>
          <Download />
        </div>
        <Wolf d={mark} />
      </section>

      <section className={`wrap ${styles.section}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Consider it done.</h2>
          <p>Clark uses your PC, phone and watch the way you do.</p>
        </div>
        <Screens />
      </section>

      <section className={`wrap ${styles.section} ${styles.split}`}>
        <div className={styles.head} data-reveal-each>
          <h2>When it matters,<br />it calls.</h2>
          <p>Miss something important, and Clark speaks up or rings you.</p>
        </div>
        <Call />
      </section>

      <section className={styles.section}>
        <div className={`wrap ${styles.head}`} data-reveal-each>
          <h2>It remembers.</h2>
          <p>People, plans and preferences, and how they connect.</p>
        </div>
        <MemoryMap />
      </section>

      <section className={`wrap ${styles.section}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Thirteen agents. One Clark.</h2>
          <p>Switch on the ones you need. They work while you don’t.</p>
        </div>
        <Team />
      </section>

      <section className={`wrap ${styles.section} ${styles.split} ${styles.flip}`}>
        <div className={styles.head} data-reveal-each>
          <h2>You have<br />the last word.</h2>
          <p>Choose what needs your approval. Stop everything from your PC or phone.</p>
        </div>
        <Approval />
      </section>

      <section className={`wrap ${styles.section} ${styles.end}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Bring Clark home.</h2>
          <p>It runs on your own Windows PC. Add your phone and watch when you like.</p>
          <Download />
        </div>
        <p className={styles.fine}>
          Needs a Windows 11 PC with virtualization on, an invitation, and a Claude, ChatGPT or Gemini account or a local model. The phone and watch apps are optional, and the watch is added from the phone.
          Clark keeps its data in a database you run; what it needs for an answer goes to the model you choose. Screens are drawn with example data.
        </p>
      </section>
    </div>
  )
}
