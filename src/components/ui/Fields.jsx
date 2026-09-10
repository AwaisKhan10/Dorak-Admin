import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function TextField({ className = '', type = 'text', ...props }) {
  if (type === 'password') {
    return <PasswordField className={className} {...props} />
  }
  return <input type={type} className={`field ${className}`.trim()} {...props} />
}

function PasswordField({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)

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
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
      </button>
    </div>
  )
}

export function TextArea({ className = '', ...props }) {
  return <textarea className={`field field-area ${className}`.trim()} {...props} />
}

export function SelectField({ children, className = '', ...props }) {
  return (
    <select className={`field field-select ${className}`.trim()} {...props}>
      {children}
    </select>
  )
}
