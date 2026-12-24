import { ChevronDown, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../lib/cn'
import { ButtonLink } from '../ui/Button'
import Container from '../ui/Container'

const NAV_ITEMS = [
  { to: '/map', label: 'Map' },
  { to: '/places', label: 'Browse by state' },
  { to: '/about', label: 'About' },
  { to: '/feedback', label: 'Feedback' },
]

/** Desktop link: the current page is marked by a bar on the header's bottom edge. */
function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn(
          'flex h-16 items-center border-b-2 border-t-2 border-t-transparent text-ink-900 no-underline',
          isActive ? 'border-b-brand-700 font-semibold' : 'border-b-transparent hover:border-b-ink-200',
        )
      }
    >
      {label}
    </NavLink>
  )
}

function getInitials(displayName: string | null | undefined, email: string | null | undefined) {
  const name = displayName ?? email ?? 'U'
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function UserMenu() {
  const { user, profile, signOut, loading } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [open])

  if (loading) {
    return <div className="h-9 w-9 rounded-full bg-mist-100" aria-hidden="true" />
  }

  if (!user) {
    return (
      <Link to="/sign-in" className="text-ink-900 no-underline hover:underline">
        Sign in
      </Link>
    )
  }

  const initials = getInitials(profile?.display_name, user.email)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-md"
        aria-label="Account menu"
        aria-expanded={open}
      >
        <span className="flex h-9 w-9 select-none items-center justify-center rounded-full bg-mist-200 text-sm font-semibold text-ink-900">
          {initials}
        </span>
        <ChevronDown
          className={cn('h-4 w-4 text-ink-600 transition-transform motion-reduce:transition-none', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-lg bg-white shadow-float">
          <div className="border-b border-ink-100 px-4 py-3">
            <p className="truncate font-semibold text-ink-900">{profile?.display_name ?? 'My Account'}</p>
            <p className="truncate text-sm text-ink-600">{user.email}</p>
          </div>
          <div className="py-2">
            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-ink-900 no-underline hover:bg-mist-50"
            >
              My account
            </Link>
          </div>
          <div className="border-t border-ink-100 py-2">
            <button
              type="button"
              onClick={async () => {
                setOpen(false)
                await signOut()
              }}
              className="block w-full px-4 py-2 text-left text-ink-900 hover:bg-mist-50"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function MobileNavButton({
  open,
  setOpen,
  mobileNavId,
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  mobileNavId: string
}) {
  return (
    <button
      type="button"
      className="-mr-3 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-900 md:hidden"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      aria-controls={mobileNavId}
      onClick={() => setOpen((v) => !v)}
    >
      {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
    </button>
  )
}

function MobileNavPanel({
  open,
  mobileNavId,
  user,
  signOut,
  close,
}: {
  open: boolean
  mobileNavId: string
  user: ReturnType<typeof useAuth>['user']
  signOut: () => Promise<void>
  close: () => void
}) {
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const previousDocumentOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    function keyHandler(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }

    document.addEventListener('keydown', keyHandler)
    return () => {
      document.body.style.overflow = previousOverflow
      document.documentElement.style.overflow = previousDocumentOverflow
      document.removeEventListener('keydown', keyHandler)
    }
  }, [open, close])

  const itemClassName =
    'flex h-14 w-full items-center border-b border-ink-100 text-left text-lg text-ink-900 no-underline aria-[current=page]:font-semibold'

  return (
    <div
      id={mobileNavId}
      className={cn(
        'fixed inset-x-0 bottom-0 top-16 z-[60] overflow-y-auto overscroll-contain bg-white md:hidden',
        open ? 'block' : 'hidden',
      )}
    >
      <Container className="pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <nav aria-label="Mobile primary">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink key={to} to={to} onClick={close} className={itemClassName}>{label}</NavLink>
          ))}
          {user ? (
            <>
              <NavLink to="/account" onClick={close} className={itemClassName}>My account</NavLink>
              <button
                type="button"
                onClick={async () => {
                  close()
                  await signOut()
                }}
                className={itemClassName}
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/sign-in" onClick={close} className={itemClassName}>Sign in</NavLink>
          )}
          <ButtonLink to="/add-review" onClick={close} className="mt-6 w-full">Add a review</ButtonLink>
        </nav>
      </Container>
    </div>
  )
}

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const mobileNavId = useId()
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), [])

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-ink-100 bg-white">
        <Container className="flex h-16 items-center justify-between gap-8">
          <Link to="/" onClick={closeMobileNav} className="shrink-0 rounded-md" aria-label="NeuroMaps home">
            <img src="/logo-full.png" alt="NeuroMaps" className="h-10 w-auto" width={1075} height={351} loading="eager" />
          </Link>

          <nav aria-label="Primary" className="-mb-px hidden flex-1 items-center gap-6 md:flex lg:gap-8">
            {NAV_ITEMS.map((item) => <NavItem key={item.to} {...item} />)}
          </nav>

          <div className="hidden items-center gap-6 md:flex">
            <UserMenu />
            <ButtonLink to="/add-review" size="sm">Add a review</ButtonLink>
          </div>

          <MobileNavButton open={mobileNavOpen} setOpen={setMobileNavOpen} mobileNavId={mobileNavId} />
        </Container>
      </header>
      <MobileNavPanel
        open={mobileNavOpen}
        mobileNavId={mobileNavId}
        user={user}
        signOut={signOut}
        close={closeMobileNav}
      />
    </>
  )
}
