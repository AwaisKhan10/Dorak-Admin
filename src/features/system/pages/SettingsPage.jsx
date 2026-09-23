import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { Shimmer, StatCardsShimmer } from '@/components/ui/Shimmer'
import { IntegrationsPanel } from '@/features/system/components/IntegrationsPanel'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'

const tabs = ['App Settings', 'Session Defaults', 'Legal & Links', 'Integrations']
const modeNames = ['Dorak', 'True or False', 'Multiple Choice', 'Punishment', 'Situations', 'Golden Question']

export function SettingsPage() {
  const { settings, updateSettings, isLoaded } = useContent()
  const [tab, setTab] = useState('App Settings')
  const [draft, setDraft] = useState(settings)
  const [saving, persist] = usePersist()
  const settingsReady = isLoaded('settings')

  useEffect(() => {
    setDraft(settings)
  }, [settings])

  async function save() {
    await persist(
      () => updateSettings(draft),
      undefined,
      { successMessage: 'Settings saved successfully' },
    )
  }

  function setMode(name, on) {
    setDraft({ ...draft, modes: { ...draft.modes, [name]: on } })
  }

  function scrollTo(id) {
    setTab(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (!settingsReady) {
    return (
      <div className="page settings-page" aria-busy="true" aria-label="Loading settings">
        <div className="settings-tabs" style={{ marginBottom: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Shimmer className="shimmer-pill" />
          <Shimmer className="shimmer-pill" />
          <Shimmer className="shimmer-pill" />
          <Shimmer className="shimmer-pill" />
        </div>
        <StatCardsShimmer count={2} />
        <div className="card shimmer-card" style={{ padding: 18, marginTop: 16 }}>
          <Shimmer className="shimmer-line shimmer-w-40 shimmer-lg" style={{ marginBottom: 14 }} />
          <Shimmer className="shimmer-line shimmer-w-70" style={{ marginBottom: 10 }} />
          <Shimmer className="shimmer-line shimmer-w-50" style={{ marginBottom: 10 }} />
          <Shimmer className="shimmer-line shimmer-w-60" />
        </div>
      </div>
    )
  }

  return (
    <div className="page settings-page">
      <div className="settings-tabs">
        {tabs.map((item) => (
          <button key={item} type="button" className={tab === item ? 'settings-tab is-on' : 'settings-tab'} onClick={() => scrollTo(item)}>
            {item}
          </button>
        ))}
      </div>

      <section id="App Settings">
        <h3>Default App Language</h3>
        <SelectField value={draft.language} onChange={(event) => setDraft({ ...draft, language: event.target.value })}>
          <option>Arabic</option>
          <option>English</option>
        </SelectField>
      </section>

      <section id="Session Defaults" className="stack">
        <h3>Session Defaults</h3>
        <SelectField value={draft.sessionLanguage} onChange={(event) => setDraft({ ...draft, sessionLanguage: event.target.value })}>
          <option>Arabic</option>
          <option>English</option>
        </SelectField>
        <div className="form-grid">
          <div>
            <label className="field-label">Team 1 Timer (seconds)</label>
            <TextField value={draft.team1Timer} onChange={(event) => setDraft({ ...draft, team1Timer: event.target.value })} />
          </div>
          <div>
            <label className="field-label">Team 2 Timer (seconds)</label>
            <TextField value={draft.team2Timer} onChange={(event) => setDraft({ ...draft, team2Timer: event.target.value })} />
          </div>
        </div>
        <h3>Default Active Game Modes</h3>
        {modeNames.map((name) => (
          <Toggle key={name} checked={Boolean(draft.modes?.[name])} onChange={(on) => setMode(name, on)} label={name} />
        ))}
      </section>

      <section id="Legal & Links" className="stack">
        <h3>Legal & Links</h3>
        <label className="field-label">Privacy Policy URL</label>
        <TextField placeholder="Link" value={draft.privacy} onChange={(event) => setDraft({ ...draft, privacy: event.target.value })} />
        <label className="field-label">Terms & Conditions URL</label>
        <TextField placeholder="Link" value={draft.terms} onChange={(event) => setDraft({ ...draft, terms: event.target.value })} />
        <label className="field-label">Twitter / X</label>
        <TextField placeholder="Link" value={draft.twitter} onChange={(event) => setDraft({ ...draft, twitter: event.target.value })} />
        <label className="field-label">Instagram</label>
        <TextField placeholder="Link" value={draft.instagram} onChange={(event) => setDraft({ ...draft, instagram: event.target.value })} />
      </section>

      <IntegrationsPanel />

      <div className="form-actions">
        <Button variant="ghost" onClick={() => setDraft(settings)} disabled={saving}>Cancel</Button>
        <Button onClick={save} loading={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  )
}
