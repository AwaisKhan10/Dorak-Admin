import { StarterQuestionsCard } from '@/features/challenges/components/StarterQuestionsCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, Target} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Fields'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { TableShimmer } from '@/components/ui/Shimmer'
import { DataBody } from '@/components/ui/DataReady'
import { isPlayable } from '../challengePayload'

export function ChallengesPage() {
  const { challenges, categories, games, seasons, updateChallenge, deleteChallenge, isResourceLoading } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gameId, setGameId] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState(null)

  const gameById = useMemo(() => new Map(games.map((row) => [row.id, row])), [games])
  const seasonById = useMemo(() => new Map(seasons.map((row) => [row.id, row])), [seasons])

  const rows = useMemo(() => {
    return challenges.filter((item) => {
      const game = gameById.get(item.gameId)
      const matchesQuery = `${item.title} ${game?.name || ''}`.toLowerCase().includes(query.toLowerCase())
      return (
        matchesQuery &&
        (!categoryId || item.categoryId === categoryId) &&
        (!gameId || item.gameId === gameId) &&
        (!difficulty || item.difficulty === difficulty) &&
        (!status || (status === 'active' ? item.active : !item.active))
      )
    })
  }, [categoryId, challenges, difficulty, gameById, gameId, query, status])

  if (isResourceLoading('challenges', challenges) && !challenges.length) {
    return <TableShimmer columns={7} rows={7} />
  }

  if (!challenges.length) {
    return (
      <div className="page">
        <StarterQuestionsCard />
        <EmptyState
          icon={Target}
          title="No challenges yet"
          description="Create your first challenge to start building your game content."
          action={(
            <Button onClick={() => navigate(paths.addChallenge)}>
              <Plus size={16} /> Add Challenge
            </Button>
          )}
        />
      </div>
    )
  }

  return (
    <div className="page">
        <StarterQuestionsCard />
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search challenges..." />
        </label>
        <SelectField value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          <option value="">All Categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </SelectField>
        <SelectField value={gameId} onChange={(event) => setGameId(event.target.value)}>
          <option value="">All Games</option>
          {games.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </SelectField>
        <SelectField value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
          <option value="">Difficulty</option>
          <option value="200">200</option>
          <option value="400">400</option>
          <option value="600">600</option>
        </SelectField>
        <SelectField value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Status</option>
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </SelectField>
        <Button onClick={() => navigate(paths.addChallenge)}>
          <Plus size={16} /> Add Challenge
        </Button>
      </div>

      <section className="table-card card">
        <DataBody
          loading={isResourceLoading('challenges', challenges)}
          items={rows}
          emptyIcon={Target}
          emptyTitle="No challenges match your filters"
          emptyDescription="Try clearing filters or create a new challenge."
          emptyAction={(
            <Button onClick={() => navigate(paths.addChallenge)}>
              <Plus size={16} /> Add Challenge
            </Button>
          )}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th></th>
                <th>Challenge</th>
                <th>Game</th>
                <th>Difficulty</th>
                <th>Variations</th>
                <th>Season</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
                const game = gameById.get(item.gameId)
                const season = seasonById.get(item.seasonId)
                return (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={item.active}
                        disabled={!item.active && !isPlayable({ ...item, active: true })}
                        onChange={() => updateChallenge(item.id, { active: !item.active })}
                      />
                    </td>
                    <td>{item.title}</td>
                    <td>{game?.name || '-'}</td>
                    <td>{item.difficulty || '-'}</td>
                    <td><strong>{Array.isArray(item.variations) ? item.variations.length : 0} variations</strong></td>
                    <td>{season?.name || '-'}</td>
                    <td className={item.active ? 'status-green' : 'status-muted'}>{item.active ? 'Active' : 'Hidden'}</td>
                    <td>
                      <div className="icon-row">
                        <button className="icon-btn ghost" onClick={() => navigate(paths.editChallenge(item.id))} aria-label="Edit">
                          <Pencil size={16} />
                        </button>
                        <MoreMenu
                          items={[
                            { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editChallenge(item.id)) },
                            { label: item.active ? 'Hide' : 'Show', icon: item.active ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => item.active || isPlayable({ ...item, active: true }) ? updateChallenge(item.id, { active: !item.active }) : navigate(paths.editChallenge(item.id)) },
                            { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </DataBody>
      </section>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.title}
        title="Delete Challenge?"
        message={`This will permanently delete '${confirm?.title || 'this challenge'}'.`}
        confirmLabel="Delete Challenge"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteChallenge(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
  )
}
