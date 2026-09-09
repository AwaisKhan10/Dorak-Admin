export function FilterPills({ options, value, onChange }) {
  return (
    <div className="filter-pills">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? 'pill is-selected' : 'pill'}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
