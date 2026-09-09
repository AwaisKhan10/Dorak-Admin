import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout, AuthMark } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Fields'
import { useAuth } from '@/hooks/useAuth'
import { paths } from '@/app/router/paths'

export function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [form, setForm] = useState({ email: 'admin@dorak.local', password: '' })

  function update(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      await login(form)
      navigate(paths.dashboard, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in')
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthMark />
        <h1>Sign in to manage your platform</h1>
        <TextField
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={form.email}
          onChange={update}
          required
        />
        <TextField
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          value={form.password}
          onChange={update}
          required
        />
        <Link to={paths.resetPassword} className="auth-link">
          Forgot password?
        </Link>
        {error ? <p className="form-error">{error}</p> : null}
        <Button type="submit" className="btn-pill" disabled={loading}>
          {loading ? 'Signing in...' : 'Next'}
        </Button>
      </form>
    </AuthLayout>
  )
}
