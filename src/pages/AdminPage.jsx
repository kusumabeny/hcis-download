import { useState, useRef } from 'react'
import {
  ArrowLeft, Apple, Download, Eye, RotateCcw, CheckCircle2, AlertCircle,
  LogOut, FileUp, X, File, History, Trash2, ChevronDown, Info, RefreshCw,
} from 'lucide-react'
import defaultData from '../data/releases.json'
import { AppMark, AndroidGlyph } from '../components/Brand'
import { formatReleaseDate } from '../lib/format'

const defaultForm = (data) => ({
  android: { ...data.android, history: data.android.history ?? [] },
  ios: { ...data.ios, history: data.ios.history ?? [] },
  appName: data.appName,
  appTagline: data.appTagline,
})

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const inputClass = 'w-full rounded-[10px] border border-line-strong bg-card px-3.5 text-sm text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3 focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/15 disabled:cursor-not-allowed disabled:bg-raised disabled:text-ink-3'
const ghostBtn = 'inline-flex h-9 items-center gap-2 rounded-[10px] px-3 text-[13px] font-medium text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink'
const secondaryBtn = 'inline-flex h-9 items-center gap-2 rounded-[10px] border border-line-strong bg-card px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-raised'

function Field({ label, id, type = 'text', value, onChange, placeholder, hint, disabled, mono, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className={`text-[13px] font-medium ${disabled ? 'text-ink-3' : 'text-ink-2'}`}>
        {label}
      </label>
      <input
        id={id} type={type} disabled={disabled}
        className={`${inputClass} h-10 ${mono ? 'font-mono tabular-nums' : ''}`}
        value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      />
      {hint && <p className="text-xs text-ink-3">{hint}</p>}
    </div>
  )
}

function ChangelogField({ platform, data, update, disabled, showToast }) {
  const [loading, setLoading] = useState(false)

  const fetchChangelog = async () => {
    if (!data.version) return showToast('error', 'Isi versi terlebih dahulu')
    setLoading(true)
    try {
      const response = await fetch(`/api/changelog?version=${encodeURIComponent(data.version)}`)
      const result = await response.json()
      if (!response.ok) {
        const available = result.availableVersions?.length
          ? ` Tersedia: ${result.availableVersions.join(', ')}.`
          : ''
        throw new Error(`${result.error || 'Changelog tidak ditemukan'}${available}`)
      }
      update('changelog', result.changelog)
      showToast('success', `Changelog v${result.version} diambil dari GitHub`)
    } catch (error) {
      showToast('error', error.message || 'Gagal mengambil changelog dari GitHub')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-1.5 md:col-span-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${platform}-changelog`} className={`text-[13px] font-medium ${disabled ? 'text-ink-3' : 'text-ink-2'}`}>
          Catatan rilis
        </label>
        <button
          type="button" onClick={fetchChangelog} disabled={disabled || loading}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-accent-ink transition-colors duration-150 hover:bg-accent-soft disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:bg-transparent"
        >
          <RefreshCw size={14} strokeWidth={1.5} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Mengambil' : 'Ambil dari CHANGELOG.md'}
        </button>
      </div>
      <textarea
        id={`${platform}-changelog`} rows={3} disabled={disabled}
        className={`${inputClass} resize-y py-2.5 leading-relaxed`}
        value={data.changelog ?? ''} onChange={(e) => update('changelog', e.target.value)}
        placeholder="Satu perubahan per baris"
      />
      <p className="text-xs text-ink-3">
        Mengambil bagian <span className="font-mono">v{data.version || '…'}</span> dari CHANGELOG.md di repository HCIS-mobile
      </p>
    </div>
  )
}

function EnableSwitch({ enabled, onChange }) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13px] text-ink-2">
      {enabled ? 'Tampil di halaman download' : 'Disembunyikan'}
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative h-5 w-9 rounded-full transition-colors duration-150 ${enabled ? 'bg-accent' : 'bg-line-strong'}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-transform duration-150 ease-out ${enabled ? 'translate-x-4' : ''}`} />
      </button>
    </label>
  )
}

function FileUploader({ platform, disabled, onUploaded }) {
  const inputRef = useRef(null)
  const [state, setState] = useState('idle') // idle | uploading | done | error
  const [progress, setProgress] = useState(0)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [dragging, setDragging] = useState(false)

  const accept = platform === 'android' ? '.apk,.aab' : '.ipa'
  const label = platform === 'android' ? 'APK atau AAB' : 'IPA'

  const doUpload = (file) => {
    if (!file) return
    setState('uploading')
    setProgress(0)
    setErrorMsg('')

    const formData = new FormData()
    formData.append('file', file)

    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/upload/${platform}`)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100))
    }

    xhr.onload = () => {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText)
        const meta = { version: res.version, minOs: res.minOs }
        setUploadedFile({ name: file.name, size: file.size, url: res.url, meta })
        setState('done')
        onUploaded({
          url: res.url,
          fileSize: res.fileSize,
          version: res.version,
          minOs: res.minOs,
        })
      } else {
        const res = JSON.parse(xhr.responseText)
        setErrorMsg(res.error || 'Upload gagal')
        setState('error')
      }
    }

    xhr.onerror = () => {
      setErrorMsg('Koneksi ke server gagal. Pastikan server berjalan.')
      setState('error')
    }

    xhr.send(formData)
  }

  const handleChange = (e) => doUpload(e.target.files?.[0])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (!disabled) doUpload(e.dataTransfer.files?.[0])
  }

  const handleClear = () => {
    setState('idle')
    setUploadedFile(null)
    setProgress(0)
    if (inputRef.current) inputRef.current.value = ''
  }

  if (disabled) return null

  return (
    <div className="flex flex-col gap-1.5 md:col-span-4">
      <span className="text-[13px] font-medium text-ink-2">File {label}</span>

      {state === 'idle' && (
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click() } }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer items-center gap-4 rounded-xl border border-dashed px-5 py-5 transition-colors duration-150
            ${dragging ? 'border-accent bg-accent-soft' : 'border-line-strong hover:bg-page'}`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-raised text-ink-3">
            <FileUp size={18} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm text-ink-2">
              Tarik file ke sini atau <span className="font-medium text-accent-ink">pilih file</span>
            </p>
            <p className="mt-0.5 text-xs text-ink-3">{label}, maksimal 500 MB. Versi, ukuran dan minimum OS terisi otomatis.</p>
          </div>
          <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
        </div>
      )}

      {state === 'uploading' && (
        <div className="flex flex-col gap-3 rounded-xl border border-line px-5 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-2">Mengupload</span>
            <span className="font-mono text-ink tabular-nums">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
            <div className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-150" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>
      )}

      {state === 'done' && uploadedFile && (
        <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-raised text-ink-2">
            <File size={18} strokeWidth={1.5} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{uploadedFile.name}</p>
            <p className="mt-0.5 flex flex-wrap gap-x-3 font-mono text-xs text-ink-3 tabular-nums">
              <span>{formatBytes(uploadedFile.size)}</span>
              {uploadedFile.meta?.version && <span>v{uploadedFile.meta.version}</span>}
              {uploadedFile.meta?.minOs && <span>{uploadedFile.meta.minOs}</span>}
              {!uploadedFile.meta?.version && !uploadedFile.meta?.minOs && <span className="font-sans">Metadata tidak ditemukan, isi manual</span>}
            </p>
          </div>
          <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 text-green-600" />
          <button onClick={handleClear} aria-label="Hapus pilihan file" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink">
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {state === 'error' && (
        <div className="flex items-center gap-3 rounded-xl border border-red-600/20 bg-red-50 px-4 py-3">
          <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 text-red-600" />
          <p className="flex-1 text-sm text-red-700">{errorMsg}</p>
          <button onClick={handleClear} aria-label="Tutup" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-red-600 transition-colors duration-150 hover:bg-red-100">
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  )
}

function HistoryPanel({ history, onDelete }) {
  const [open, setOpen] = useState(false)
  if (!history || history.length === 0) return (
    <p className="text-[13px] text-ink-3">Belum ada riwayat versi. Versi lama masuk ke riwayat otomatis saat Anda menyimpan versi baru.</p>
  )
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="-mx-2 flex h-9 items-center gap-2.5 rounded-lg px-2 text-[13px] font-medium text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
      >
        <History size={16} strokeWidth={1.5} className="text-ink-3" />
        Riwayat versi
        <span className="font-mono text-xs font-normal text-ink-3 tabular-nums">{history.length}</span>
        <ChevronDown size={16} strokeWidth={1.5} className={`text-ink-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
          {history.map((h, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-3 font-mono text-[13px] tabular-nums">
                  <span className="font-medium text-ink">v{h.version}</span>
                  <span className="text-xs text-ink-3">{formatReleaseDate(h.releaseDate, h.releaseTime)}</span>
                  {h.fileSize && <span className="text-xs text-ink-3">{h.fileSize}</span>}
                </p>
                {h.changelog && <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-ink-3">{h.changelog}</p>}
              </div>
              <button
                type="button"
                onClick={() => onDelete(i)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 hover:bg-red-50 hover:text-red-600"
                aria-label={`Hapus v${h.version} dari riwayat`}
                title="Hapus dari riwayat"
              >
                <Trash2 size={16} strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Panel({ icon, title, action, muted, children }) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-line bg-card ${muted ? 'opacity-70' : ''}`}>
      <header className="flex h-16 items-center justify-between gap-4 border-b border-line px-6">
        <div className="flex items-center gap-3">
          {icon && <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-raised text-ink-2">{icon}</div>}
          <h2 className="text-[15px] font-medium text-ink">{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

function PlatformSection({ title, platform, form, setForm, setDirty, icon, showToast }) {
  const data = form[platform]
  const disabled = !data.enabled

  const update = (key, val) => {
    setForm((prev) => ({ ...prev, [platform]: { ...prev[platform], [key]: val } }))
    setDirty(true)
  }

  const handleUploaded = ({ url, fileSize, version, minOs }) => {
    setForm((prev) => {
      const updated = { ...prev[platform], downloadUrl: url }
      if (fileSize) updated.fileSize = fileSize
      if (version) updated.version = version
      if (minOs) updated.minOsVersion = minOs
      return { ...prev, [platform]: updated }
    })
    setDirty(true)
    const filled = [version && 'versi', minOs && 'minimum OS', 'ukuran file'].filter(Boolean)
    showToast('success', `Upload selesai. Terisi otomatis: ${filled.join(', ')}`)
  }

  return (
    <Panel
      icon={icon}
      title={title}
      muted={disabled}
      action={<EnableSwitch enabled={data.enabled} onChange={(v) => update('enabled', v)} />}
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 p-6 md:grid-cols-4">
        <Field
          label="Versi" id={`${platform}-version`} value={data.version} mono
          onChange={(v) => update('version', v)} placeholder="1.0.0" disabled={disabled}
          className="md:col-span-2"
        />
        <Field
          label="Tanggal rilis" id={`${platform}-date`} type="date" mono
          value={data.releaseDate} onChange={(v) => update('releaseDate', v)} disabled={disabled}
        />
        <Field
          label="Jam rilis" id={`${platform}-time`} type="time" mono
          value={data.releaseTime ?? ''} onChange={(v) => update('releaseTime', v)} disabled={disabled}
        />

        <FileUploader platform={platform} disabled={disabled} onUploaded={handleUploaded} />

        <Field
          label="URL file" id={`${platform}-url`} value={data.downloadUrl} mono
          onChange={(v) => update('downloadUrl', v)} placeholder="/downloads/hcis-android.apk"
          hint="Terisi otomatis setelah upload" disabled={disabled}
          className="md:col-span-2"
        />
        <Field
          label="Ukuran file" id={`${platform}-size`} value={data.fileSize} mono
          onChange={(v) => update('fileSize', v)} placeholder="45 MB" disabled={disabled}
        />
        <Field
          label="Minimum OS" id={`${platform}-os`} value={data.minOsVersion}
          onChange={(v) => update('minOsVersion', v)} placeholder="Android 8.0+" disabled={disabled}
        />

        <ChangelogField platform={platform} data={data} update={update} disabled={disabled} showToast={showToast} />

        <div className="border-t border-line pt-4 md:col-span-4">
          <HistoryPanel
            history={data.history ?? []}
            onDelete={(idx) => {
              const newHistory = (data.history ?? []).filter((_, i) => i !== idx)
              update('history', newHistory)
            }}
          />
        </div>
      </div>
    </Panel>
  )
}

function Toast({ type, message, onClose }) {
  return (
    <div role="status" className="fixed bottom-20 right-6 z-50 flex max-w-md items-start gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
      {type === 'success'
        ? <CheckCircle2 size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-green-600" />
        : <AlertCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-red-600" />}
      <span className="flex-1 leading-relaxed">{message}</span>
      <button onClick={onClose} aria-label="Tutup" className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-3 hover:bg-raised hover:text-ink">
        <X size={14} strokeWidth={1.5} />
      </button>
    </div>
  )
}

export default function AdminPage({ releases, onSave, onBack, onLogout }) {
  const [form, setForm] = useState(defaultForm(releases))
  const [toast, setToast] = useState(null)
  const [dirty, setDirty] = useState(false)

  const handleChange = (updater) => {
    setForm(updater)
    setDirty(true)
  }

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  const handleSave = async () => {
    // Auto-push versi lama ke history jika versi berubah
    const updated = { ...form }
    for (const platform of ['android', 'ios']) {
      const prev = releases[platform]
      const curr = form[platform]
      if (prev.version && curr.version && prev.version !== curr.version && prev.downloadUrl && prev.downloadUrl !== '#') {
        const historyEntry = {
          version: prev.version,
          releaseDate: prev.releaseDate,
          releaseTime: prev.releaseTime,
          changelog: prev.changelog,
          fileSize: prev.fileSize,
        }
        updated[platform] = {
          ...curr,
          history: [historyEntry, ...(curr.history ?? [])].slice(0, 10),
        }
      }
    }
    try {
      await onSave(updated)
      setForm(defaultForm(updated))
      setDirty(false)
      showToast('success', 'Rilis tersimpan di server')
    } catch (error) {
      showToast('error', error.message || 'Gagal menyimpan data ke server')
    }
  }

  const handleReset = () => {
    setForm(defaultForm(defaultData))
    setDirty(false)
    showToast('success', 'Form dikembalikan ke data default')
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'releases.json'
    a.click()
    URL.revokeObjectURL(url)
    showToast('success', 'releases.json diunduh')
  }

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="sticky top-0 z-40 border-b border-line bg-card">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <button onClick={onBack} aria-label="Kembali ke halaman download" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink">
              <ArrowLeft size={18} strokeWidth={1.5} />
            </button>
            <AppMark size={28} />
            <div className="leading-tight">
              <p className="text-[15px] font-medium text-ink">Manajemen rilis</p>
              <p className="text-xs text-ink-3">HCIS Mobile</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onLogout} className={ghostBtn} title="Keluar dari admin">
              <LogOut size={16} strokeWidth={1.5} /> Keluar
            </button>
            <button onClick={handleReset} className={ghostBtn}>
              <RotateCcw size={16} strokeWidth={1.5} /> Reset
            </button>
            <span className="mx-1 h-5 w-px bg-line-strong" />
            <button onClick={handleExport} className={secondaryBtn}>
              <Download size={16} strokeWidth={1.5} /> Export JSON
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          <Panel title="Informasi aplikasi">
            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <Field label="Nama aplikasi" id="app-name" value={form.appName}
                onChange={(v) => handleChange((p) => ({ ...p, appName: v }))} placeholder="HCIS Mobile" />
              <Field label="Tagline" id="app-tagline" value={form.appTagline}
                onChange={(v) => handleChange((p) => ({ ...p, appTagline: v }))} placeholder="Human Capital Information System" />
            </div>
          </Panel>

          <PlatformSection title="Android" platform="android" form={form} setForm={setForm} setDirty={setDirty} icon={<AndroidGlyph size={16} />} showToast={showToast} />
          <PlatformSection title="iPhone dan iPad" platform="ios" form={form} setForm={setForm} setDirty={setDirty} icon={<Apple size={16} strokeWidth={1.5} />} showToast={showToast} />

          <p className="flex items-start gap-2.5 px-1 text-[13px] leading-relaxed text-ink-3">
            <Info size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
            <span>
              File yang diupload disimpan di <code className="font-mono text-ink-2">dist/downloads/</code>. Setelah upload, klik Simpan agar URL masuk ke konfigurasi.
            </span>
          </p>
        </div>
      </main>

      <div className="sticky bottom-0 z-40 border-t border-line bg-card">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-[13px] text-ink-2">
              <span className={`h-2 w-2 rounded-full ${dirty ? 'bg-accent' : 'bg-line-strong'}`} />
              {dirty ? 'Ada perubahan yang belum disimpan' : 'Semua perubahan tersimpan'}
            </span>
            <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink">
              <Eye size={14} strokeWidth={1.5} /> Lihat halaman download
            </button>
          </div>
          <button
            onClick={handleSave}
            disabled={!dirty}
            className={`inline-flex h-10 items-center rounded-[10px] px-5 text-sm font-medium transition-[background-color,color,transform] duration-150
              ${dirty ? 'bg-accent text-white hover:bg-accent-hover active:scale-[0.98]' : 'cursor-not-allowed bg-raised text-ink-3'}`}
          >
            Simpan
          </button>
        </div>
      </div>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  )
}
