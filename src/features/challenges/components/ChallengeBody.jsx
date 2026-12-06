import { useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { ChevronUp, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextArea, TextField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { Toggle } from '@/components/ui/Toggle'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { createId } from '@/features/content/data/store'

const contentTypes = ['Text', 'Image', 'Video', 'Audio']
const answerTypes = ['Text', 'Image', 'Video']
const gameModes = ['Standard Q&A', 'True or False', 'Multiple Choice', 'Situations']
const noWordTypes = ['Movie', 'Series', 'Play', 'Song']

export function emptyVariation(seed = {}) {
  return {
    id: createId('var'),
    name: 'Question 1',
    open: true,
    active: true,
    type: 'standard',
    content1Type: 'Text',
    content1: '',
    content2Type: 'Text',
    content2: '',
    answerType: 'Text',
    answer: '',
    answerSecondary: '',
    answerNote: '',
    options: ['', '', '', ''],
    supportedModes: ['Standard Q&A'],
    mode: 'Standard Q&A',
    ...seed,
  }
}

/** Build a new question card, inheriting mode locks from the first variation. */
export function seedVariation(variations = [], {
  name = '',
  lockContentType = '',
  lockAnswerType = '',
  hideModes = false,
} = {}) {
  const base = emptyVariation({
    name: String(name || '').trim() || `Question ${(variations?.length || 0) + 1}`,
    active: true,
    open: true,
  })
  if (lockContentType) base.content1Type = lockContentType
  if (lockAnswerType) base.answerType = lockAnswerType
  const seed = variations[0]
  if (hideModes && seed) {
    base.supportedModes = Array.isArray(seed.supportedModes) ? [...seed.supportedModes] : [seed.mode || 'Standard Q&A']
    base.mode = seed.mode || base.supportedModes[0]
    base.type = seed.type || 'standard'
    if (Array.isArray(seed.options)) base.options = ['', '', '', '']
    if (seed.answerType) base.answerType = seed.answerType
  }
  if (lockAnswerType) base.answerType = lockAnswerType
  return base
}

function toggleMode(modes, mode) {
  const list = Array.isArray(modes) ? [...modes] : []
  if (list.includes(mode)) {
    if (list.length === 1) return list
    return list.filter((item) => item !== mode)
  }
  return [...list, mode]
}

function ContentInput({ type, value, onChange, placeholder, rows = 3 }) {
  const kind = String(type || 'Text').toLowerCase()
  if (kind.includes('image')) {
    return <Dropzone value={value} onChange={onChange} accept="image/*" label="+ Drop image here or browse media library" />
  }
  if (kind.includes('video')) {
    return <Dropzone value={value} onChange={onChange} accept="video/*" label="+ Drop video here or browse media library" />
  }
  if (kind.includes('audio')) {
    return <Dropzone value={value} onChange={onChange} accept="audio/*" label="+ Drop audio here or browse media library" />
  }
  return (
    <TextArea
      rows={rows}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

export function VariationFields({
  variations,
  onChange,
  hideModes = false,
  lockContentType = '',
  lockAnswerType = '',
}) {
  const [selectedIds, setSelectedIds] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(false)

  function update(id, patch) {
    onChange(variations.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function updateOption(id, index, value) {
    const row = variations.find((item) => item.id === id)
    if (!row) return
    const options = Array.isArray(row.options) ? [...row.options] : ['', '', '', '']
    while (options.length < 4) options.push('')
    options[index] = value
    update(id, { options })
  }

  function makeVariation(name = '') {
    return seedVariation(variations, {
      name,
      lockContentType,
      lockAnswerType,
      hideModes,
    })
  }

  const allIds = variations.map((item) => item.id)
  const selectedSet = new Set(selectedIds)
  const allSelected = allIds.length > 0 && allIds.every((id) => selectedSet.has(id))
  const someSelected = selectedIds.length > 0

  function toggleOne(id) {
    setSelectedIds((prev) => (
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    ))
  }

  function toggleAll() {
    setSelectedIds(allSelected ? [] : allIds)
  }

  function confirmBulkDelete() {
    const keep = variations.filter((item) => !selectedSet.has(item.id))
    // Always keep at least one content item.
    onChange(keep.length ? keep : [makeVariation('Question 1')])
    setSelectedIds([])
    setConfirmDelete(false)
  }

  const playLabel = lockContentType === 'Image'
    ? 'Play image'
    : lockContentType === 'Video'
      ? 'Play video'
      : lockContentType === 'Audio'
        ? 'Play audio'
        : 'Content 1'
  const answerMediaHint = lockAnswerType
    ? 'Shown on Show Answer in the app (same idea as Spot circled answers).'
    : ''

  return (
    <section className="form-block">
      <div className="section-head">
        <div className="challenge-content-heading">
          <h3><Tx>Challenge content</Tx></h3>
          {variations.length > 1 ? (
            <label className="select-all-check">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} />
              <span>Select all</span>
            </label>
          ) : null}
        </div>
        <div className="icon-row challenge-add-actions">
          {someSelected ? (
            <Button type="button" variant="danger-ghost" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={16} /> Delete ({selectedIds.length})
            </Button>
          ) : null}
        </div>
      </div>
      {answerMediaHint ? <p className="field-hint">{answerMediaHint}</p> : null}
      {variations.map((item, index) => {
        const modes = Array.isArray(item.supportedModes) && item.supportedModes.length
          ? item.supportedModes
          : [item.mode || 'Standard Q&A']
        const showOptions = modes.includes('Multiple Choice')
        const answerType = lockAnswerType || item.answerType || 'Text'
        const content1Type = lockContentType || item.content1Type
        const answerIsImage = String(answerType).toLowerCase().includes('image')
        const answerIsVideo = String(answerType).toLowerCase().includes('video')
        const answerIsMedia = answerIsImage || answerIsVideo
        const itemName = String(item.name || '').trim() || `Question ${index + 1}`
        const isActive = item.active !== false
        const isChecked = selectedSet.has(item.id)
        return (
          <div key={item.id} className={isChecked ? 'variation-card is-selected' : 'variation-card'}>
            <div className="section-head">
              <label className="variation-select-label">
                {variations.length > 1 ? (
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOne(item.id)}
                  />
                ) : null}
                <strong>{itemName}</strong>
              </label>
              <div className="icon-row variation-card-actions">
                <Toggle
                  checked={isActive}
                  onChange={(active) => update(item.id, { active })}
                  label={isActive ? 'Active' : 'Inactive'}
                />
                <button type="button" className="icon-btn ghost" onClick={() => update(item.id, { open: !item.open })}>
                  <ChevronUp size={16} className={item.open ? '' : 'chevron'} />
                </button>
                {variations.length > 1 ? (
                  <button
                    type="button"
                    className="icon-btn ghost danger-icon"
                    onClick={() => {
                      setSelectedIds([item.id])
                      setConfirmDelete(true)
                    }}
                    aria-label={`Delete ${itemName}`}
                  >
                    <Trash2 size={16} />
                  </button>
                ) : null}
              </div>
            </div>
            {item.open ? (
              <>
                <div className="content-block">
                  <span className="field-label"><Tx>Question name</Tx></span>
                  <TextField
                    className="cream-field"
                    placeholder="e.g. Round opener, Easy Q1…"
                    value={item.name || ''}
                    onChange={(event) => update(item.id, { name: event.target.value })}
                  />
                </div>
                <div className="content-block">
                  <span className="field-label">{playLabel}</span>
                  {lockContentType ? (
                    <span className="status-badge is-active">{lockContentType}</span>
                  ) : (
                    <PillGroup options={contentTypes} value={item.content1Type} onChange={(next) => update(item.id, { content1Type: next })} />
                  )}
                  <ContentInput
                    type={content1Type}
                    value={item.content1}
                    onChange={(content1) => update(item.id, { content1 })}
                    placeholder="Enter the question or content shown to the player."
                  />
                </div>
                <div className="content-block">
                  <span className="field-label">
                    {lockContentType ? 'Question text' : 'Content 2'}{' '}
                    <small className="field-optional">(optional)</small>
                  </span>
                  {lockContentType ? (
                    <span className="status-badge is-active">Text</span>
                  ) : (
                    <PillGroup options={contentTypes} value={item.content2Type} onChange={(content2Type) => update(item.id, { content2Type })} />
                  )}
                  <ContentInput
                    type={lockContentType ? 'Text' : item.content2Type}
                    value={item.content2}
                    onChange={(content2) => update(item.id, {
                      content2,
                      ...(lockContentType ? { content2Type: 'Text' } : {}),
                    })}
                    placeholder={lockContentType
                      ? 'Question shown after Start challenge'
                      : 'Optional secondary content (hint, clip, image caption).'}
                    rows={2}
                  />
                </div>
                <div className="content-block">
                  <span className="field-label">
                    {answerIsImage ? 'Answer image' : answerIsVideo ? 'Answer video' : 'Answer'}
                  </span>
                  {lockAnswerType ? (
                    <span className="status-badge is-active">{lockAnswerType}</span>
                  ) : (
                    <PillGroup options={answerTypes} value={answerType} onChange={(next) => update(item.id, { answerType: next })} />
                  )}
                  <ContentInput
                    type={answerType}
                    value={item.answer}
                    onChange={(answer) => update(item.id, {
                      answer,
                      ...(lockAnswerType ? { answerType: lockAnswerType } : {}),
                    })}
                    placeholder={answerIsMedia ? `Upload the ${answerType.toLowerCase()} shown on Show Answer` : 'The correct answer'}
                    rows={2}
                  />
                </div>
                {answerIsMedia ? (
                  <>
                    {answerIsImage ? (
                      <>
                        <Label>Answer image 2 (optional)</Label>
                        <Dropzone
                          value={item.answerSecondary || ''}
                          onChange={(answerSecondary) => update(item.id, { answerSecondary })}
                          accept="image/*"
                          label="+ Drop answer image 2"
                        />
                      </>
                    ) : null}
                    <Label>Answer label (optional)</Label>
                    <TextField
                      className="cream-field"
                      placeholder={answerIsVideo ? 'e.g. Final frame / spoiler clip' : 'e.g. Correct scene'}
                      value={item.answerNote || ''}
                      onChange={(event) => update(item.id, { answerNote: event.target.value })}
                    />
                  </>
                ) : null}
                {showOptions ? (
                  <>
                    <Label>Multiple Choice Options</Label>
                    {(item.options || ['', '', '', '']).slice(0, 4).map((option, optionIndex) => (
                      <TextField
                        key={`${item.id}-opt-${optionIndex}`}
                        className="cream-field"
                        placeholder={`Option ${optionIndex + 1}`}
                        value={option}
                        onChange={(event) => updateOption(item.id, optionIndex, event.target.value)}
                      />
                    ))}
                  </>
                ) : null}
                {!hideModes ? (
                  <>
                    <Label>Supported Game Modes</Label>
                    <div className="pill-group">
                      {gameModes.map((mode) => {
                        const active = modes.includes(mode)
                        return (
                          <button
                            key={mode}
                            type="button"
                            className={active ? 'choice-pill is-on' : 'choice-pill'}
                            onClick={() => {
                              const next = toggleMode(modes, mode)
                              update(item.id, {
                                supportedModes: next,
                                mode: next[0],
                                type: next.some((m) => m.includes('True'))
                                  ? 'true_false'
                                  : next.some((m) => m.includes('Multiple'))
                                    ? 'multiple_choice'
                                    : next.some((m) => m.includes('Situation'))
                                      ? 'situations'
                                      : 'standard',
                              })
                            }}
                          >
                            {mode}
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        )
      })}

      <DeleteGameModal
        open={confirmDelete}
        gameName={selectedIds.length === 1 ? 'this item' : `${selectedIds.length} items`}
        title="Are you sure you want to delete?"
        message={
          selectedIds.length === 1
            ? 'This will remove the selected content item. This action cannot be undone.'
            : `This will remove ${selectedIds.length} selected content items. This action cannot be undone.`
        }
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={confirmBulkDelete}
      />
    </section>
  )
}

function RoundCard({ item, index, items, onPatch, onDelete, children }) {
  const itemName = String(item.name || '').trim() || `Question ${index + 1}`
  const isActive = item.active !== false
  return (
    <div className="variation-card">
      <div className="section-head">
        <strong>{itemName}</strong>
        <div className="icon-row variation-card-actions">
          <Toggle
            checked={isActive}
            onChange={(active) => onPatch({ active })}
            label={isActive ? 'Active' : 'Inactive'}
          />
          <button type="button" className="icon-btn ghost" onClick={() => onPatch({ open: !item.open })}>
            <ChevronUp size={16} className={item.open ? '' : 'chevron'} />
          </button>
          {items.length > 1 ? (
            <button type="button" className="icon-btn ghost danger-icon" onClick={onDelete} aria-label={`Delete ${itemName}`}>
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
      </div>
      {item.open !== false ? (
        <>
          <div className="content-block">
            <span className="field-label"><Tx>Question name</Tx></span>
            <TextField
              className="cream-field"
              placeholder="e.g. Easy opener, Round 2…"
              value={item.name || ''}
              onChange={(event) => onPatch({ name: event.target.value })}
            />
          </div>
          {children}
        </>
      ) : null}
    </div>
  )
}

export function emptyQrItem(seed = {}) {
  return {
    id: createId('qr'),
    name: 'Question 1',
    open: true,
    active: true,
    qrMode: 'Text',
    qrPrompt: '',
    qrAnswer: '',
    ...seed,
  }
}

export function emptyOrderingRound(seed = {}) {
  return {
    id: createId('ord'),
    name: 'Question 1',
    open: true,
    active: true,
    question: '',
    items: [
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
    ],
    ...seed,
  }
}

export function emptyCharacterItem(seed = {}) {
  return {
    id: createId('char'),
    name: 'Question 1',
    open: true,
    active: true,
    characterImage: null,
    characterName: '',
    ...seed,
  }
}

export function emptyHintsRound(seed = {}) {
  return {
    id: createId('hint'),
    name: 'Question 1',
    open: true,
    active: true,
    title: '',
    answer: '',
    hints: [
      { text: '', pts: 600 },
      { text: '', pts: 500 },
      { text: '', pts: 400 },
      { text: '', pts: 300 },
      { text: '', pts: 200 },
    ],
    ...seed,
  }
}

export function emptyNowordsItem(seed = {}) {
  return {
    id: createId('nw'),
    name: 'Question 1',
    open: true,
    active: true,
    title: '',
    answer: '',
    noWordsType: 'Movie',
    bannedWords: '',
    ...seed,
  }
}

export function emptyQuestionItem(seed = {}) {
  return {
    id: createId('q'),
    name: 'Question 1',
    open: true,
    active: true,
    prompt: '',
    answer: '',
    ...seed,
  }
}

export function QrFields({ form, update }) {
  const items = Array.isArray(form.qrItems) && form.qrItems.length
    ? form.qrItems
    : [emptyQrItem({ qrMode: form.qrMode || 'Text', qrPrompt: form.qrPrompt || '', qrAnswer: form.qrAnswer || '' })]

  function setItems(next) {
    update({ qrItems: next })
  }

  return (
    <section className="form-block">
      <div className="section-head">
        <h3><Tx>QR Content</Tx></h3>
      </div>
      {items.map((item, index) => (
        <RoundCard
          key={item.id}
          item={item}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === item.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.filter((row) => row.id !== item.id))}
        >
          <div className="section-head">
            <Label>Content type</Label>
            <PillGroup
              options={['Text', 'Image']}
              value={item.qrMode || 'Text'}
              onChange={(qrMode) => setItems(items.map((row) => (row.id === item.id ? { ...row, qrMode } : row)))}
            />
          </div>
          <Label>Word / Element to Draw</Label>
          <ContentInput
            type={item.qrMode || 'Text'}
            value={item.qrPrompt}
            onChange={(qrPrompt) => setItems(items.map((row) => (row.id === item.id ? { ...row, qrPrompt } : row)))}
            placeholder="Enter the question or content shown to the player."
          />
          <Label>Answer</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.qrAnswer}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, qrAnswer: event.target.value } : row)))}
          />
        </RoundCard>
      ))}
    </section>
  )
}

export function OrderingFields({ form, update }) {
  const items = Array.isArray(form.orderingRounds) && form.orderingRounds.length
    ? form.orderingRounds
    : [emptyOrderingRound({ question: form.question || '', items: form.items || emptyOrderingRound().items })]

  function setItems(next) {
    update({ orderingRounds: next })
  }

  return (
    <section className="form-block">
      {items.map((round, index) => (
        <RoundCard
          key={round.id}
          item={round}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === round.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.filter((row) => row.id !== round.id))}
        >
          <Label>Question</Label>
          <TextField
            className="cream-field"
            placeholder="e.g. Order these planets from closest to furthest from the sun."
            value={round.question}
            onChange={(event) => setItems(items.map((row) => (row.id === round.id ? { ...row, question: event.target.value } : row)))}
          />
          <div className="white-card">
            <div className="section-head">
              <h3><Tx>Items & Correct Order</Tx></h3>
              <button
                type="button"
                className="text-link"
                onClick={() => setItems(items.map((row) => (
                  row.id === round.id
                    ? { ...row, items: [...(row.items || []), { id: createId('item'), text: '' }] }
                    : row
                )))}
              >
                Add Item
              </button>
            </div>
            {(round.items || []).map((item, itemIndex) => (
              <div key={item.id} className="order-row">
                <span className="order-badge">{itemIndex + 1}</span>
                <TextField
                  className="cream-field"
                  placeholder="Here ..."
                  value={item.text}
                  onChange={(event) => setItems(items.map((row) => (
                    row.id === round.id
                      ? {
                          ...row,
                          items: row.items.map((entry) => (entry.id === item.id ? { ...entry, text: event.target.value } : entry)),
                        }
                      : row
                  )))}
                />
                <GripVertical size={18} />
                <button
                  type="button"
                  className="icon-btn ghost danger-icon"
                  onClick={() => setItems(items.map((row) => (
                    row.id === round.id
                      ? { ...row, items: row.items.filter((entry) => entry.id !== item.id) }
                      : row
                  )))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </RoundCard>
      ))}
    </section>
  )
}

export function CharacterFields({ form, update }) {
  const items = Array.isArray(form.characterItems) && form.characterItems.length
    ? form.characterItems
    : [emptyCharacterItem({ characterImage: form.characterImage || null, characterName: form.characterName || '' })]

  function setItems(next) {
    update({ characterItems: next })
  }

  return (
    <section className="form-block">
      <div className="section-head">
        <h3><Tx>Character</Tx></h3>
      </div>
      {items.map((item, index) => (
        <RoundCard
          key={item.id}
          item={item}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === item.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.filter((row) => row.id !== item.id))}
        >
          <Dropzone
            value={item.characterImage}
            onChange={(characterImage) => setItems(items.map((row) => (row.id === item.id ? { ...row, characterImage } : row)))}
          />
          <Label>Character Name (correct answer)</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.characterName}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, characterName: event.target.value } : row)))}
          />
        </RoundCard>
      ))}
    </section>
  )
}

export function emptySpotItem(seed = {}) {
  return {
    id: createId('spot'),
    name: 'Question 1',
    open: true,
    active: true,
    spotImage1: '',
    spotImage2: '',
    spotAnswer1: '',
    spotAnswer2: '',
    spotNote: '',
    ...seed,
  }
}

export function SpotFields({ form, update }) {
  const items = Array.isArray(form.spotItems) && form.spotItems.length
    ? form.spotItems
    : [emptySpotItem({
      spotImage1: form.spotImage1 || '',
      spotImage2: form.spotImage2 || '',
      spotAnswer1: form.spotAnswer1 || '',
      spotAnswer2: form.spotAnswer2 || '',
      spotNote: form.spotNote || '',
    })]

  function setItems(next) {
    update({ spotItems: next })
  }

  function patchItem(id, patch) {
    setItems(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <section className="form-block">
      <div className="section-head">
        <h3><Tx>Spot the Differences</Tx></h3>
      </div>
      <p className="field-hint"><Tx>Players see the two clean images. When the answer is revealed, the circled pair is shown — same as the app.</Tx></p>
      {items.map((item, index) => {
        const itemName = String(item.name || '').trim() || `Question ${index + 1}`
        const isActive = item.active !== false
        return (
          <div key={item.id} className="variation-card">
            <div className="section-head">
              <strong>{itemName}</strong>
              <div className="icon-row variation-card-actions">
                <Toggle
                  checked={isActive}
                  onChange={(active) => patchItem(item.id, { active })}
                  label={isActive ? 'Active' : 'Inactive'}
                />
                <button type="button" className="icon-btn ghost" onClick={() => patchItem(item.id, { open: !item.open })}>
                  <ChevronUp size={16} className={item.open ? '' : 'chevron'} />
                </button>
                {items.length > 1 ? (
                  <button
                    type="button"
                    className="icon-btn ghost danger-icon"
                    onClick={() => setItems(items.filter((row) => row.id !== item.id))}
                    aria-label={`Delete ${itemName}`}
                  >
                    <Trash2 size={16} />
                  </button>
                ) : null}
              </div>
            </div>
            {item.open !== false ? (
              <>
                <div className="content-block">
                  <span className="field-label"><Tx>Question name</Tx></span>
                  <TextField
                    className="cream-field"
                    placeholder="e.g. Easy pair, Round 2…"
                    value={item.name || ''}
                    onChange={(event) => patchItem(item.id, { name: event.target.value })}
                  />
                </div>
                <div className="spot-grid">
                  <div className="white-card">
                    <Label>Play image 1</Label>
                    <Dropzone value={item.spotImage1} onChange={(spotImage1) => patchItem(item.id, { spotImage1 })} label="+ Image A (no circles)" />
                  </div>
                  <div className="white-card">
                    <Label>Play image 2</Label>
                    <Dropzone value={item.spotImage2} onChange={(spotImage2) => patchItem(item.id, { spotImage2 })} label="+ Image B (no circles)" />
                  </div>
                  <div className="white-card">
                    <Label>Answer image 1 (with circles)</Label>
                    <Dropzone value={item.spotAnswer1} onChange={(spotAnswer1) => patchItem(item.id, { spotAnswer1 })} label="+ Circled answer A" />
                  </div>
                  <div className="white-card">
                    <Label>Answer image 2 (with circles)</Label>
                    <Dropzone value={item.spotAnswer2} onChange={(spotAnswer2) => patchItem(item.id, { spotAnswer2 })} label="+ Circled answer B" />
                  </div>
                </div>
                <Label>Answer note (optional)</Label>
                <TextField
                  className="cream-field"
                  placeholder="e.g. 3 differences"
                  value={item.spotNote || ''}
                  onChange={(event) => patchItem(item.id, { spotNote: event.target.value })}
                />
              </>
            ) : null}
          </div>
        )
      })}
    </section>
  )
}

export function HintsFields({ form, update }) {
  const items = Array.isArray(form.hintRounds) && form.hintRounds.length
    ? form.hintRounds
    : [emptyHintsRound({
      title: form.title || '',
      answer: form.answer || '',
      hints: form.hints || emptyHintsRound().hints,
    })]

  function setItems(next) {
    update({ hintRounds: next })
  }

  return (
    <section className="form-block">
      {items.map((item, index) => (
        <RoundCard
          key={item.id}
          item={item}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === item.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.filter((row) => row.id !== item.id))}
        >
          <Label>Correct Answer</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.answer}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, answer: event.target.value } : row)))}
          />
          {(item.hints || []).map((hint, hintIndex) => (
            <div key={`${item.id}-${hint.pts}-${hintIndex}`}>
              <div className="section-head">
                <Label>Hint {hintIndex + 1}</Label>
                <span className="pts">{hint.pts} pts</span>
              </div>
              <TextField
                className="cream-field"
                placeholder="Born in 1987 in Rosario, Argentina"
                value={hint.text}
                onChange={(event) => setItems(items.map((row) => (
                  row.id === item.id
                    ? {
                        ...row,
                        hints: row.hints.map((entry, entryIndex) => (
                          entryIndex === hintIndex ? { ...entry, text: event.target.value } : entry
                        )),
                      }
                    : row
                )))}
              />
            </div>
          ))}
        </RoundCard>
      ))}
    </section>
  )
}

export function NoWordsFields({ form, update, challengeType = '' }) {
  const items = Array.isArray(form.nowordsItems) && form.nowordsItems.length
    ? form.nowordsItems
    : [emptyNowordsItem({
      title: form.title || '',
      answer: form.answer || '',
      noWordsType: form.noWordsType || 'Movie',
      bannedWords: form.bannedWords || '',
    })]

  function setItems(next) {
    update({ nowordsItems: next })
  }

  return (
    <section className="form-block">
      {items.map((item, index) => (
        <RoundCard
          key={item.id}
          item={item}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === item.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.filter((row) => row.id !== item.id))}
        >
          <Label>Correct Answer</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.answer}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, answer: event.target.value } : row)))}
          />
          <Label>Type</Label>
          <PillGroup
            options={noWordTypes}
            value={item.noWordsType || 'Movie'}
            onChange={(noWordsType) => setItems(items.map((row) => (row.id === item.id ? { ...row, noWordsType } : row)))}
          />
          <Label>Title</Label>
          <TextField
            className="cream-field"
            placeholder="e.g. The Lion King"
            value={item.title}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, title: event.target.value } : row)))}
          />
          {challengeType === 'Describe' ? (
            <>
              <Label>Banned words</Label>
              <TextArea
                className="cream-field"
                rows={2}
                placeholder="Words the player must not say (comma separated)"
                value={item.bannedWords || ''}
                onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, bannedWords: event.target.value } : row)))}
              />
            </>
          ) : null}
        </RoundCard>
      ))}
    </section>
  )
}

export function QuestionsFields({ form, update }) {
  const items = Array.isArray(form.questions) && form.questions.length
    ? form.questions
    : [emptyQuestionItem(), emptyQuestionItem({ name: 'Question 2' })]

  function setItems(next) {
    update({ questions: next })
  }

  return (
    <section className="form-block">
      <div className="section-head">
        <h3>30 Seconds · Questions</h3>
      </div>
      <p className="field-hint"><Tx>Add at least 2 prompt + answer pairs. The app picks one challenge set and shows these prompts; answers appear on the review screen.</Tx></p>
      {items.map((item, index) => (
        <RoundCard
          key={item.id}
          item={item}
          index={index}
          items={items}
          onPatch={(patch) => setItems(items.map((row) => (row.id === item.id ? { ...row, ...patch } : row)))}
          onDelete={() => setItems(items.length > 2 ? items.filter((row) => row.id !== item.id) : items)}
        >
          <TextField
            className="cream-field"
            placeholder="What is the capital of France?"
            value={item.prompt}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, prompt: event.target.value } : row)))}
          />
          <Label>Correct Answer</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.answer}
            onChange={(event) => setItems(items.map((row) => (row.id === item.id ? { ...row, answer: event.target.value } : row)))}
          />
        </RoundCard>
      ))}
    </section>
  )
}

const LOCKED_MODE_TYPES = new Set([
  'True or False',
  'Multiple Choice',
  'Situations',
  'Audio Challenge',
  'Video Challenge',
  'Image Challenge',
])

const LOCKED_CONTENT_TYPES = {
  'Audio Challenge': 'Audio',
  'Video Challenge': 'Video',
  'Image Challenge': 'Image',
}

/** Answer media revealed on Show Answer (Spot already has its own layout). */
const LOCKED_ANSWER_TYPES = {
  'Image Challenge': 'Image',
  'Video Challenge': 'Video',
}

export function ChallengeBody({ layout, form, update, challengeType = '' }) {
  if (layout === 'qr') return <QrFields form={form} update={update} />
  if (layout === 'ordering') return <OrderingFields form={form} update={update} />
  if (layout === 'character') return <CharacterFields form={form} update={update} />
  if (layout === 'spot') return <SpotFields form={form} update={update} />
  if (layout === 'hints') return <HintsFields form={form} update={update} />
  if (layout === 'nowords') return <NoWordsFields form={form} update={update} challengeType={challengeType} />
  if (layout === 'questions') return <QuestionsFields form={form} update={update} />
  return (
    <VariationFields
      variations={form.variations}
      onChange={(variations) => update({ variations })}
      hideModes={LOCKED_MODE_TYPES.has(challengeType)}
      lockContentType={LOCKED_CONTENT_TYPES[challengeType] || ''}
      lockAnswerType={LOCKED_ANSWER_TYPES[challengeType] || ''}
    />
  )
}
