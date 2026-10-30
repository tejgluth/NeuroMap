import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Button, ButtonLink } from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import NarrowPage from '../../components/ui/NarrowPage'
import Notice from '../../components/ui/Notice'
import { controlClass } from '../../components/ui/controlClass'

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await sendPasswordReset(email.trim())
    setLoading(false)
    if (error) {
      setError(error)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <NarrowPage
        title="Check your email"
        intro={
          <p>
            If there is an account for <strong className="text-ink-900">{email}</strong>, we've sent a link to reset the
            password. It works for 1 hour. If you don't see it, look in your spam folder.
          </p>
        }
      >
        <ButtonLink to="/sign-in">Go to sign in</ButtonLink>
      </NarrowPage>
    )
  }

  return (
    <NarrowPage
      title="Reset your password"
      intro={<p>Enter your email and we'll send you a reset link.</p>}
      footer={<p>Remembered it? <Link to="/sign-in">Sign in</Link></p>}
    >
      {error && <Notice tone="error" className="mb-6">{error}</Notice>}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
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
        <Button type="submit" disabled={loading || !email} className="w-full">
          {loading ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </NarrowPage>
  )
}
