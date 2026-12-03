import { useRef, useState } from 'react'
import { mediaApi } from '@/services/admin'
import { useLocale } from '@/i18n/locale'

export function Dropzone({
  value,
  onChange,
  accept = 'image/*',
  label = '+ Drop image here or browse media library',
}) {
  const inputRef = useRef(null)
  const { t } = useLocale()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function readFile(file) {
    if (!file) return
    const allowed = accept.split(',').map((item) => item.trim())
    const ok = allowed.some((rule) => (
      rule === '*/*' ||
      file.type === rule ||
      (rule.endsWith('/*') && file.type.startsWith(rule.replace('/*', '/')))
    ))
    if (!ok) return

    setError('')
    setUploading(true)
    try {
      const uploaded = await mediaApi.upload(file)
      onChange(uploaded.src || uploaded.url || uploaded.image)
    } catch (err) {
      setError(err.message || t('Upload failed'))
    } finally {
      setUploading(false)
    }
  }

  const isVideo = typeof value === 'string' && (value.includes('.mp4') || value.includes('.webm') || value.startsWith('data:video'))

  return (
    <div>
      <button
        type="button"
        className={dragging ? 'dropzone is-dragging' : 'dropzone'}
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          readFile(event.dataTransfer.files[0])
        }}
      >
        {uploading ? (
          <span>{t('Uploading to media library...')}</span>
        ) : value ? (
          isVideo ? (
            <video src={value} className="dropzone-preview" controls />
          ) : (
            <img src={value} alt={t('Uploaded preview')} className="dropzone-preview" />
          )
        ) : (
          <span>{t(label)}</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(event) => readFile(event.target.files[0])}
        />
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  )
}
