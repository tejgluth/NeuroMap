import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import NarrowPage from '../../components/ui/NarrowPage'
import Notice from '../../components/ui/Notice'
import { controlClass } from '../../components/ui/controlClass'

export default function SignInPage() {
  const { user, loading: authLoading, signIn } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/account', { replace: true })
    }
  }, [authLoading, user, navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await signIn(email.trim(), password)
    setLoading(false)
    if (error) {
      setError(error)
    } else {
      const returnTo = searchParams.get('returnTo')
      const dest = returnTo && returnTo.startsWith('/') ? returnTo : '/account'
      navigate(dest, { replace: true })
    }
  }

  return (
    <NarrowPage
      title="Sign in"
      intro={<p>Sign in to save places and write reviews.</p>}
      footer={<p>New to NeuroMaps? <Link to="/sign-up">Create an account</Link></p>}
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
        <Field label="Password" hint={<Link to="/forgot-password">Forgot your password?</Link>}>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={controlClass}
          />
        </Field>
        <Button type="submit" disabled={loading || !email || !password} className="w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </NarrowPage>
  )
}
