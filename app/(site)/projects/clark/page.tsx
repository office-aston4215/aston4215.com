import type { Viewport } from 'next'
import { clark } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import MemoryMap from './MemoryMap'
import Reveal from './Reveal'
import Tabs from './Tabs'
import Wolf from './Wolf'
import styles from './clark.module.css'

export const metadata = pageMeta('/projects/clark', 'Clark', 'A personal assistant for advanced AI users. Clark runs on your own Windows PC and works across all of your devices simultaneously until the task is done.')
export const viewport: Viewport = { themeColor: '#000000' }

// Four ideas, in the order the owner chose: every device, every way to report, to the end, agents that wake. Each has a headline, a line and a picture. Every claim was read from the Clark repository at version 1.0.0.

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
            children: <><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{icon}</svg><span>{id === 'windows' && <span className={styles.verb}>Download for </span>}{name}</span></>,
          }
          return href ? <a key={id} href={href} {...look} /> : <button key={id} type="button" disabled {...look} />
        })}
      </div>
      <p className={styles.note}><span>{Object.values(clark.downloads).some(Boolean) ? 'Download version' : 'Downloads coming soon. Version'} {clark.version} for</span>{' '}<span>Windows 11, Android 14+ and Wear OS 5+</span></p>
    </>
  )
}

/** A phone with what every screen of it has: the hour, the battery and the bar at the bottom. */
function Phone({ screen, time, children }: { screen: string; time: string; children: React.ReactNode }) {
  return (
    <div className={styles.phone} aria-hidden="true">
      <div className={`${styles.glass} ${screen}`}>
        <div className={styles.status}><span>{time}</span><i /></div>
        {children}
      </div>
    </div>
  )
}

/** The step of the work, from 0 to 5, at which something happens. All three devices keep the same beat. */
const beat = (n: number) => ({ '--beat': n }) as React.CSSProperties
/** A finger that Clark puts down. */
const Tap = ({ on }: { on: number }) => <b className={styles.tap} style={beat(on)} />

/** One trip, prepared on three devices at the same moment. The red border is the one Clark draws around a screen it controls. */
function Devices() {
  const plan = [
    ['06:30', 'Train to Busan', '59,800', 33],
    ['09:30', 'Conference fee', '180,000', 100],
    ['15:00', 'Hotel, one night', '112,000', 62],
    ['18:30', 'Dinner with Minji', '45,000', 25],
  ] as const
  return (
    <div className={styles.devices} data-reveal="0.6" role="img" aria-label="Clark prepares one trip on three devices at the same time: it fills in the plan on a PC, reserves a train seat on a phone and sets an alarm on a watch. A red border surrounds each screen.">
      <div className={styles.watchSide} aria-hidden="true">
        <div className={styles.watch}>
          <div className={styles.case}>
            <div className={`${styles.dial} ${styles.control}`}>
              <svg viewBox="-50 -50 100 100"><path d={Array.from({ length: 60 }, (_, i) => {
                const [x, y] = [Math.sin(i * Math.PI / 30), -Math.cos(i * Math.PI / 30)]
                const from = i % 5 ? 46 : 44
                return `M${(x * from).toFixed(2)} ${(y * from).toFixed(2)}L${(x * 48).toFixed(2)} ${(y * 48).toFixed(2)}`
              }).join('')} /></svg>
              <p>Alarm</p>
              <div className={styles.picker}>
                <div className={styles.hours}>{['07', '06', '05'].map((h) => <span key={h}>{h}</span>)}</div>
                <i>:</i>
                <div className={styles.minutes}>{['00', '10', '20', '30', '40'].map((m) => <span key={m}>{m}</span>)}</div>
              </div>
              <p className={styles.save}>Save<span className={styles.then} style={beat(5)}>Saved</span><Tap on={4.6} /></p>
            </div>
          </div>
        </div>
        <p>Sets the alarm</p>
      </div>

      <div className={styles.laptopSide} aria-hidden="true">
        <div className={styles.laptop}>
          <div className={styles.lid}>
            <div className={`${styles.desktop} ${styles.control}`}>
              <div className={styles.window}>
                <div className={styles.bar}><i /><span>Busan trip</span><svg viewBox="0 0 60 10"><path d="M0 5h9M26 .5h8.5v8.5H26zM51 .5l9 9M60 .5l-9 9" /></svg></div>
                <div className={styles.tabs}>{['File', 'Home', 'Insert', 'Formulas', 'View'].map((t) => <span key={t}>{t}</span>)}</div>
                <div className={styles.work}>
                  <div className={styles.cells}>
                    <div className={styles.letters}><span /><span>A</span><span>B</span><span>C</span></div>
                    <div><span>1</span><strong>Time</strong><strong>Plan</strong><strong>Cost</strong></div>
                    {plan.map(([time, what, cost], i) => (
                      <div key={time} style={beat(i)}><span>{i + 2}</span><em>{time}</em><em>{what}</em><em>{cost}</em></div>
                    ))}
                    <div style={beat(4)}><span>6</span><em /><em>Total</em><em>396,800</em></div>
                    <div><span>7</span><em /><em /><em /></div>
                    <i className={styles.selected} />
                  </div>
                  <div className={styles.chart}>
                    <p>Cost</p>
                    <div>{plan.map(([time, , , share], i) => <i key={time} style={{ ...beat(i + 0.6), height: `${share}%` }} />)}</div>
                  </div>
                </div>
              </div>
              <div className={styles.taskbar}><i /><i /><i /><i /><i /><span>21:14</span></div>
            </div>
          </div>
        </div>
        <p>Fills in the plan</p>
      </div>

      <div className={styles.phoneSide} aria-hidden="true">
        <Phone screen={`${styles.control} ${styles.trains}`} time="21:14">
          <p className={styles.route}>Seoul to Busan</p>
          <p>Friday, one adult</p>
          <ul>
            {['05:15', '06:30', '07:00'].map((t, i) => (
              <li key={t}>{i === 1 && <i className={styles.picked} style={beat(1)} />}<strong>{t}</strong><span>59,800</span>{i === 1 && <Tap on={0.6} />}</li>
            ))}
          </ul>
          <div className={styles.seats} style={beat(2)}>
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} data-taken={[1, 2, 5, 8, 12, 15, 18].includes(i) || undefined}>{i === 11 && <><i className={styles.picked} style={beat(3)} /><Tap on={2.6} /></>}</span>
            ))}
          </div>
          <p className={styles.reserve}>Reserve<span className={styles.then} style={beat(5)}>Reserved</span><Tap on={4.6} /></p>
        </Phone>
        <p>Reserves the seat</p>
      </div>
    </div>
  )
}

const handset = 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z'

/** The web that stands for Clark in a talk: points spread evenly over a ball, each joined to those near it. */
const ball = Array.from({ length: 150 }, (_, i) => {
  const y = 1 - (2 * i + 1) / 150
  const turn = i * Math.PI * (3 - Math.sqrt(5))
  const r = Math.sqrt(1 - y * y)
  return [Math.cos(turn) * r, y, Math.sin(turn) * r]
})
const at = ([x, y]: number[]) => `${(x * 96).toFixed(1)} ${(y * 96).toFixed(1)}`
const web = ball.flatMap((a, i) => ball.slice(i + 1).filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.34).map((b) => `M${at(a)}L${at(b)}`)).join('')

/** Four ways to report, from the quietest to the loudest. The screens are the ones the phone app shows. */
const reports = [
  { name: 'Notification', when: 'For what can wait.', screen: (
    <Phone screen={styles.lock} time="10:20">
      <p className={styles.time}>10:20</p>
      <div className={styles.notice}><strong>Clark</strong><p>The seminar room is booked for Friday at 14:00.</p></div>
    </Phone>
  ) },
  { name: 'Voice', when: 'When you are free to listen.', screen: (
    <Phone screen={styles.talk} time="14:02">
      <svg viewBox="-100 -100 200 200"><path d={web} /><path d={ball.map((p) => `M${at(p)}h0`).join('')} /></svg>
      <p>Minji asks to meet at three instead of two. You are free. Shall I say yes?</p>
    </Phone>
  ) },
  { name: 'Phone call', when: 'When a report goes unread.', screen: (
    <Phone screen={styles.ringing} time="18:07">
      <p className={styles.caller}>Clark</p>
      <p>Clark voice call</p>
      <span className={styles.face}><img src="/projects/clark-head.svg" width={495} height={760} alt="" /></span>
      <p className={styles.keys}>{['answer', 'decline'].map((k) => <span key={k} data-key={k}><svg viewBox="0 0 24 24" fill="currentColor"><path d={handset} /></svg></span>)}</p>
    </Phone>
  ) },
  { name: 'Emergency alert', when: 'For what cannot wait.', screen: (
    <Phone screen={styles.critical} time="19:30">
      <span className={styles.sign}><svg viewBox="0 0 16 16"><path d="M8 2.5 14 13H2zM8 6.5v3M8 11.2v.3" /></svg></span>
      <p className={styles.alert}>Your flight is cancelled</p>
      <p>One seat is left on the 21:40 to Berlin.</p>
      <p className={styles.answers}><span>Confirm</span><span>Dismiss</span></p>
    </Phone>
  ) },
]

function Reports() {
  return (
    <ul className={styles.reports} data-reveal>
      {reports.map(({ name, when, screen }) => (
        <li key={name}>
          {screen}
          <h3>{name}</h3>
          <p>{when}</p>
        </li>
      ))}
    </ul>
  )
}

/** One task over eight days. It hangs from Apartment on the map above it. */
function Task() {
  const days = [
    ['Monday', 'The boiler breaks.', 'You ask Clark once. It writes to the landlord.'],
    ['Wednesday', 'No reply.', 'Clark still has it open, and writes again.'],
    ['Friday', 'An answer.', 'Tuesday at ten. Clark puts it in your calendar.'],
    ['Tuesday', 'Repaired.', 'Clark tells you. Only now is it closed.'],
  ]
  return (
    <ol className={`wrap ${styles.task}`} data-reveal>
      {days.map(([day, what, how]) => <li key={day}><p>{day}</p><h3>{what}</h3><p>{how}</p></li>)}
    </ol>
  )
}

/** A day of four of Clark's agents, in hours: when each wakes, for how long, and what woke it. */
function Day() {
  const agents = [
    ['Research Manager', [[1, 5.2, '01:00']]],
    ['Schedule Manager', [[6.5, 7.1, '06:30'], [14, 14.6, 'Calendar change']]],
    ['Information Manager', [[9.5, 11, 'File changed'], [16.5, 17.7, 'New email']]],
    ['Financial Manager', [[12.6, 13, 'Card payment'], [20.5, 20.9, 'Bill']]],
  ] as const
  const place = (from: number, to: number) => ({ left: `${from / 0.24}%`, width: `${(to - from) / 0.24}%`, '--at': from }) as React.CSSProperties
  return (
    <div className={styles.day} data-reveal role="img" aria-label="One day of four agents. While you sleep, Research Manager works from 01:00 and Schedule Manager wakes at 06:30. Later a changed file, a card payment, a calendar change, an email and a bill each wake the agent they concern.">
      <div className={styles.you} aria-hidden="true"><strong>You</strong><div><i style={place(0, 7.5)}><span>Asleep</span></i></div></div>
      {agents.map(([name, wakes]) => (
        <div key={name} aria-hidden="true">
          <strong>{name}</strong>
          <div>{wakes.map(([from, to, why]) => <i key={from} style={place(from, to)}><span>{why}</span></i>)}</div>
        </div>
      ))}
      <p aria-hidden="true">{['00', '06', '12', '18', '24'].map((h) => <span key={h}>{h}</span>)}</p>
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
        <Wolf />
      </section>
      <div className="wrap"><Tabs current="Overview" /></div>

      <section className={`wrap ${styles.section}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Every screen.{' '}<br />All at once.</h2>
          <p>Clark works on your PC, phone and watch at the same time. A red border shows where.</p>
        </div>
        <Devices />
      </section>

      <section className={`wrap ${styles.section}`}>
        <div className={styles.head} data-reveal-each>
          <h2>It knows how{' '}<br />to reach you.</h2>
          <p>From a quiet note to an alarm that sounds even on silent. Clark picks what fits the moment.</p>
        </div>
        <Reports />
      </section>

      <section className={styles.section}>
        <div className={`wrap ${styles.head}`} data-reveal-each>
          <h2>It never drops{' '}<br />what you started.</h2>
          <p>Clark remembers what is still open, and stays with it to the end.</p>
        </div>
        <MemoryMap />
        <Task />
      </section>

      <section className={`wrap ${styles.section}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Agents that wake{' '}<br />themselves.</h2>
          <p>Put the agent you want on the work you want. It starts when there is something to do.</p>
        </div>
        <Day />
      </section>

      <section className={`wrap ${styles.section} ${styles.end}`}>
        <div className={styles.head} data-reveal-each>
          <h2>Bring Clark home.</h2>
          <p>It runs on your own Windows PC. Add your phone and watch when you like.</p>
          <Download />
        </div>
        <p className={styles.fine}>
          Needs a Windows 11 PC with virtualization on, an account on this site with an authenticator app, and a Claude, ChatGPT or Gemini account or a local model. That is enough to use Clark on that PC. Phones, watches, other computers and Google accounts also need an invitation, because they reach your PC through a service I run. The watch is added from the phone.
          Most actions do not wait for your approval unless you list them. You can stop everything from any of your devices.
          Clark keeps its data in a database you run; what it needs for an answer goes to the model you choose. Screens are drawn with example data.
          Clark is copyright 2027 Aston4215 and source-available for noncommercial use, under the <a className="link" href={`${clark.repo}/blob/main/LICENSE.md`}>PolyForm Noncommercial License 1.0.0</a>.
        </p>
      </section>
    </div>
  )
}
