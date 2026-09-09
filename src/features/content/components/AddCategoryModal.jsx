import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'

export function AddCategoryModal({ open, onClose }) {
  const { addCategory } = useContent()
  const [name, setName] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) return
    addCategory({ name: name.trim() })
    setName('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} className="form-modal">
      <h2>Add Category</h2>
      <form onSubmit={handleSubmit} className="stack">
        <TextField
          placeholder="Category name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <div className="form-actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Category</Button>
        </div>
      </form>
    </Modal>
  )
}
