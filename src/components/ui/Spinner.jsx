export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="loader-block">
      <span className="spinner" aria-hidden="true" />
      {label ? <p>{label}</p> : null}
    </div>
  )
}

export function InlineSpinner() {
  return <span className="spinner spinner-sm" aria-hidden="true" />
}
