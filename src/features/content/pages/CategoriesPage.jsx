import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2, Eye, EyeOff, FolderOpen, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { InlineSpinner } from '@/components/ui/Spinner'
import { CategoriesShimmer } from '@/components/ui/Shimmer'
import { EmptyState } from '@/components/ui/EmptyState'
import { AddCategoryModal } from '@/features/content/components/AddCategoryModal'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

const filters = [
  { id: 'all', label: 'All Categories' },
  { id: 'active', label: 'Active' },
  { id: 'hidden', label: 'Hidden' },
]

function thumb(name, image) {
  if (image) return <img src={image} alt="" className="row-thumb" loading="lazy" decoding="async" />
  return <span className="row-thumb row-thumb-fallback">{name.charAt(0)}</span>
}

export function CategoriesPage() {
  const { categories, games, updateCategory, deleteCategory, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const gameCountByCategory = useMemo(() => {
    const map = new Map()
    games.forEach((game) => {
      map.set(String(game.categoryId), (map.get(String(game.categoryId)) || 0) + 1)
    })
    return map
  }, [games])

  const visibleCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesQuery = category.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? category.active : !category.active)
      return matchesQuery && matchesFilter
    })
  }, [categories, filter, query])

  function openGames(category) {
    navigate(`${paths.games}?category=${category.id}`)
  }

  async function handleConfirm() {
    if (!confirm) return
    await deleteCategory(confirm.id)
    setConfirm(null)
  }

  if (isResourceLoading('categories', categories) && !categories.length) {
    return <CategoriesShimmer />
  }

  if (isLoaded('categories') && !categories.length) {
    return (
      <div className="page">
        <EmptyState
          icon={FolderOpen}
          title="No categories yet"
          description="Create a category first, then add games under it."
          action={(
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add Category
            </Button>
          )}
        />
        <AddCategoryModal open={addOpen} category={null} onClose={() => setAddOpen(false)} />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search categories..."
          />
        </label>

        <div className="filter-pills">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? 'pill is-selected' : 'pill'}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="toolbar-actions">
          <Button onClick={() => { setEditingCategory(null); setAddOpen(true) }}>
            <Plus size={16} /> Add Category
          </Button>
        </div>
      </div>

      <div className="list-stack">
        {!visibleCategories.length ? (
          <EmptyState
            icon={FolderOpen}
            title={query || filter !== 'all' ? 'No matches found' : 'No categories yet'}
            description={
              query || filter !== 'all'
                ? 'Try another search or filter.'
                : 'Create a category to organize your games.'
            }
            action={(
              <Button onClick={() => { setEditingCategory(null); setAddOpen(true) }}>
                <Plus size={16} /> Add Category
              </Button>
            )}
            compact
          />
        ) : null}

        {visibleCategories.map((category) => {
          const count = gameCountByCategory.get(String(category.id)) || 0
          return (
            <article
              key={category.id}
              className={category.pending ? 'list-row is-pending is-clickable' : 'list-row is-clickable'}
              onClick={() => openGames(category)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  openGames(category)
                }
              }}
              role="button"
              tabIndex={0}
            >
              {thumb(category.name, category.image)}
              <strong>{category.name}</strong>
              {category.pending ? <InlineSpinner /> : null}
              <div className="row-actions" onClick={(event) => event.stopPropagation()}>
                <Toggle
                  checked={category.active}
                  onChange={(active) => updateCategory(category.id, { active })}
                />
                <button type="button" className="count-pill" onClick={() => openGames(category)}>
                  {count} games
                </button>
                <span className={category.active ? 'status-badge is-active' : 'status-badge is-hidden'}>
                  {category.active ? 'Active' : 'Hidden'}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => { setEditingCategory(category); setAddOpen(true) }}
                  aria-label="Edit"
                >
                  <Pencil size={16} />
                </button>
                <MoreMenu
                  items={[
                    {
                      label: 'Open games',
                      icon: <ChevronRight size={14} />,
                      onClick: () => openGames(category),
                    },
                    {
                      label: 'Edit',
                      icon: <Pencil size={14} />,
                      onClick: () => { setEditingCategory(category); setAddOpen(true) },
                    },
                    {
                      label: category.active ? 'Hide' : 'Show',
                      icon: category.active ? <EyeOff size={14} /> : <Eye size={14} />,
                      onClick: () => updateCategory(category.id, { active: !category.active }),
                    },
                    {
                      label: 'Delete',
                      icon: <Trash2 size={14} />,
                      danger: true,
                      onClick: () => setConfirm(category),
                    },
                  ]}
                />
                <ChevronRight size={18} className="row-chevron" />
              </div>
            </article>
          )
        })}
      </div>

      <AddCategoryModal
        open={addOpen}
        category={editingCategory}
        onClose={() => {
          setAddOpen(false)
          setEditingCategory(null)
        }}
      />
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.name}
        title="Delete Category?"
        message={`This will delete '${confirm?.name}'. Games in this category will not be removed.`}
        confirmLabel="Delete Category"
        onCancel={() => setConfirm(null)}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
