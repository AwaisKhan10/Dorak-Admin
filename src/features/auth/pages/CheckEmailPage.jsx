import { useNavigate } from 'react-router-dom'
import { AuthBackButton, AuthLayout, AuthMark } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { paths } from '@/app/router/paths'

export function CheckEmailPage() {
  const navigate = useNavigate()

  return (
    <AuthLayout
      footer={<AuthBackButton onClick={() => navigate(paths.resetPassword)}>Back</AuthBackButton>}
    >
      <div className="auth-form">
        <AuthMark />
        <h1>Check Your Email</h1>
        <p className="auth-copy">
          If an account exists with that email, you'll receive a password reset link shortly.
        </p>
        <Button className="btn-pill" onClick={() => navigate(paths.login)}>
          Back to Sign in
        </Button>
      </div>
    </AuthLayout>
  )
}
