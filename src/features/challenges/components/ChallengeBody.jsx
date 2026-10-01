import { ChevronUp, GripVertical, Trash2 } from 'lucide-react'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextArea, TextField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { createId } from '@/features/content/data/store'

const contentTypes = ['Text', 'Image', 'Video', 'Audio']
const gameModes = ['Standard Q&A', 'True or False', 'Multiple Choice', 'Situations']
const noWordTypes = ['Movie', 'Series', 'Play', 'Song']

export function emptyVariation() {
  return {
    id: createId('var'),
    open: true,
    type: 'standard',
    content1Type: 'Text',
    content1: '',
    content2Type: 'Text',
    content2: '',
    answer: '',
    options: ['', '', '', ''],
    supportedModes: ['Standard Q&A'],
    mode: 'Standard Q&A',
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

export function VariationFields({ variations, onChange }) {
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

  return (
    <section className="form-block">
      <div className="section-head">
        <h3>Variations</h3>
        <button type="button" className="text-link" onClick={() => onChange([...variations, emptyVariation()])}>
          Add Variation
        </button>
      </div>
      {variations.map((item, index) => {
        const modes = Array.isArray(item.supportedModes) && item.supportedModes.length
          ? item.supportedModes
          : [item.mode || 'Standard Q&A']
        const showOptions = modes.includes('Multiple Choice')
        return (
          <div key={item.id} className="variation-card">
            <div className="section-head">
              <strong>Variation {index + 1}</strong>
              <div className="icon-row">
                <button type="button" className="icon-btn ghost" onClick={() => update(item.id, { open: !item.open })}>
                  <ChevronUp size={16} className={item.open ? '' : 'chevron'} />
                </button>
                <button
                  type="button"
                  className="icon-btn ghost danger-icon"
                  onClick={() => onChange(variations.filter((row) => row.id !== item.id))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            {item.open ? (
              <>
                <label className="field-label">
                  <span>Content 1</span>
                  <PillGroup options={contentTypes} value={item.content1Type} onChange={(content1Type) => update(item.id, { content1Type })} />
                </label>
                <TextArea rows={3} placeholder="Enter the question or content shown to the player." value={item.content1} onChange={(event) => update(item.id, { content1: event.target.value })} />
                <label className="field-label">
                  <span>Content 2</span>
                  <PillGroup options={contentTypes} value={item.content2Type} onChange={(content2Type) => update(item.id, { content2Type })} />
                </label>
                <TextArea rows={3} placeholder="Optional secondary content (hint, clip, image caption)." value={item.content2} onChange={(event) => update(item.id, { content2: event.target.value })} />
                <label className="field-label">Answer</label>
                <TextField className="cream-field" placeholder="The correct answer" value={item.answer} onChange={(event) => update(item.id, { answer: event.target.value })} />
                {showOptions ? (
                  <>
                    <label className="field-label">Multiple Choice Options</label>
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
                <label className="field-label">Supported Game Modes</label>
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
          </div>
        )
      })}
    </section>
  )
}

export function QrFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <div className="section-head">
        <h3>QR Content</h3>
        <PillGroup options={['Text', 'Image']} value={form.qrMode} onChange={(qrMode) => update({ qrMode })} />
      </div>
      <label className="field-label">Word / Element to Draw</label>
      <TextArea rows={4} placeholder="Enter the question or content shown to the player." value={form.qrPrompt} onChange={(event) => update({ qrPrompt: event.target.value })} />
      <label className="field-label">Answer</label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.qrAnswer} onChange={(event) => update({ qrAnswer: event.target.value })} />
    </section>
  )
}

export function OrderingFields({ form, update }) {
  function updateItem(id, text) {
    update({ items: form.items.map((item) => (item.id === id ? { ...item, text } : item)) })
  }

  return (
    <>
      <label className="field-label">Question</label>
      <TextField placeholder="e.g. Order these planets from closest to furthest from the sun." value={form.question} onChange={(event) => update({ question: event.target.value })} />
      <section className="form-block white-card">
        <div className="section-head">
          <h3>Items & Correct Order</h3>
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
      </section>
    </>
  )
}

export function CharacterFields({ form, update }) {
  return (
    <section className="form-block">
      <h3>Character</h3>
      <Dropzone value={form.characterImage} onChange={(characterImage) => update({ characterImage })} />
      <label className="field-label">Character Name (correct answer)</label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.characterName} onChange={(event) => update({ characterName: event.target.value })} />
    </section>
  )
}

export function HintsFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <label className="field-label">Correct Answer</label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.answer} onChange={(event) => update({ answer: event.target.value })} />
      {form.hints.map((hint, index) => (
        <div key={hint.pts}>
          <div className="section-head">
            <label className="field-label">Hint {index + 1}</label>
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

export function NoWordsFields({ form, update }) {
  return (
    <section className="form-block white-card">
      <label className="field-label">Correct Answer</label>
      <TextField className="cream-field" placeholder="The correct answer" value={form.answer} onChange={(event) => update({ answer: event.target.value })} />
      <label className="field-label">Type</label>
      <PillGroup options={noWordTypes} value={form.noWordsType} onChange={(noWordsType) => update({ noWordsType })} />
      <label className="field-label">Title</label>
      <TextField className="cream-field" placeholder="e.g. The Lion King" value={form.title} onChange={(event) => update({ title: event.target.value })} />
    </section>
  )
}

export function QuestionsFields({ form, update }) {
  return (
    <section className="form-block">
      <div className="section-head">
        <h3>Questions</h3>
        <button
          type="button"
          className="text-link"
          onClick={() => update({ questions: [...form.questions, { id: createId('q'), prompt: '', answer: '' }] })}
        >
          Add Question
        </button>
      </div>
      {form.questions.map((item, index) => (
        <div key={item.id} className="white-card question-card">
          <strong>Question {index + 1}</strong>
          <TextField className="cream-field" placeholder="What is the capital of France?" value={item.prompt} onChange={(event) => update({ questions: form.questions.map((row) => (row.id === item.id ? { ...row, prompt: event.target.value } : row)) })} />
          <label className="field-label">Correct Answer</label>
          <TextField className="cream-field" placeholder="The correct answer" value={item.answer} onChange={(event) => update({ questions: form.questions.map((row) => (row.id === item.id ? { ...row, answer: event.target.value } : row)) })} />
        </div>
      ))}
    </section>
  )
}

export function ChallengeBody({ layout, form, update }) {
  if (layout === 'qr') return <QrFields form={form} update={update} />
  if (layout === 'ordering') return <OrderingFields form={form} update={update} />
  if (layout === 'character') return <CharacterFields form={form} update={update} />
  if (layout === 'hints') return <HintsFields form={form} update={update} />
  if (layout === 'nowords') return <NoWordsFields form={form} update={update} />
  if (layout === 'questions') return <QuestionsFields form={form} update={update} />
  return <VariationFields variations={form.variations} onChange={(variations) => update({ variations })} />
}
