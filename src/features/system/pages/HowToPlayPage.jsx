import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { BookOpen, ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { CategoriesShimmer } from '@/components/ui/Shimmer'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { CHALLENGE_TYPES } from '@/features/challenges/challengeTypes'

function thumb(title, coverImage, image, video) {
  // Admin list shows the outside cover first (same as the app home tile).
  if (coverImage) return <img src={coverImage} alt="" className="row-thumb" loading="lazy" decoding="async" />
  if (image) return <img src={image} alt="" className="row-thumb" loading="lazy" decoding="async" />
  if (video) return <span className="row-thumb row-thumb-fallback">▶</span>
  return <span className="row-thumb row-thumb-fallback">{(title || '?').charAt(0)}</span>
}

function buildRows(games, topics) {
  const topicByTitle = new Map(
    topics.map((topic) => [String(topic.title || '').trim().toLowerCase(), topic]),
  )
  const topicByGameId = new Map(
    topics
      .filter((topic) => topic.gameId != null && topic.gameId !== '')
      .map((topic) => [String(topic.gameId), topic]),
  )

  const fromGames = games.map((game) => {
    const topic = topicByGameId.get(String(game.id))
      || topicByTitle.get(String(game.name || '').trim().toLowerCase())
      || null
    return {
      key: `game-${game.id}`,
      kind: 'game',
      gameId: game.id,
      topicId: topic?.id || null,
      title: game.name,
      body: topic?.body || game.howToPlay || '',
      coverImage: topic?.coverImage || game.image || null,
      image: topic?.image || game.howToPlayImage || null,
      video: topic?.video || game.howToPlayVideo || null,
      visible: topic ? topic.visible !== false : game.active !== false,
      topic,
      game,
    }
  })

  const usedTopicIds = new Set(fromGames.map((row) => row.topicId).filter(Boolean))
  const usedTitles = new Set(fromGames.map((row) => String(row.title || '').trim().toLowerCase()))

  const extras = topics
    .filter((topic) => {
      const title = String(topic.title || '').trim().toLowerCase()
      if (usedTopicIds.has(topic.id)) return false
      if (title && usedTitles.has(title)) return false
      return true
    })
    .map((topic) => ({
      key: `topic-${topic.id}`,
      kind: 'topic',
      gameId: topic.gameId || null,
      topicId: topic.id,
      title: topic.title || 'Untitled',
      body: topic.body || '',
      coverImage: topic.coverImage || null,
      image: topic.image || null,
      video: topic.video || null,
      visible: topic.visible !== false,
      topic,
      game: null,
    }))

  return [...fromGames, ...extras]
}

export function HowToPlayPage() {
  const navigate = useNavigate()
  const { games, topics, updateTopic, deleteTopic, isResourceLoading, isLoaded } = useContent()
  const [query, setQuery] = useState('')
  const [confirm, setConfirm] = useState(null)

  usePageHeader({ title: 'How to Play' })

  const rows = useMemo(() => buildRows(games, topics), [games, topics])

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) => `${row.title} ${row.body}`.toLowerCase().includes(q))
  }, [query, rows])

  function openRow(row) {
    if (row.topicId) {
      navigate(paths.editHowToPlay(row.topicId))
      return
    }
    navigate(`${paths.addHowToPlay}?game=${row.gameId}&title=${encodeURIComponent(row.title)}`)
  }

  if (
    (isResourceLoading('games', games) || isResourceLoading('topics', topics))
    && !games.length
    && !topics.length
  ) {
    return <CategoriesShimmer />
  }

  if (isLoaded('games') && isLoaded('topics') && !rows.length) {
    return (
      <div className="page">
        <EmptyState
          icon={BookOpen}
          title="No How to Play entries yet"
          description="Add games first, or create a How to Play guide for a challenge type."
          action={(
            <Button onClick={() => navigate(paths.addHowToPlay)}>
              <Plus size={16} /> Add How to Play
            </Button>
          )}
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
            placeholder="Search games / challenge types"
          />
        </label>
        <Button onClick={() => navigate(paths.addHowToPlay)}>
          <Plus size={16} /> Add How to Play
        </Button>
      </div>

      <p className="field-hint howto-list-hint">
        These guides appear in the app. Games you add show up here automatically — tap one to edit media and steps.
        Challenge types already include: {CHALLENGE_TYPES.slice(0, 4).join(', ')}, and more.
      </p>

      <section className="table-card card">
        {visibleRows.length ? (
          <table className="data-table">
            <thead>
              <tr>
                <th></th>
                <th><Tx>Game / Challenge</Tx></th>
                <th><Tx>Steps</Tx></th>
                <th><Tx>Media</Tx></th>
                <th><Tx>Visible</Tx></th>
                <th><Tx>Actions</Tx></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const stepCount = String(row.body || '')
                  .split(/\n+/)
                  .map((line) => line.trim())
                  .filter(Boolean).length
                return (
                  <tr key={row.key} className="is-clickable" onClick={() => openRow(row)}>
                    <td>{thumb(row.title, row.coverImage, row.image, row.video)}</td>
                    <td>
                      <strong>{row.title}</strong>
                      {row.kind === 'game' && !row.topicId ? (
                        <div className="muted-meta">Needs How to Play setup</div>
                      ) : null}
                    </td>
                    <td>{stepCount ? `${stepCount} steps` : '—'}</td>
                    <td>{row.video ? 'Video' : row.image ? 'Image' : '—'}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      {row.topicId ? (
                        <Toggle
                          checked={row.visible}
                          onChange={(visible) => updateTopic(row.topicId, { visible })}
                        />
                      ) : (
                        <span className="status-muted">—</span>
                      )}
                    </td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="icon-row">
                        <button className="icon-btn ghost" onClick={() => openRow(row)} aria-label="Edit">
                          <Pencil size={16} />
                        </button>
                        <button className="icon-btn ghost" onClick={() => openRow(row)} aria-label="Open">
                          <ChevronRight size={16} />
                        </button>
                        {row.topicId ? (
                          <MoreMenu
                            items={[
                              { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openRow(row) },
                              {
                                label: 'Delete',
                                icon: <Trash2 size={14} />,
                                danger: true,
                                onClick: () => setConfirm(row),
                              },
                            ]}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No matches"
            description="Try another search, or add a new How to Play guide."
          />
        )}
      </section>

      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.title}
        title="Delete How to Play?"
        message={`This will permanently delete the How to Play guide for '${confirm?.title || 'this game'}'.`}
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          if (confirm?.topicId) await deleteTopic(confirm.topicId)
          setConfirm(null)
        }}
      />
    </div>
  )
}
