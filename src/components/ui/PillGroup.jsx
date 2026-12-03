import { useLocale } from '@/i18n/locale'

export function PillGroup({ options, value, onChange }) {
  const { t } = useLocale()
  return (
    <div className="pill-group">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? 'choice-pill is-on' : 'choice-pill'}
          onClick={() => onChange(option)}
        >
          {t(option)}
        </button>
      ))}
    </div>
  )
}
