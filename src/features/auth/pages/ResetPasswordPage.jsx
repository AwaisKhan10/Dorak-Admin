import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthBackButton, AuthLayout, AuthMark } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Fields'
import { paths } from '@/app/router/paths'
import { confirmResetPassword, resetPasswordRequest } from '@/features/auth/api/authApi'
import { useLocale } from '@/i18n/locale'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token')
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (token) {
        await confirmResetPassword({ token, password })
        navigate(paths.login, { replace: true })
        return
      }
      await resetPasswordRequest(email)
      sessionStorage.setItem('dorak_reset_email', email)
      navigate(paths.checkEmail)
    } catch (err) {
      setError(err.message || t('Unable to send reset email'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      footer={<AuthBackButton onClick={() => navigate(paths.login)}>Back</AuthBackButton>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthMark />
        <h1>{t(token ? 'Set a new password' : 'Reset Password')}</h1>
        {token ? (
          <TextField
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        ) : (
          <TextField
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        )}
        {error ? <p className="form-error">{error}</p> : null}
        <Button type="submit" className="btn-pill" disabled={loading}>
          {loading ? 'Please wait...' : token ? 'Update password' : 'Send Reset Link'}
        </Button>
      </form>
    </AuthLayout>
  )
}
