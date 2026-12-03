import { useLocale } from '@/i18n/locale'

export function FilterPills({ options, value, onChange }) {
  const { t } = useLocale()
  return (
    <div className="filter-pills">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? 'pill is-selected' : 'pill'}
          onClick={() => onChange(option)}
        >
          {t(option)}
        </button>
      ))}
    </div>
  )
}
