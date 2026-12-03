import { useLocale } from '@/i18n/locale'

export function Toggle({ checked, onChange, label, tone = 'dark' }) {
  const { t } = useLocale()
  const onClass = checked ? `toggle-track is-on${tone === 'success' ? ' is-green' : ''}` : 'toggle-track'

  return (
    <label className="toggle">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={onClass}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-thumb" />
      </button>
      {label ? <span>{typeof label === 'string' ? t(label) : label}</span> : null}
    </label>
  )
}
