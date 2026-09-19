import { Link } from 'react-router-dom'

import Container from '../ui/Container'

const COLUMNS = [
  {
    title: 'Places',
    links: [
      { to: '/map', label: 'Map' },
      { to: '/places', label: 'Browse by state' },
      { to: '/add-review', label: 'Add a review' },
    ],
  },
  {
    title: 'NeuroMaps',
    links: [
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
      { to: '/feedback', label: 'Feedback' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/sign-in', label: 'Sign in' },
      { to: '/sign-up', label: 'Create an account' },
      { to: '/account', label: 'My account' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-ink-100">
      <Container className="py-12">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-6">
            <img src="/logo-full.png" alt="NeuroMaps" className="h-10 w-auto" width={1075} height={351} />
            <p className="mt-4 max-w-sm text-sm">
              Reviews describe real family visits. A place can feel different depending on the time of day and who is
              working. This is not medical advice.
            </p>
          </div>
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="lg:col-span-2">
              <h2 className="text-sm">{title}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="text-ink-700 no-underline hover:underline">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-ink-100 pt-6 text-sm sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} NeuroMaps, a Social Innovation project at The Bishop's School</p>
          <div className="flex gap-6">
            <Link to="/terms" className="text-ink-700 no-underline hover:underline">Terms</Link>
            <Link to="/privacy" className="text-ink-700 no-underline hover:underline">Privacy</Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}
