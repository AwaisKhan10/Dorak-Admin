import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Pencil, Plus, Search, Trash2, Eye, EyeOff, FolderOpen} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { WavyDivider } from '@/components/ui/WavyDivider'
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
  if (image) return <img src={image} alt="" className="row-thumb" />
  return <span className="row-thumb row-thumb-fallback">{name.charAt(0)}</span>
}

export function CategoriesPage() {
  const { categories, games, updateCategory, updateGame, deleteCategory, deleteGame, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [openIds, setOpenIds] = useState({})
  const [addOpen, setAddOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const visibleCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesQuery = category.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? category.active : !category.active)
      return matchesQuery && matchesFilter
    })
  }, [categories, filter, query])

  const visibleGames = useMemo(() => {
    return games.filter((game) => {
      const matchesQuery = game.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter = filter === 'all' || (filter === 'active' ? game.active : !game.active)
      return matchesQuery && matchesFilter
    })
  }, [filter, games, query])

  const gamesByCategory = useMemo(() => {
    const map = new Map()
    games.forEach((game) => {
      const list = map.get(game.categoryId) || []
      list.push(game)
      map.set(game.categoryId, list)
    })
    return map
  }, [games])

  function toggleOpen(id) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  async function handleConfirm() {
    if (!confirm) return
    if (confirm.kind === 'game') await deleteGame(confirm.item.id)
    if (confirm.kind === 'category') await deleteCategory(confirm.item.id)
    setConfirm(null)
  }

  if ((isResourceLoading('categories', categories) || isResourceLoading('games', games)) && !categories.length && !games.length) {
    return <CategoriesShimmer />
  }

  if (isLoaded('categories') && isLoaded('games') && !categories.length && !games.length) {
    return (
      <div className="page">
        <EmptyState
          icon={FolderOpen}
          title="No categories or games yet"
          description="Create a category first, then add games under it."
          action={(
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add Category
            </Button>
          )}
        />
        <AddCategoryModal
          open={addOpen}
          category={null}
          onClose={() => setAddOpen(false)}
        />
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
            placeholder="Search games..."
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
          <Button onClick={() => navigate(paths.addGame)}>
            <Plus size={16} /> Add Game
          </Button>
        </div>
      </div>

      <div className="list-stack">
        {!visibleGames.length && !visibleCategories.length ? (
          <EmptyState
            icon={FolderOpen}
            title={query || filter !== 'all' ? 'No matches found' : 'No categories or games yet'}
            description={
              query || filter !== 'all'
                ? 'Try another search or filter.'
                : 'Create a category first, then add games under it.'
            }
            action={(
              <Button onClick={() => { setEditingCategory(null); setAddOpen(true) }}>
                <Plus size={16} /> Add Category
              </Button>
            )}
            compact
          />
        ) : null}

        {visibleGames.map((game) => (
          <article key={game.id} className={game.pending ? 'list-row is-pending' : 'list-row'}>
            {thumb(game.name, game.image)}
            <strong>{game.name}</strong>
            {game.pending ? <InlineSpinner /> : null}
            <div className="row-actions">
              <Toggle checked={game.active} onChange={(active) => updateGame(game.id, { active })} />
              <span className={game.active ? 'status-badge is-active' : 'status-badge is-hidden'}>
                {game.active ? 'Active' : 'Hidden'}
              </span>
              <button type="button" className="icon-btn" onClick={() => navigate(paths.editGame(game.id))} aria-label="Edit">
                <Pencil size={16} />
              </button>
              <MoreMenu
                items={[
                  { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editGame(game.id)) },
                  {
                    label: game.active ? 'Hide' : 'Show',
                    icon: game.active ? <EyeOff size={14} /> : <Eye size={14} />,
                    onClick: () => updateGame(game.id, { active: !game.active }),
                  },
                  {
                    label: 'Delete',
                    icon: <Trash2 size={14} />,
                    danger: true,
                    onClick: () => setConfirm({ kind: 'game', item: game }),
                  },
                ]}
              />
            </div>
          </article>
        ))}

        {visibleGames.length > 0 && visibleCategories.length > 0 ? (
          <WavyDivider className="list-wave" />
        ) : null}

        {visibleCategories.map((category) => {
          const nested = gamesByCategory.get(category.id) || []
          const expanded = openIds[category.id]
          return (
            <div key={category.id}>
              <article className={category.pending ? 'list-row is-pending' : 'list-row'}>
                {thumb(category.name, category.image)}
                <strong>{category.name}</strong>
                {category.pending ? <InlineSpinner /> : null}
                <div className="row-actions">
                  <Toggle
                    checked={category.active}
                    onChange={(active) => updateCategory(category.id, { active })}
                  />
                  <button type="button" className="count-pill" onClick={() => toggleOpen(category.id)}>
                    {nested.length} games
                    <ChevronDown size={14} className={expanded ? 'chevron is-open' : 'chevron'} />
                  </button>
                  <span className={category.active ? 'status-badge is-active' : 'status-badge is-hidden'}>
                    {category.active ? 'Active' : 'Hidden'}
                  </span>
                  <MoreMenu
                    items={[
                      { label: 'Edit', icon: <Pencil size={14} />, onClick: () => { setEditingCategory(category); setAddOpen(true) } },
                      {
                        label: category.active ? 'Hide' : 'Show',
                        icon: category.active ? <EyeOff size={14} /> : <Eye size={14} />,
                        onClick: () => updateCategory(category.id, { active: !category.active }),
                      },
                      {
                        label: 'Delete',
                        icon: <Trash2 size={14} />,
                        danger: true,
                        onClick: () => setConfirm({ kind: 'category', item: category }),
                      },
                    ]}
                  />
                </div>
              </article>
              {expanded
                ? nested.map((game) => (
                    <article key={game.id} className="list-row is-nested">
                      {thumb(game.name, game.image)}
                      <strong>{game.name}</strong>
                      <div className="row-actions">
                        <Toggle
                          checked={game.active}
                          onChange={(active) => updateGame(game.id, { active })}
                        />
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => navigate(paths.editGame(game.id))}
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <MoreMenu
                          items={[
                            { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editGame(game.id)) },
                            {
                              label: 'Delete',
                              icon: <Trash2 size={14} />,
                              danger: true,
                              onClick: () => setConfirm({ kind: 'game', item: game }),
                            },
                          ]}
                        />
                      </div>
                    </article>
                  ))
                : null}
            </div>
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
        gameName={confirm?.item?.name}
        title={confirm?.kind === 'category' ? 'Delete Category?' : 'Delete Game?'}
        message={
          confirm?.kind === 'category'
            ? `This will delete '${confirm?.item?.name}'. Games in this category will not be removed.`
            : undefined
        }
        confirmLabel={confirm?.kind === 'category' ? 'Delete Category' : 'Delete Game'}
        onCancel={() => setConfirm(null)}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
