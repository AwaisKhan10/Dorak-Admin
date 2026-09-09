import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, MoreVertical, Pencil, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { WavyDivider } from '@/components/ui/WavyDivider'
import { AddCategoryModal } from '@/features/content/components/AddCategoryModal'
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
  const { categories, games, updateCategory, updateGame } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [openIds, setOpenIds] = useState({})
  const [addOpen, setAddOpen] = useState(false)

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

  function toggleOpen(id) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }))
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
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Category
          </Button>
          <Button onClick={() => navigate(paths.addGame)}>
            <Plus size={16} /> Add Game
          </Button>
        </div>
      </div>

      <div className="list-stack">
        {visibleGames.map((game) => (
          <article key={game.id} className="list-row">
            {thumb(game.name, game.image)}
            <strong>{game.name}</strong>
            <div className="row-actions">
              <Toggle checked={game.active} onChange={(active) => updateGame(game.id, { active })} />
              <span className={game.active ? 'status-badge is-active' : 'status-badge is-hidden'}>
                {game.active ? 'Active' : 'Hidden'}
              </span>
              <button className="icon-btn" onClick={() => navigate(paths.editGame(game.id))} aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button className="icon-btn" aria-label="More">
                <MoreVertical size={16} />
              </button>
            </div>
          </article>
        ))}

        {visibleGames.length > 0 && visibleCategories.length > 0 ? (
          <WavyDivider className="list-wave" />
        ) : null}

        {visibleCategories.map((category) => {
          const nested = games.filter((game) => game.categoryId === category.id)
          const expanded = openIds[category.id]
          return (
            <div key={category.id}>
              <article className="list-row">
                {thumb(category.name, category.image)}
                <strong>{category.name}</strong>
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
                  <button className="icon-btn" aria-label="More">
                    <MoreVertical size={16} />
                  </button>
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
                          className="icon-btn"
                          onClick={() => navigate(paths.editGame(game.id))}
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </article>
                  ))
                : null}
            </div>
          )
        })}
      </div>

      <AddCategoryModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
