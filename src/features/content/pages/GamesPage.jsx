import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Gamepad2, Pencil, Plus, Search, Trash2, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { InlineSpinner } from '@/components/ui/Spinner'
import { CategoriesShimmer } from '@/components/ui/Shimmer'
import { EmptyState } from '@/components/ui/EmptyState'
import { ContextBar } from '@/components/ui/ContextBar'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

const filters = [
  { id: 'all', label: 'All Games' },
  { id: 'active', label: 'Active' },
  { id: 'hidden', label: 'Hidden' },
]

function thumb(name, image) {
  if (image) return <img src={image} alt="" className="row-thumb" loading="lazy" decoding="async" />
  return <span className="row-thumb row-thumb-fallback">{name.charAt(0)}</span>
}

export function GamesPage() {
  const { categories, games, updateGame, deleteGame, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(null)

  const categoryId = searchParams.get('category') || ''
  const selectedCategory = categories.find((item) => String(item.id) === String(categoryId))

  usePageHeader({
    title: selectedCategory ? selectedCategory.name : 'Games',
    backTo: selectedCategory ? paths.categories : undefined,
  })

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [String(category.id), category])),
    [categories],
  )

  const visibleGames = useMemo(() => {
    return games.filter((game) => {
      const category = categoryById.get(String(game.categoryId))
      const haystack = `${game.name} ${category?.name || ''}`.toLowerCase()
      const matchesQuery = haystack.includes(query.toLowerCase())
      const matchesFilter = filter === 'all' || (filter === 'active' ? game.active : !game.active)
      const matchesCategory = !categoryId || String(game.categoryId) === String(categoryId)
      return matchesQuery && matchesFilter && matchesCategory
    })
  }, [categoryById, categoryId, filter, games, query])

  function openChallenges(game) {
    const params = new URLSearchParams({ game: String(game.id) })
    if (game.categoryId) params.set('category', String(game.categoryId))
    navigate(`${paths.challenges}?${params.toString()}`)
  }

  function openAddGame() {
    if (categoryId) navigate(`${paths.addGame}?category=${categoryId}`)
    else navigate(paths.addGame)
  }

  async function handleConfirm() {
    if (!confirm) return
    await deleteGame(confirm.id)
    setConfirm(null)
  }

  if (
    (isResourceLoading('games', games) || isResourceLoading('categories', categories))
    && !games.length
  ) {
    return <CategoriesShimmer />
  }

  if (isLoaded('games') && !games.length && !categoryId) {
    return (
      <div className="page">
        <EmptyState
          icon={Gamepad2}
          title="No games yet"
          description={categories.length
            ? 'Open a category first, then add games inside it.'
            : 'Create a category first, then add games.'}
          action={(
            <Button onClick={() => navigate(paths.categories)}>
              <Plus size={16} /> Go to Categories
            </Button>
          )}
        />
      </div>
    )
  }

  return (
    <div className="page">
      {selectedCategory ? (
        <ContextBar
          items={[
            { eyebrow: 'Category', label: selectedCategory.name },
          ]}
          actions={(
            <Button onClick={openAddGame}>
              <Plus size={16} /> Add Game
            </Button>
          )}
        />
      ) : null}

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

        {!selectedCategory ? (
          <div className="toolbar-actions">
            <Button onClick={openAddGame}>
              <Plus size={16} /> Add Game
            </Button>
          </div>
        ) : null}
      </div>

      <div className="list-stack">
        {!visibleGames.length ? (
          <EmptyState
            icon={Gamepad2}
            title={query || filter !== 'all' ? 'No matches found' : 'No games in this category'}
            description={
              query || filter !== 'all'
                ? 'Try another search or filter.'
                : 'Add a game with just a name and image, then open it to create challenges.'
            }
            action={(
              <Button onClick={openAddGame}>
                <Plus size={16} /> Add Game
              </Button>
            )}
            compact
          />
        ) : null}

        {visibleGames.map((game) => {
          const category = categoryById.get(String(game.categoryId))
          return (
            <article
              key={game.id}
              className={game.pending ? 'list-row is-pending is-clickable' : 'list-row is-clickable'}
              onClick={() => openChallenges(game)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  openChallenges(game)
                }
              }}
              role="button"
              tabIndex={0}
            >
              {thumb(game.name, game.image)}
              <div className="list-row-copy">
                <strong>{game.name}</strong>
                {category ? <span className="list-row-meta">{category.name}</span> : null}
              </div>
              {game.pending ? <InlineSpinner /> : null}
              <div className="row-actions" onClick={(event) => event.stopPropagation()}>
                <Toggle checked={game.active} onChange={(active) => updateGame(game.id, { active })} />
                <span className={game.active ? 'status-badge is-active' : 'status-badge is-hidden'}>
                  {game.active ? 'Active' : 'Hidden'}
                </span>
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
                    {
                      label: 'Open challenges',
                      icon: <ChevronRight size={14} />,
                      onClick: () => openChallenges(game),
                    },
                    {
                      label: 'Edit',
                      icon: <Pencil size={14} />,
                      onClick: () => navigate(paths.editGame(game.id)),
                    },
                    {
                      label: game.active ? 'Hide' : 'Show',
                      icon: game.active ? <EyeOff size={14} /> : <Eye size={14} />,
                      onClick: () => updateGame(game.id, { active: !game.active }),
                    },
                    {
                      label: 'Delete',
                      icon: <Trash2 size={14} />,
                      danger: true,
                      onClick: () => setConfirm(game),
                    },
                  ]}
                />
                <ChevronRight size={18} className="row-chevron" />
              </div>
            </article>
          )
        })}
      </div>

      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.name}
        title="Delete Game?"
        confirmLabel="Delete Game"
        onCancel={() => setConfirm(null)}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
