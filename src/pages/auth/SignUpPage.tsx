import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Button, ButtonLink } from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import NarrowPage from '../../components/ui/NarrowPage'
import Notice from '../../components/ui/Notice'
import { controlClass } from '../../components/ui/controlClass'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpPage() {
  const { user, loading: authLoading, signUp } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/account', { replace: true })
    }
  }, [authLoading, user, navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const { error } = await signUp(email.trim(), password, displayName.trim())
    setLoading(false)

    if (error) {
      setError(error)
    } else {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <NarrowPage
        title="Check your email"
        intro={
          <>
            <p>
              If <strong className="text-ink-900">{email.trim()}</strong> needs confirming, we've sent a link to activate
              your account. Look in your spam folder too.
            </p>
            <p>Already registered? You won't get a new email. Sign in with your existing password.</p>
          </>
        }
        footer={<p>Forgot your password? <Link to="/forgot-password">Reset it</Link></p>}
      >
        <ButtonLink to="/sign-in">Go to sign in</ButtonLink>
      </NarrowPage>
    )
  }

  return (
    <NarrowPage
      title="Create an account"
      intro={<p>You need an account to save places and write reviews.</p>}
      footer={<p>Already have an account? <Link to="/sign-in">Sign in</Link></p>}
    >
      {error && <Notice tone="error" className="mb-6">{error}</Notice>}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Field label="Display name" optional hint="Shown on your reviews. You can change it later.">
          <input
            type="text"
            autoComplete="name"
            maxLength={80}
            placeholder="Maya's mom"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field label="Password" hint="At least 8 characters.">
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field label="Confirm password">
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Button type="submit" disabled={loading || !email || !password || !confirm} className="w-full">
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </NarrowPage>
  )
}
