import { useNavigate } from 'react-router-dom'
import { AuthBackButton, AuthLayout, AuthMark } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { paths } from '@/app/router/paths'
import { useLocale } from '@/i18n/locale'

export function CheckEmailPage() {
  const navigate = useNavigate()
  const { t } = useLocale()

  return (
    <AuthLayout
      footer={<AuthBackButton onClick={() => navigate(paths.resetPassword)}>Back</AuthBackButton>}
    >
      <div className="auth-form">
        <AuthMark />
        <h1>{t('Check Your Email')}</h1>
        <p className="auth-copy">
          {t("If an account exists with that email, you'll receive a password reset link shortly.")}
        </p>
        <Button className="btn-pill" onClick={() => navigate(paths.login)}>
          Back to Sign in
        </Button>
      </div>
    </AuthLayout>
  )
}
