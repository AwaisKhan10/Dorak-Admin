export function PillGroup({ options, value, onChange }) {
  return (
    <div className="pill-group">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? 'choice-pill is-on' : 'choice-pill'}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
