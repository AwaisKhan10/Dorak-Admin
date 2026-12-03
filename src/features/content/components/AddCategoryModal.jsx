import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'
import { useLocale } from '@/i18n/locale'

export function AddCategoryModal({ open, onClose, category = null }) {
  const { addCategory, updateCategory } = useContent()
  const { t } = useLocale()
  const [name, setName] = useState('')
  const [saving, persist] = usePersist()
  const isEdit = Boolean(category?.id)

  useEffect(() => {
    setName(category?.name || '')
  }, [category, open])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim() || saving) return
    await persist(
      () => (isEdit ? updateCategory(category.id, { name: name.trim() }) : addCategory({ name: name.trim() })),
      () => {
        setName('')
        onClose()
      },
      { successMessage: isEdit ? 'Category updated' : 'Category added successfully' },
    )
  }

  return (
    <Modal open={open} onClose={onClose} className="form-modal">
      <h2>{t(isEdit ? 'Edit Category' : 'Add Category')}</h2>
      <form onSubmit={handleSubmit} className="stack">
        <TextField
          placeholder="Category name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <div className="form-actions">
          <Button variant="ghost" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Category'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
