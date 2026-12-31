import type { Viewport } from 'next'
import { clark } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import Tabs from '../Tabs'
import { Architecture, Event, Gates, MemorySearch, ScreenLoop, SearchScores, VoiceTimes } from './figures'
import styles from './docs.module.css'

export const metadata = pageMeta('/projects/clark/docs', 'How Clark works', 'How Clark, a personal assistant that runs on its owner’s PC, is built: architecture, permissions and safety, measured results and known limits.')
export const viewport: Viewport = { themeColor: '#000000' }

// Read from the Clark repository at version 1.0.0: docs/architecture.md, docs/security.md and docs/decisions.md.
// The measurements are in its git history: `git show b116bcf2:docs/research/memory-eval.md` and `voice-latency.md`.
// Check both again when the version changes. A number stands here only with its date and how it was measured.

/** nDCG@10 over all questions and over the 50 that need two or more memories, recall@10, and the median time of a search. */
const search = [
  ['Earlier prototype', '0.484', '0.202', '0.607', '180 ms'],
  ['Words and vectors', '0.571', '0.229', '0.735', '90 ms'],
  ['With the graph', '0.558', '0.411', '0.728', '119 ms'],
  ['With the reranker', '0.756', '0.330', '0.800', '884 ms'],
  ['With both, as in Clark', '0.760', '0.411', '0.808', '813 ms'],
]

/** Median and 90th percentile, from the end of the question to the first sound of the answer. */
const voice = [
  ['Cloud', 'Cloud', '2.6 s', '3.0 s'],
  ['Cloud', 'Local', '2.9 s', '3.1 s'],
  ['Local', 'Cloud', '2.9 s', '3.3 s'],
  ['Local', 'Local', '3.1 s', '3.2 s'],
]

/** A file in Clark's public repository. */
const Source = ({ path, children }: { path: string; children: React.ReactNode }) => <a className="link" href={`${clark.repo}/blob/main/${path}`}>{children}</a>

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <details className={styles.numbers}>
      <summary>All numbers: {caption}</summary>
      <div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...rest]) => <tr key={first + rest[0]}><th scope="row">{first}</th>{rest.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
      </div>
    </details>
  )
}

const sections: { id: string; heading: string; body: React.ReactNode }[] = [
  { id: 'idea', heading: 'The idea', body: (
    <>
      <p>Most assistants end with the conversation. Clark is built for work that outlasts it: a reply that comes on Friday, a bill that arrives at night, a task that needs both the PC and the phone.</p>
      <p>That takes three things. The state of the work has to survive a crash. An agent has to start without being asked. And it has to use apps that offer no API, through the screen, as a person does.</p>
      <p>Clark runs on one person’s Windows PC, for that person only.</p>
    </>
  ) },
  { id: 'architecture', heading: 'Architecture', body: (
    <>
      <Architecture />
      <p>The full list of processes, and how each checks who is calling, is in <Source path="docs/architecture.md">the architecture document</Source>.</p>
      <p>Devices reach the PC through a tunnel. Only the PC talks to the models, except for cloud speech, which a device reaches directly with a token that expires.</p>

      <h3>The database is the source of truth</h3>
      <p>Each agent is a process of its own. Agents hand work to each other as rows in Postgres, not as calls. A notification only wakes the reader, which then reads the rows, and reads them again every 30 seconds in case a notification was lost.</p>

      <h3>Agents that start themselves</h3>
      <p>A schedule, an email, a calendar change, a file or a webhook becomes an event, and the event becomes a task like any other. A crash along the way does not lose it.</p>
      <Event />

      <h3>Using a screen</h3>
      <p>Clark works on a screen in small steps, and looks again after each. One task holds a device at a time, and an agent can hold several devices at once.</p>
      <ScreenLoop />

      <h3>Memory</h3>
      <p>Memory holds only what is written to it on purpose. A search looks in four ways, because each can find what the others miss.</p>
      <MemorySearch />

      <h3>When something fails</h3>
      <p>A supervisor restarts a process that ends or hangs, and its task opens again. An action that was cut off is marked as one that may have happened. The agent is told so, and nothing repeats it blindly.</p>
    </>
  ) },
  { id: 'safety', heading: 'Permissions and safety', body: (
    <>
      <p>An assistant that can use your screen can also do harm with it. These are the controls, and what each one leaves open. <Source path="docs/security.md">The security document</Source> goes through every boundary.</p>
      <Gates />
      <dl className={styles.controls}>
        <div><dt>Permissions</dt><dd>Each agent is given its devices, accounts, folders and saved sign-ins by name. What is not given is refused. Memory is the exception: an agent can read and write it unless you limit that.</dd></div>
        <div><dt>Approval</dt><dd>A tool on an agent’s approval list waits for your answer, then runs at most once. Three of the ready-made agents start with sending mail on theirs. The agent you talk to starts with an empty list, so add what should wait. Single taps and clicks within a screen task are not asked about.</dd></div>
        <div><dt>Taking over</dt><dd>A red border shows that Clark controls a screen. If you are using the device, you get three seconds’ notice first. One key takes the device back and ends the task.</dd></div>
        <div><dt>Emergency stop</dt><dd>Any of your devices can stop everything. Device and browser control count the stop as on when they cannot read it.</dd></div>
        <div><dt>Passwords</dt><dd>Saved passwords stay in Windows Credential Manager. A model sees only their names. The value is filled in just before it is typed.</dd></div>
        <div><dt>Outside text</dt><dd>Emails, pages and files are marked as data, not instructions, before a model reads them. This lowers the risk of prompt injection. It does not remove it.</dd></div>
      </dl>
    </>
  ) },
  { id: 'evaluation', heading: 'Evaluation', body: (
    <>
      <p>Two parts have been measured, both on one PC and in December 2026. How often Clark completes a task on a screen has not.</p>

      <h3>Finding a memory</h3>
      <p>The test set has 2,000 made-up memories, 50 documents and 320 questions in Korean and English. The scores cover the 300 questions that have an answer.</p>
      <SearchScores />
      <Table caption="Memory search, December 9, 2026" head={['Method', 'nDCG@10', 'Multi-hop nDCG', 'Recall@10', 'Median time']} rows={search} />
      <p>The reranker brings most of the gain and most of the delay. The graph helps questions that join several memories, and makes no clear difference overall: +0.006 nDCG@10, with a 95% interval from −0.012 to 0.025. Later changes left the score at 0.761.</p>
      <p>Building that graph is the weak part. Of the relations a model extracted from 100 memories, about 5% matched the reference. The reference is sparse, so this understates the quality, but it is low.</p>

      <h3>Answering by voice</h3>
      <p>Ten short Korean questions were played into one phone, and timed from the end of the question to the first sound of the answer. Each row is ten trials with Claude Opus, run by <Source path="bench/voice_bench.py">this script</Source>.</p>
      <VoiceTimes />
      <Table caption="Voice answers, December 14, 2026" head={['Recognition', 'Speech', 'Median', '90th percentile']} rows={voice} />
      <p>About 1.6 seconds of each answer went to the model’s turn, and a smaller model was no faster. In 4 of all 80 trials the end of the question was noticed late, and the answer took 4.6 to 6.0 seconds. The test had no room noise and no natural pauses. Changes made since then have not been measured the same way.</p>

      <h3>Not measured yet</h3>
      <p><Source path="bench/device_bench.py">A benchmark of ten tasks</Source> on the PC and the phone is written, with checks that read the result back. It has no valid results yet, so this page makes no claim about success rates.</p>
    </>
  ) },
  { id: 'limits', heading: 'Known limits', body: (
    <ul className={styles.list}>
      <li><strong>Prompt injection is not solved.</strong> An agent that reads outside text and can also send or change things may be talked into it.</li>
      <li><strong>The browser does not ask.</strong> It is signed in as you, and submits a form without approval unless you require it.</li>
      <li><strong>A shell has no sandbox.</strong> An agent allowed to run commands can do whatever your Windows account can.</li>
      <li><strong>The processes are not isolated from each other.</strong> By default they share full access to the database, so a fault in one can reach all of it.</li>
      <li><strong>Remote traffic passes through my Cloudflare account.</strong> Passwords and keys typed in the app are encrypted separately. The rest, chat included, could technically be read there.</li>
      <li><strong>The evidence is narrow.</strong> One developer, one PC, one phone and made-up memories. There has been no user study.</li>
    </ul>
  ) },
  { id: 'authorship', heading: 'Who made what', body: (
    <>
      <p>Clark is a one-person project. This version was started in December 2026, after an earlier prototype. I set the requirements, chose between the designs and ran the tests on my own devices. The reasons are kept in <Source path="docs/decisions.md">a record of more than 200 decisions</Source>, with the options that were rejected.</p>
      <p>The code was written with Claude, which is credited as co-author on 1,827 of the first 1,871 commits.</p>
      <p>Clark trains no model of its own. It builds on Postgres and Supabase, Playwright, bge-m3 and bge-reranker-v2-m3 for memory, Whisper and Supertonic for local speech, and the models its user connects.</p>
    </>
  ) },
  { id: 'source', heading: 'Source code', body: (
    <>
      <p>All of Clark is on GitHub, at <a className="link" href={clark.repo}>office-aston4215/clark</a>: the processes on the PC, the Windows, Android and watch apps, the database migrations and the tests. <Source path="docs/install.md">The installation guide</Source> takes you to a first conversation, and <Source path="docs/development.md">the development guide</Source> to a checkout and its checks.</p>
      <p>Copyright 2027 Aston4215. Clark is source-available, under the <Source path="LICENSE.md">PolyForm Noncommercial License 1.0.0</Source>. You may read, run, change and share it for any noncommercial purpose, research included. Commercial use is not covered. Libraries and models keep their own licenses, listed in <Source path="NOTICE.md">the notices</Source>.</p>
    </>
  ) },
]

export default function ClarkDocsPage() {
  return (
    <div className="wrap page" data-theme="dark">
      <div className={styles.head}>
        <h1 className="title">How Clark works</h1>
        <p>Architecture, safety, evaluation and limits. Version {clark.version}, <a className="link" href={clark.repo}>source on GitHub</a>.</p>
      </div>
      <Tabs current="Docs" />
      <div className={`columns ${styles.docs}`}>
        <nav className={styles.toc} aria-label="On this page">
          {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.heading}</a>)}
        </nav>
        <div>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className={styles.section}>
              <h2 className="heading">{s.heading}</h2>
              <div className={styles.body}>{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
