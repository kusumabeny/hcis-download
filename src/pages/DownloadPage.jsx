import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, Apple, Clock, QrCode, ChevronDown, History, ExternalLink, ArrowDown } from 'lucide-react'
import { AppMark, Brand, AndroidGlyph } from '../components/Brand'
import { formatReleaseDate } from '../lib/format'

const DEFAULT_IOS_PWA_URL = 'https://hcis.starcoms.co.id/mobile/'

const btnBase = 'inline-flex items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98]'
const btnPrimary = `${btnBase} h-10 px-4 bg-accent text-white hover:bg-accent-hover`
const btnSecondary = `${btnBase} h-10 px-4 border border-line-strong bg-card text-ink hover:bg-raised`

function Tag({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-raised text-ink-2',
    accent: 'bg-accent-soft text-accent-ink',
  }
  return (
    <span className={`inline-flex h-6 items-center rounded-md px-2 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

function Meta({ label, value, mono }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className={`text-sm text-ink ${mono ? 'font-mono tabular-nums' : ''}`}>{value || '-'}</dd>
    </div>
  )
}

function ChangeList({ value, dense }) {
  const items = (value || '').split(/\r?\n/).map((item) => item.replace(/^[-*+]\s+/, '').trim()).filter(Boolean)
  if (items.length === 0) return null
  return (
    <ul className={`flex flex-col ${dense ? 'gap-1.5 text-[13px]' : 'gap-2 text-sm'} leading-relaxed text-ink-2`}>
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-start gap-2.5">
          <span className={`${dense ? 'mt-2' : 'mt-[9px]'} h-1 w-1 shrink-0 rounded-full bg-ink-3`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Disclosure({ icon: Icon, label, count, open, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-[13px] font-medium text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
    >
      <Icon size={16} strokeWidth={1.5} className="text-ink-3" />
      <span>{label}</span>
      {count != null && <span className="font-mono text-xs text-ink-3 tabular-nums">{count}</span>}
      <ChevronDown size={16} strokeWidth={1.5} className={`ml-auto text-ink-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
    </button>
  )
}

function QRPanel({ url, label }) {
  const [open, setOpen] = useState(false)
  const fullUrl = url && url !== '#'
    ? (url.startsWith('http') ? url : `${window.location.origin}${url}`)
    : null

  if (!fullUrl) return null

  return (
    <div>
      <Disclosure icon={QrCode} label={open ? 'Sembunyikan QR code' : 'Tampilkan QR code'} open={open} onToggle={() => setOpen((v) => !v)} />
      {open && (
        <div className="flex flex-col items-center gap-3 pb-2 pt-3">
          <div className="rounded-xl border border-line bg-card p-3">
            <QRCodeSVG value={fullUrl} size={140} level="M" includeMargin={false} />
          </div>
          <p className="max-w-48 text-center text-xs text-ink-3">Pindai dengan kamera ponsel untuk membuka {label}</p>
        </div>
      )}
    </div>
  )
}

function getHistoryMonthKey(item) {
  return item.releaseDate?.slice(0, 7) || 'unknown'
}

function formatHistoryMonth(date) {
  if (!date) return 'Tanggal tidak diketahui'
  const parsed = new Date(`${date.slice(0, 7)}-01T00:00:00`)
  return Number.isNaN(parsed.getTime())
    ? 'Tanggal tidak diketahui'
    : new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(parsed)
}

function VersionHistory({ history }) {
  const [open, setOpen] = useState(false)
  const [expandedVersions, setExpandedVersions] = useState(() => new Set())
  const [expandedMonths, setExpandedMonths] = useState(() => new Set())
  if (!history || history.length === 0) return null

  const toggle = (setter) => (key) => {
    setter((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }
  const toggleVersion = toggle(setExpandedVersions)
  const toggleMonth = toggle(setExpandedMonths)

  const monthGroups = history.slice().reverse().reduce((groups, item, index) => {
    const monthKey = getHistoryMonthKey(item)
    const current = groups[groups.length - 1]
    if (current?.key === monthKey) current.items.push({ item, index })
    else groups.push({ key: monthKey, label: formatHistoryMonth(item.releaseDate), items: [{ item, index }] })
    return groups
  }, [])

  return (
    <div>
      <Disclosure icon={History} label="Riwayat versi" count={history.length} open={open} onToggle={() => setOpen((v) => !v)} />
      {open && (
        <div className="mt-2 rounded-xl border border-line bg-page px-3 py-1">
          {monthGroups.map((group) => {
            const monthExpanded = expandedMonths.has(group.key)
            return (
              <div key={group.key} className="not-first:border-t not-first:border-line">
                <button
                  type="button"
                  onClick={() => toggleMonth(group.key)}
                  aria-expanded={monthExpanded}
                  className="flex h-9 w-full items-center gap-2 text-left text-[13px] font-medium capitalize text-ink-2 transition-colors duration-150 hover:text-ink"
                >
                  {group.label}
                  <span className="font-mono text-xs font-normal text-ink-3 tabular-nums">{group.items.length}</span>
                  <ChevronDown size={16} strokeWidth={1.5} className={`ml-auto text-ink-3 transition-transform duration-150 ${monthExpanded ? 'rotate-180' : ''}`} />
                </button>
                {monthExpanded && (
                  <div className="pb-3">
                    {group.items.map(({ item: h, index }, itemIndex) => {
                      const versionKey = `${h.version}-${h.releaseDate}-${index}`
                      const expanded = expandedVersions.has(versionKey)
                      const last = itemIndex === group.items.length - 1
                      return (
                        <div key={versionKey} className="flex gap-3">
                          <div className="flex w-2 flex-col items-center">
                            <div className="mt-[9px] h-2 w-2 shrink-0 rounded-full border border-line-strong bg-card" />
                            {!last && <div className="mt-1 w-px flex-1 bg-line-strong" />}
                          </div>
                          <div className={`min-w-0 flex-1 ${last ? '' : 'pb-3'}`}>
                            <button
                              type="button"
                              onClick={() => toggleVersion(versionKey)}
                              aria-expanded={expanded}
                              className="flex min-h-6 w-full items-center gap-2 py-0.5 text-left text-[13px] transition-colors duration-150 hover:text-accent-ink"
                            >
                              <span className="font-mono font-medium text-ink tabular-nums">v{h.version}</span>
                              <span className="font-mono text-xs text-ink-3 tabular-nums">{formatReleaseDate(h.releaseDate, h.releaseTime)}</span>
                              {h.fileSize && <span className="font-mono text-xs text-ink-3 tabular-nums">{h.fileSize}</span>}
                              <ChevronDown size={14} strokeWidth={1.5} className={`ml-auto shrink-0 text-ink-3 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`} />
                            </button>
                            {expanded && h.changelog && (
                              <div className="mt-2"><ChangeList value={h.changelog} dense /></div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function PlatformCard({ icon, title, subtitle, detected, disabled, tag, children }) {
  return (
    <article
      className={`flex flex-col rounded-2xl border bg-card p-6 transition-colors duration-150
        ${detected ? 'border-accent/40' : 'border-line'}
        ${disabled ? 'opacity-70' : ''}`}
    >
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-raised text-ink-2">{icon}</div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-medium text-ink">{title}</h3>
          <p className="text-[13px] text-ink-3">{subtitle}</p>
        </div>
        {detected && !disabled ? <Tag tone="accent">Perangkat Anda</Tag> : tag}
      </header>
      {children}
    </article>
  )
}

function ComingSoon({ platform }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2 rounded-xl bg-page px-6 py-8 text-center">
      <Clock size={18} strokeWidth={1.5} className="text-ink-3" />
      <p className="text-sm font-medium text-ink-2">{platform} segera hadir</p>
      <p className="max-w-56 text-[13px] leading-relaxed text-ink-3">Platform ini belum tersedia. Pantau halaman ini untuk pembaruan.</p>
    </div>
  )
}

function WhatsNew({ value }) {
  if (!value) return null
  return (
    <section className="mt-6">
      <h4 className="mb-2 text-[13px] font-medium text-ink">Yang baru di versi ini</h4>
      <ChangeList value={value} />
    </section>
  )
}

function CardFooter({ children }) {
  return <div className="mt-6 flex flex-col gap-1 border-t border-line pt-3">{children}</div>
}

function AndroidCard({ data, detected }) {
  const disabled = !data.enabled
  return (
    <PlatformCard
      icon={<AndroidGlyph size={20} />}
      title="Android"
      subtitle="Paket APK"
      detected={detected}
      disabled={disabled}
      tag={disabled ? <Tag>Segera hadir</Tag> : null}
    >
      {disabled ? <ComingSoon platform="Android" /> : (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            <Meta label="Versi" value={`v${data.version}`} mono />
            <Meta label="Rilis" value={formatReleaseDate(data.releaseDate, data.releaseTime)} mono />
            <Meta label="Ukuran" value={data.fileSize} mono />
            <Meta label="Minimum" value={data.minOsVersion} />
          </dl>
          <WhatsNew value={data.changelog} />
          <div className="mt-6">
            <a
              href={data.downloadUrl || '#'}
              download
              onClick={(e) => { if (!data.downloadUrl || data.downloadUrl === '#') e.preventDefault() }}
              className={detected ? btnPrimary : btnSecondary}
            >
              <Download size={16} strokeWidth={1.5} />
              Download APK
            </a>
          </div>
          <CardFooter>
            <VersionHistory history={data.history} />
            <QRPanel url={data.downloadUrl} label="APK Android" />
          </CardFooter>
        </>
      )}
    </PlatformCard>
  )
}

function IosCard({ data, detected }) {
  const pwaUrl = data.pwaUrl || DEFAULT_IOS_PWA_URL
  return (
    <PlatformCard
      icon={<Apple size={20} strokeWidth={1.5} />}
      title="iPhone dan iPad"
      subtitle="Web app (PWA) lewat Safari"
      detected={detected}
      tag={<Tag>PWA</Tag>}
    >
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
        <Meta label="Versi" value={`v${data.version}`} mono />
        <Meta label="Rilis" value={formatReleaseDate(data.releaseDate, data.releaseTime)} mono />
        <Meta label="Minimum" value={data.minOsVersion} />
        <Meta label="Akses" value="Safari" />
      </dl>
      <p className="mt-6 rounded-xl bg-page px-4 py-3 text-[13px] leading-relaxed text-ink-2">
        Tidak perlu memasang file IPA. Buka HCIS di Safari, ketuk Bagikan, lalu pilih <span className="font-medium text-ink">Add to Home Screen</span>.
      </p>
      <WhatsNew value={data.changelog} />
      <div className="mt-6">
        <a href={pwaUrl} target="_blank" rel="noopener noreferrer" className={detected ? btnPrimary : btnSecondary}>
          <ExternalLink size={16} strokeWidth={1.5} />
          Buka HCIS di Safari
        </a>
      </div>
      <CardFooter>
        <VersionHistory history={data.history} />
        <QRPanel url={pwaUrl} label="HCIS PWA" />
      </CardFooter>
    </PlatformCard>
  )
}

function VersionRow({ icon, label, value, note, active }) {
  return (
    <div className={`flex h-14 items-center gap-3 rounded-xl px-4 ${active ? 'bg-card ring-1 ring-line' : ''}`}>
      <span className="text-ink-3">{icon}</span>
      <span className="text-sm text-ink-2">{label}</span>
      <span className="ml-auto text-right">
        <span className="block font-mono text-sm font-medium text-ink tabular-nums">{value}</span>
        <span className="block font-mono text-xs text-ink-3 tabular-nums">{note}</span>
      </span>
    </div>
  )
}

export default function DownloadPage({ releases, onAdminClick }) {
  const data = releases

  const ua = navigator.userAgent.toLowerCase()
  const isAndroid = /android/.test(ua)
  const isIos = /ipad|iphone|ipod/.test(ua)
  const iosPwaUrl = data.ios.pwaUrl || DEFAULT_IOS_PWA_URL
  const iosPwaAvailable = Boolean(iosPwaUrl)

  const detectedPlatform = isIos ? 'ios' : 'android'
  const detectedEnabled = isIos ? iosPwaAvailable : data.android.enabled
  const fallbackPlatform = data.android.enabled ? 'android' : iosPwaAvailable ? 'ios' : null
  const heroPlatform = detectedEnabled ? detectedPlatform : fallbackPlatform
  const heroData = heroPlatform === 'ios' ? data.ios : data.android
  const bothDisabled = !data.android.enabled && !iosPwaAvailable
  const heroUrl = heroPlatform === 'ios' ? iosPwaUrl : heroData?.downloadUrl

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Brand />
          <button
            onClick={onAdminClick}
            className="rounded-lg px-3 py-1.5 text-[13px] text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            Admin
          </button>
        </div>
      </header>

      <main className="flex-1 px-6">
        <section className="mx-auto grid max-w-5xl items-center gap-12 py-16 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div>
            <h1 className="text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-ink md:text-[52px]">
              {data.appName} untuk Android dan iPhone
            </h1>
            <p className="mt-5 max-w-md text-lg leading-[1.6] text-ink-2">
              Presensi, cuti dan pengajuan SPJ karyawan, langsung dari ponsel
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {bothDisabled ? (
                <span className={`${btnBase} h-11 cursor-default bg-raised px-5 text-ink-3`}>
                  <Clock size={16} strokeWidth={1.5} /> Aplikasi segera hadir
                </span>
              ) : (
                <a
                  href={heroUrl || '#'}
                  {...(heroPlatform === 'ios' ? { target: '_blank', rel: 'noopener noreferrer' } : { download: true })}
                  onClick={(e) => { if (!heroUrl || heroUrl === '#') e.preventDefault() }}
                  className={`${btnPrimary} h-11 px-5`}
                >
                  {heroPlatform === 'ios' ? <ExternalLink size={16} strokeWidth={1.5} /> : <Download size={16} strokeWidth={1.5} />}
                  {heroPlatform === 'ios' ? 'Buka HCIS di Safari' : 'Download untuk Android'}
                </a>
              )}
              <a href="#platform" className={`${btnSecondary} h-11 px-5`}>
                Semua platform
                <ArrowDown size={16} strokeWidth={1.5} />
              </a>
            </div>

            {!bothDisabled && heroData && (
              <p className="mt-4 font-mono text-xs text-ink-3 tabular-nums">
                v{heroData.version} · {formatReleaseDate(heroData.releaseDate, heroData.releaseTime)}
                {heroPlatform === 'android' && heroData.fileSize ? ` · ${heroData.fileSize}` : ''}
              </p>
            )}
          </div>

          <div className="rounded-[20px] border border-line bg-raised p-2">
            <div className="flex flex-col items-center px-6 pb-8 pt-10">
              <div className="rounded-[26px] shadow-[0_12px_32px_rgba(23,23,23,0.10),0_2px_4px_rgba(23,23,23,0.06)]">
                <AppMark size={112} />
              </div>
              <p className="mt-5 text-base font-medium text-ink">{data.appName}</p>
              <p className="mt-1 text-[13px] text-ink-3">Versi terkini</p>
            </div>
            <div className="flex flex-col gap-1">
              <VersionRow
                icon={<AndroidGlyph size={16} />}
                label="Android"
                value={data.android.enabled ? `v${data.android.version}` : 'Segera hadir'}
                note={data.android.enabled ? formatReleaseDate(data.android.releaseDate, data.android.releaseTime) : ''}
                active={heroPlatform === 'android'}
              />
              <VersionRow
                icon={<Apple size={16} strokeWidth={1.5} />}
                label="iPhone (PWA)"
                value={`v${data.ios.version}`}
                note={formatReleaseDate(data.ios.releaseDate, data.ios.releaseTime)}
                active={heroPlatform === 'ios'}
              />
            </div>
          </div>
        </section>

        <section id="platform" className="mx-auto max-w-5xl scroll-mt-8 pb-16">
          <h2 className="mb-4 text-sm font-medium text-ink-2">Semua platform</h2>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
            <AndroidCard data={data.android} detected={isAndroid} />
            <IosCard data={data.ios} detected={isIos} />
          </div>

          {(data.android.enabled || iosPwaAvailable) && (
            <p className="mt-8 max-w-2xl text-[13px] leading-relaxed text-ink-3">
              {data.android.enabled && <>Untuk memasang APK di Android, izinkan instalasi dari sumber tidak dikenal di pengaturan perangkat.</>}
              {data.android.enabled && iosPwaAvailable && ' '}
              {iosPwaAvailable && 'Di iPhone dan iPad, HCIS berjalan sebagai web app lewat Safari.'}
            </p>
          )}
        </section>
      </main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto flex h-12 max-w-5xl items-center px-6 text-xs text-ink-3">
          &copy; {new Date().getFullYear()} HCIS, {data.appTagline}
        </div>
      </footer>
    </div>
  )
}
