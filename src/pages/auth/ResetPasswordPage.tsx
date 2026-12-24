import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import NarrowPage from '../../components/ui/NarrowPage'
import Notice from '../../components/ui/Notice'
import { controlClass } from '../../components/ui/controlClass'

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()

  const [ready, setReady] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Supabase fires PASSWORD_RECOVERY when the user arrives via a reset link.
  // detectSessionInUrl:true (set on the client) parses the hash and sets up the session.
  useEffect(() => {
    let cancelled = false

    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data.session) setReady(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
      }
    })
    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const { error } = await updatePassword(password)
    setLoading(false)

    if (error) {
      setError(error)
    } else {
      setSuccess(true)
      setTimeout(() => navigate('/account', { replace: true }), 2500)
    }
  }

  if (success) {
    return <NarrowPage title="Password changed" intro={<p role="status">Taking you to your account…</p>} />
  }

  if (!ready) {
    return (
      <NarrowPage
        title="Checking your reset link"
        intro={
          <p>
            If nothing happens, the link may have expired. <Link to="/forgot-password">Request a new one</Link>.
          </p>
        }
      />
    )
  }

  return (
    <NarrowPage title="Choose a new password">
      {error && <Notice tone="error" className="mb-6">{error}</Notice>}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Field label="New password" hint="At least 8 characters.">
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field label="Confirm new password">
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Button type="submit" disabled={loading || !password || !confirm} className="w-full">
          {loading ? 'Saving…' : 'Save new password'}
        </Button>
      </form>
    </NarrowPage>
  )
}
