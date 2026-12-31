import { profile } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import styles from './privacy.module.css'

export const metadata = pageMeta('/privacy', 'Privacy Policy', 'How aston4215.com and its projects, including Clark, collect, use and store your data, including Google account data, and the choices you have.')

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="link" href={href}>{children}</a>

// Clark's part was read from the Clark repository at version 1.0.0. Check it again when Clark handles data differently.
const sections: { id: string; heading: string; body: React.ReactNode }[] = [
  { id: 'scope', heading: 'What this covers', body: (
    <>
      <p>This policy covers aston4215.com and every project published on it, including Clark. Tae-Yoon Kim (“I”) runs them.</p>
      <p>Visiting, your account and connected projects apply to everyone. Clark has a section of its own, because it handles more.</p>
    </>
  ) },
  { id: 'visiting', heading: 'Visiting the site', body: (
    <>
      <p>You can read every public page without an account. The site shows no advertising.</p>
      <p>GitHub Pages hosts the site and Cloudflare delivers it. Both receive your IP address and browser details to do so. Cloudflare also measures page views and loading times.</p>
    </>
  ) },
  { id: 'account', heading: 'Your account', body: (
    <>
      <p>If you create an account, these are stored:</p>
      <ul>
        <li>your email address, and your password as a hash that cannot be read back;</li>
        <li>your name and phone number, if you add them on My page;</li>
        <li>your Google account’s ID, email address, name and picture, if you sign in with or connect Google;</li>
        <li>when you signed in, from which IP address and with which browser.</li>
      </ul>
      <p>They are used to sign you in, to send you confirmation and password emails, and to keep accounts safe. Supabase stores them for me. Your browser keeps you signed in with its own storage until you sign out.</p>
    </>
  ) },
  { id: 'projects', heading: 'Connected projects', body: (
    <p>A project receives your account details only after you choose Allow. It then gets your account ID, your email address and the profile details you saved, which can include your name, phone number and picture. It never gets your password.</p>
  ) },
  { id: 'clark', heading: 'Clark', body: (
    <>
      <p>Clark is a personal assistant that each of its users runs on their own computer. You sign in to it with your account on this site. Anyone can use it on one computer. Connecting a phone, a watch, another computer or a Google account needs an invitation. One person’s Clark has no access to another’s.</p>

      <h3>Google data Clark accesses</h3>
      <p>With the account holder’s consent, Clark reads, sends and labels Gmail messages, reads and changes Google Calendar events and Google Drive files, and receives Gmail change notifications through Google Cloud Pub/Sub.</p>

      <h3>How Clark uses it</h3>
      <p>Clark uses this data only to carry out the account holder’s own requests and automations. To do so, the content of messages, events and files may be processed by the AI model that runs the request, on the account holder’s computer or through the AI provider they set up in Clark. The data is not sold and not used for advertising. It goes to no one else, except where the account holder asks for it, such as by sending an email or connecting an app.</p>
      <p>Clark’s use and transfer of information received from Google APIs adheres to the <Out href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including the Limited Use requirements.</p>

      <h3>Where Clark keeps data</h3>
      <p>Clark keeps its data on the computer of the person who runs it, or in a database that person sets up. Google access tokens stay in the computer’s credential store. Disconnecting an account in Clark, or removing Clark at <Out href="https://myaccount.google.com/permissions">Google Account permissions</Out>, stops all further access.</p>

      <h3>Apps connected to Clark</h3>
      <p>An app that the user allows can read what their Clark remembers and add to it. The user can change what it may do, or remove it, on Clark’s Memory page.</p>

      <h3>Connections between devices</h3>
      <p>For people who are invited, a phone or another computer reaches their Clark through my Cloudflare account, and phone notifications are sent through my Firebase project. Cloudflare decrypts this traffic to pass it on, so I could technically see it; the service keeps no record of it. Keys and passwords entered in the app are encrypted separately. A notification carries only identifiers and counts, no message text.</p>
    </>
  ) },
  { id: 'sharing', heading: 'Who else handles data', body: (
    <p>I do not sell your data. The services named here handle it to run the site and its projects: GitHub, Cloudflare, Supabase and Google. They may do so outside your country.</p>
  ) },
  { id: 'choices', heading: 'Your choices', body: (
    <p>You can change your name, phone number and password on My page, and delete your account there. Account details are kept until then. A project you connected may keep what it already received. To get a copy of your data or correct it, write to the address below.</p>
  ) },
  { id: 'contact', heading: 'Contact', body: (
    <>
      <p><Out href={`mailto:${profile.generalEmail}`}>{profile.generalEmail}</Out></p>
      <p>When this policy changes, the new version appears here with a new date.</p>
    </>
  ) },
]

export default function PrivacyPage() {
  return (
    <div className="wrap page">
      <div className={styles.head}>
        <h1 className="title">Privacy Policy</h1>
        <p className="soft">Last updated <time dateTime="2026-12-31">December 31, 2026</time></p>
      </div>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className={`columns ${styles.section}`}>
          <h2 className="heading">{s.heading}</h2>
          <div className={styles.body}>{s.body}</div>
        </section>
      ))}
    </div>
  )
}
