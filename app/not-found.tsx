import Link from 'next/link'
import FixCase from './FixCase'

export default function NotFound() {
  return (
    <div className="wrap page">
      <FixCase />
      <h1 className="title">Page not found</h1>
      <Link className="btn" href="/">Go to home</Link>
    </div>
  )
}
