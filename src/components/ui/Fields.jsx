export function TextField({ className = '', ...props }) {
  return <input className={`field ${className}`.trim()} {...props} />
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
