import { useState } from 'react'
import { Eye, EyeOff, AlertCircle, X, ArrowRight } from 'lucide-react'
import { AppMark, Brand } from '../components/Brand'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

export default function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')

    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem('hcis_admin_auth', '1')
        onSuccess()
      } else {
        setError('Password salah, coba lagi')
        setShaking(true)
        setPassword('')
        setTimeout(() => setShaking(false), 400)
      }
      setLoading(false)
    }, 400)
  }

  const canSubmit = password && !loading

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-6">
          <Brand subtitle="Admin" />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-6 py-16">
        <div className={`w-full max-w-sm ${shaking ? 'animate-shake' : ''}`}>
          <div className="rounded-2xl border border-line bg-card p-8">
            <AppMark size={40} />
            <h1 className="mt-6 text-xl font-medium text-ink">Masuk ke admin</h1>
            <p className="mt-1 text-sm text-ink-3">Kelola rilis Android dan iPhone di halaman download</p>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
              <label htmlFor="admin-password" className="text-[13px] font-medium text-ink-2">Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                  autoFocus
                  aria-invalid={Boolean(error)}
                  className={`h-11 w-full rounded-[10px] border bg-card px-3.5 pr-11 text-sm text-ink transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-3
                    ${error ? 'border-red-600/40 focus:ring-red-600/15' : 'border-line-strong focus:border-accent focus:ring-accent/15'}`}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink"
                >
                  {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>

              {error && (
                <p role="alert" className="flex items-center gap-2 text-[13px] text-red-600">
                  <AlertCircle size={16} strokeWidth={1.5} className="shrink-0" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!canSubmit}
                className={`mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-[background-color,color,transform] duration-150
                  ${canSubmit ? 'bg-accent text-white hover:bg-accent-hover active:scale-[0.98]' : 'cursor-not-allowed bg-raised text-ink-3'}`}
              >
                {loading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : null}
                {loading ? 'Memeriksa' : 'Masuk'}
                {!loading && <ArrowRight size={16} strokeWidth={1.5} />}
              </button>
            </form>
          </div>

          <div className="mt-4 flex items-center justify-between px-2 text-[13px]">
            <span className="text-ink-3">Khusus administrator HCIS</span>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="rounded-md text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink-3"
            >
              Lupa password?
            </button>
          </div>
        </div>
      </div>

      {showHelp && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-ink/30 px-6" onClick={() => setShowHelp(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-help-title"
            className="w-full max-w-sm rounded-2xl border border-line bg-card p-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="password-help-title" className="text-base font-medium text-ink">Pemulihan password</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-2">Password admin tidak bisa dikirim lewat email karena tersimpan di konfigurasi deployment.</p>
              </div>
              <button type="button" onClick={() => setShowHelp(false)} className="-mr-1.5 -mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-3 hover:bg-raised hover:text-ink" aria-label="Tutup">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-4 rounded-[10px] bg-page px-4 py-3 text-sm leading-relaxed text-ink-2">
              Minta administrator server mengatur <code className="font-mono text-[13px] text-ink">VITE_ADMIN_PASSWORD</code>, lalu build ulang dan restart aplikasi.
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-3">
              Instalasi default yang belum dikonfigurasi memakai password <code className="font-mono text-ink-2">admin123</code>.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
