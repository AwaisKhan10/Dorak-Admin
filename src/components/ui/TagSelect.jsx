import { useState } from 'react'
import { X } from 'lucide-react'
import { TextField } from '@/components/ui/Fields'
import { useLocale } from '@/i18n/locale'

export function TagSelect({ placeholder, options, value, onChange }) {
  const [query, setQuery] = useState('')
  const { t } = useLocale()

  function add(tag) {
    if (!tag || value.includes(tag)) return
    onChange([...value, tag])
    setQuery('')
  }

  const matches = options.filter(
    (option) => option.toLowerCase().includes(query.toLowerCase()) && !value.includes(option),
  )

  return (
    <div className="tag-select">
      <TextField
        placeholder={placeholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add(query.trim() || matches[0])
          }
        }}
      />
      {query && matches.length ? (
        <div className="tag-suggest">
          {matches.map((option) => (
            <button key={option} type="button" onClick={() => add(option)}>
              {option}
            </button>
          ))}
        </div>
      ) : null}
      {value.length ? (
        <div className="tag-row">
          {value.map((tag) => (
            <span key={tag} className="tag">
              {tag}
              <button type="button" onClick={() => onChange(value.filter((item) => item !== tag))} aria-label={t('Remove')}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}
