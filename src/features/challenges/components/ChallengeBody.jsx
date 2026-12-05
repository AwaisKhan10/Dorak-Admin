import { useEffect, useRef, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { ChevronUp, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextArea, TextField } from '@/components/ui/Fields'
import { Modal } from '@/components/ui/Modal'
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
  const [nameDialogOpen, setNameDialogOpen] = useState(false)
  const [pendingName, setPendingName] = useState('')
  const [nameError, setNameError] = useState('')
  const nameInputRef = useRef(null)

  useEffect(() => {
    if (!nameDialogOpen) return undefined
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 40)
    return () => window.clearTimeout(timer)
  }, [nameDialogOpen])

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
    const base = emptyVariation({
      name: String(name || '').trim(),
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

  function openAddDialog() {
    setPendingName('')
    setNameError('')
    setNameDialogOpen(true)
  }

  function confirmAddQuestion(event) {
    event?.preventDefault?.()
    const name = pendingName.trim()
    if (!name) {
      setNameError('Enter a question name')
      nameInputRef.current?.focus()
      return
    }
    onChange([...variations, makeVariation(name)])
    setNameDialogOpen(false)
    setPendingName('')
    setNameError('')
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
          <Button type="button" onClick={openAddDialog}>
            + Add More
          </Button>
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
                  <span className="field-label">Question name</span>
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

      <Modal
        open={nameDialogOpen}
        onClose={() => {
          setNameDialogOpen(false)
          setPendingName('')
          setNameError('')
        }}
        className="add-question-modal"
      >
        <h2><Tx>Add question</Tx></h2>
        <p><Tx>Give this question a clear name so you can find it later.</Tx></p>
        <form className="add-question-form" onSubmit={confirmAddQuestion}>
          <Label>Question name</Label>
          <input
            ref={nameInputRef}
            className="field cream-field"
            placeholder="e.g. Easy opener, Round 2…"
            value={pendingName}
            onChange={(event) => {
              setPendingName(event.target.value)
              if (nameError) setNameError('')
            }}
          />
          {nameError ? <p role="alert" className="form-error">{nameError}</p> : null}
          <div className="add-question-actions">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setNameDialogOpen(false)
                setPendingName('')
                setNameError('')
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Add More</Button>
          </div>
        </form>
        <button
          type="button"
          className="modal-x"
          onClick={() => {
            setNameDialogOpen(false)
            setPendingName('')
            setNameError('')
          }}
          aria-label="Close"
        >
          ×
        </button>
      </Modal>
    </section>
  )
}

export function QrFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <div className="section-head">
        <h3><Tx>QR Content</Tx></h3>
        <PillGroup options={['Text', 'Image']} value={form.qrMode} onChange={(qrMode) => update({ qrMode })} />
      </div>
      <Label>Word / Element to Draw</Label>
      <ContentInput
        type={form.qrMode}
        value={form.qrPrompt}
        onChange={(qrPrompt) => update({ qrPrompt })}
        placeholder="Enter the question or content shown to the player."
      />
      <Label>Answer</Label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.qrAnswer} onChange={(event) => update({ qrAnswer: event.target.value })} />
    </section>
  )
}

export function OrderingFields({ form, update }) {
  function updateItem(id, text) {
    update({ items: form.items.map((item) => (item.id === id ? { ...item, text } : item)) })
  }

  return (
    <section className="form-block">
      <Label>Question</Label>
      <TextField
        className="cream-field"
        placeholder="e.g. Order these planets from closest to furthest from the sun."
        value={form.question}
        onChange={(event) => update({ question: event.target.value })}
      />
      <div className="white-card">
        <div className="section-head">
          <h3><Tx>Items & Correct Order</Tx></h3>
          <button
            type="button"
            className="text-link"
            onClick={() => update({ items: [...form.items, { id: createId('item'), text: '' }] })}
          >
            Add Item
          </button>
        </div>
        {form.items.map((item, index) => (
          <div key={item.id} className="order-row">
            <span className="order-badge">{index + 1}</span>
            <TextField className="cream-field" placeholder="Here ..." value={item.text} onChange={(event) => updateItem(item.id, event.target.value)} />
            <GripVertical size={18} />
            <button type="button" className="icon-btn ghost danger-icon" onClick={() => update({ items: form.items.filter((row) => row.id !== item.id) })}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CharacterFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <h3><Tx>Character</Tx></h3>
      <Dropzone value={form.characterImage} onChange={(characterImage) => update({ characterImage })} />
      <Label>Character Name (correct answer)</Label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.characterName} onChange={(event) => update({ characterName: event.target.value })} />
    </section>
  )
}

export function SpotFields({ form, update }) {
  return (
    <section className="form-block">
      <div className="section-head">
        <h3><Tx>Spot the Differences</Tx></h3>
      </div>
      <p className="field-hint"><Tx>Players see the two clean images. When the answer is revealed, the circled pair is shown — same as the app.</Tx></p>
      <div className="spot-grid">
        <div className="white-card">
          <Label>Play image 1</Label>
          <Dropzone value={form.spotImage1} onChange={(spotImage1) => update({ spotImage1 })} label="+ Image A (no circles)" />
        </div>
        <div className="white-card">
          <Label>Play image 2</Label>
          <Dropzone value={form.spotImage2} onChange={(spotImage2) => update({ spotImage2 })} label="+ Image B (no circles)" />
        </div>
        <div className="white-card">
          <Label>Answer image 1 (with circles)</Label>
          <Dropzone value={form.spotAnswer1} onChange={(spotAnswer1) => update({ spotAnswer1 })} label="+ Circled answer A" />
        </div>
        <div className="white-card">
          <Label>Answer image 2 (with circles)</Label>
          <Dropzone value={form.spotAnswer2} onChange={(spotAnswer2) => update({ spotAnswer2 })} label="+ Circled answer B" />
        </div>
      </div>
      <Label>Answer note (optional)</Label>
      <TextField
        className="cream-field"
        placeholder="e.g. 3 differences"
        value={form.spotNote || ''}
        onChange={(event) => update({ spotNote: event.target.value })}
      />
    </section>
  )
}

export function HintsFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <Label>Correct Answer</Label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.answer} onChange={(event) => update({ answer: event.target.value })} />
      {form.hints.map((hint, index) => (
        <div key={hint.pts}>
          <div className="section-head">
            <Label>Hint {index + 1}</Label>
            <span className="pts">{hint.pts} pts</span>
          </div>
          <TextField
            className="cream-field"
            placeholder="Born in 1987 in Rosario, Argentina"
            value={hint.text}
            onChange={(event) =>
              update({
                hints: form.hints.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, text: event.target.value } : row,
                ),
              })
            }
          />
        </div>
      ))}
    </section>
  )
}

export function NoWordsFields({ form, update, challengeType = '' }) {
  return (
    <section className="form-block white-card">
      <Label>Correct Answer</Label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.answer} onChange={(event) => update({ answer: event.target.value })} />
      <Label>Type</Label>
      <PillGroup options={noWordTypes} value={form.noWordsType} onChange={(noWordsType) => update({ noWordsType })} />
      <Label>Title</Label>
      <TextField className="cream-field" placeholder="e.g. The Lion King" value={form.title} onChange={(event) => update({ title: event.target.value })} />
      {challengeType === 'Describe' ? (
        <>
          <Label>Banned words</Label>
          <TextArea
            className="cream-field"
            rows={2}
            placeholder="Words the player must not say (comma separated)"
            value={form.bannedWords || ''}
            onChange={(event) => update({ bannedWords: event.target.value })}
          />
        </>
      ) : null}
    </section>
  )
}

export function QuestionsFields({ form, update }) {
  return (
    <section className="form-block">
      <div className="section-head">
        <h3>30 Seconds · Questions</h3>
        <button
          type="button"
          className="text-link"
          onClick={() => update({ questions: [...form.questions, { id: createId('q'), prompt: '', answer: '' }] })}
        >
          Add Question
        </button>
      </div>
      <p className="field-hint"><Tx>Add at least 2 prompt + answer pairs. The app picks one challenge set and shows these prompts; answers appear on the review screen.</Tx></p>
      {form.questions.map((item, index) => (
        <div key={item.id} className="white-card question-card">
          <div className="section-head">
            <strong>Question {index + 1}</strong>
            {form.questions.length > 2 ? (
              <button
                type="button"
                className="icon-btn ghost danger-icon"
                onClick={() => update({ questions: form.questions.filter((row) => row.id !== item.id) })}
              >
                <Trash2 size={16} />
              </button>
            ) : null}
          </div>
          <TextField
            className="cream-field"
            placeholder="What is the capital of France?"
            value={item.prompt}
            onChange={(event) => update({
              questions: form.questions.map((row) => (row.id === item.id ? { ...row, prompt: event.target.value } : row)),
            })}
          />
          <Label>Correct Answer</Label>
          <TextField
            className="cream-field"
            placeholder="The correct answer"
            value={item.answer}
            onChange={(event) => update({
              questions: form.questions.map((row) => (row.id === item.id ? { ...row, answer: event.target.value } : row)),
            })}
          />
        </div>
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
