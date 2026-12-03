import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useLocale } from '@/i18n/locale'

export function TextField({ className = '', type = 'text', placeholder, ...props }) {
  const { t } = useLocale()
  const resolvedPlaceholder = placeholder != null ? t(placeholder) : placeholder
  if (type === 'password') {
    return <PasswordField className={className} placeholder={resolvedPlaceholder} {...props} />
  }
  return <input type={type} className={`field ${className}`.trim()} placeholder={resolvedPlaceholder} {...props} />
}

function PasswordField({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)
  const { t } = useLocale()

  return (
    <div className="field-password">
      <input
        type={visible ? 'text' : 'password'}
        className={`field ${className}`.trim()}
        {...props}
      />
      <button
        type="button"
        className="field-password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? t('Hide password') : t('Show password')}
        title={visible ? t('Hide password') : t('Show password')}
      >
        {visible ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
      </button>
    </div>
  )
}

export function TextArea({ className = '', placeholder, ...props }) {
  const { t } = useLocale()
  return (
    <textarea
      className={`field field-area ${className}`.trim()}
      placeholder={placeholder != null ? t(placeholder) : placeholder}
      {...props}
    />
  )
}

export function SelectField({ children, className = '', ...props }) {
  return (
    <select className={`field field-select ${className}`.trim()} {...props}>
      {children}
    </select>
  )
}

/** Keeps English value for form logic; shows translated label. */
export function Option({ value, children, ...props }) {
  const { t } = useLocale()
  const label = children ?? value
  const resolvedValue = value ?? (typeof label === 'string' ? label : undefined)
  return (
    <option value={resolvedValue} {...props}>
      {typeof label === 'string' ? t(label) : label}
    </option>
  )
}
