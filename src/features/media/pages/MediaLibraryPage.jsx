import { useMemo, useRef, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { ImagePlus, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useContent } from '@/features/content/context/ContentContext'
import { createId } from '@/features/content/data/store'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { useLocale } from '@/i18n/locale'

function formatFileSize(bytes) {
  return `${Math.max(bytes / (1024 * 1024), 0.1).toFixed(1)} MB`
}

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'image', label: 'Images' },
  { id: 'video', label: 'Videos' },
  { id: 'audio', label: 'Audio' },
]

function counts(media) {
  return {
    all: media.length,
    image: media.filter((item) => item.type === 'image').length,
    video: media.filter((item) => item.type === 'video').length,
    audio: media.filter((item) => item.type === 'audio').length,
  }
}

function fileType(file) {
  if (file.type.startsWith('video')) return 'video'
  if (file.type.startsWith('audio')) return 'audio'
  return 'image'
}

export function MediaCard({ item, selected, onClick }) {
  const { t } = useLocale()
  return (
    <button type="button" className={selected ? 'media-card is-selected' : 'media-card'} onClick={onClick}>
      <div className="media-thumb">{item.type === 'image' ? 'IMG' : item.type === 'video' ? 'VID' : 'AUD'}</div>
      <strong>{item.name}</strong>
      <p>
        {item.size} - {t('Used in {{count}} challenges', { count: item.usedIn })}
      </p>
    </button>
  )
}

export function UploadMediaModal({ open, onClose }) {
  const { addMedia } = useContent()
  const { t } = useLocale()
  const inputRef = useRef(null)
  const [queue, setQueue] = useState([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  function addFiles(fileList) {
    const next = Array.from(fileList).map((file) => ({
      id: createId('media'),
      name: file.name,
      type: fileType(file),
      size: formatFileSize(file.size),
      usedIn: 0,
      src: URL.createObjectURL(file),
      file,
    }))
    setQueue((prev) => [...prev, ...next])
  }

  async function uploadAll() {
    setError('')
    setUploading(true)
    try {
      await addMedia(queue)
      setQueue([])
      onClose()
    } catch (err) {
      setError(err.message || t('Upload failed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} className="media-modal">
      <h2>{t('Upload Media')}</h2>
      <p className="modal-copy">{t('Supported: Images (JPG, PNG, WebP) - Videos (MP4) - Audio (MP3) - Max 50MB per file')}</p>
      <button
        type="button"
        className="dropzone"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          addFiles(event.dataTransfer.files)
        }}
      >
        {t('Drop files here or click to browse')}
      </button>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept="image/*,video/mp4,audio/mp3"
        onChange={(event) => addFiles(event.target.files)}
      />
      <div className="upload-queue">
        {queue.map((item) => (
          <div key={item.id} className="queue-row">
            <span className="queue-dot" />
            <div>
              <strong>{item.name}</strong>
              <p>
                {item.size} - {item.type}
              </p>
            </div>
          </div>
        ))}
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <Button className="btn-pill" loading={uploading} disabled={!queue.length} onClick={uploadAll}>
        {uploading ? 'Uploading...' : 'Upload All'}
      </Button>
      <button type="button" className="modal-x" onClick={onClose} aria-label={t('Close')}>
        ×
      </button>
    </Modal>
  )
}

export function SelectMediaModal({ open, onClose, onSelect }) {
  const { media, isResourceLoading } = useContent()
  const { t } = useLocale()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const tally = counts(media)
  const loading = isResourceLoading('media', media)
  const rows = media.filter((item) => (tab === 'all' || item.type === tab) && item.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <Modal open={open} onClose={onClose} className="media-modal wide">
      <h2>{t('Select Media')}</h2>
      <p className="modal-copy">{t('Choose from library or upload new')}</p>
      <div className="media-tabs">
        {tabs.map((item) => (
          <button key={item.id} type="button" className={tab === item.id ? 'tab is-on' : 'tab'} onClick={() => setTab(item.id)}>
            {t(item.label)} ({tally[item.id]})
          </button>
        ))}
      </div>
      <label className="search-field">
        <Search size={16} />
        <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search media..." />
      </label>
      {loading ? (
        <div className="media-grid compact" aria-busy="true">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="media-card card shimmer-card">
              <span className="shimmer shimmer-thumb" aria-hidden="true" />
              <span className="shimmer shimmer-line shimmer-w-70" aria-hidden="true" />
              <span className="shimmer shimmer-line shimmer-w-40" aria-hidden="true" />
            </div>
          ))}
        </div>
      ) : (
        <div className="media-grid compact">
          {rows.slice(0, 8).map((item) => (
            <MediaCard key={item.id} item={item} selected={selected === item.id} onClick={() => setSelected(item.id)} />
          ))}
          {!rows.length ? (
            <p className="modal-copy" style={{ gridColumn: '1 / -1' }}>{t('No media in this tab yet.')}</p>
          ) : null}
        </div>
      )}
      <Button
        className="btn-pill"
        disabled={!selected || loading}
        onClick={() => {
          onSelect(media.find((item) => item.id === selected))
          onClose()
        }}
      >
        Select
      </Button>
      <button type="button" className="modal-x" onClick={onClose} aria-label={t('Close')}>
        ×
      </button>
    </Modal>
  )
}

export function MediaLibraryPage() {
  const { media, isResourceLoading, isLoaded } = useContent()
  const { t } = useLocale()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const tally = counts(media)
  const rows = useMemo(
    () => media.filter((item) => (tab === 'all' || item.type === tab) && item.name.toLowerCase().includes(query.toLowerCase())),
    [media, query, tab],
  )

  return (
    <PageDataGate loading={isResourceLoading('media', media)} hasData={media.length > 0 || isLoaded('media')} variant="cards" rows={8}>
      <div className="page">
        <div className="toolbar">
          <div className="media-tabs">
            {tabs.map((item) => (
              <button key={item.id} type="button" className={tab === item.id ? 'tab is-on' : 'tab'} onClick={() => setTab(item.id)}>
                {t(item.label)} ({tally[item.id]})
              </button>
            ))}
          </div>
          <label className="search-field">
            <Search size={18} />
            <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search media..." />
          </label>
          <Button onClick={() => setUploadOpen(true)}>
            <Plus size={16} /> {t('Upload Media')}
          </Button>
        </div>
        <DataBody
          loading={isResourceLoading('media', media)}
          items={rows}
          emptyIcon={ImagePlus}
          emptyTitle={media.length ? 'No media matches your search' : 'Media library is empty'}
          emptyDescription={media.length ? 'Try another tab or search term.' : 'Upload images, videos, or audio to use across games and challenges.'}
          emptyAction={(
            <Button onClick={() => setUploadOpen(true)}>
              <Plus size={16} /> {t('Upload Media')}
            </Button>
          )}
        >
          <div className="media-grid">
            {rows.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </DataBody>
        <UploadMediaModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
      </div>
    </PageDataGate>
  )
}
