export function AppMark({ size = 28 }) {
  return (
    <img
      src="/hcis-logo.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-[22%] border border-line bg-card"
    />
  )
}

export function Brand({ subtitle }) {
  return (
    <div className="flex items-center gap-2.5">
      <AppMark />
      <span className="text-[15px] font-medium text-ink">HCIS Mobile</span>
      {subtitle && (
        <>
          <span className="h-4 w-px bg-line-strong" />
          <span className="text-sm text-ink-3">{subtitle}</span>
        </>
      )}
    </div>
  )
}

export function AndroidGlyph({ size = 20, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48A5.84 5.84 0 0 0 12 1.5c-.73 0-1.42.14-2.06.38L8.46.41c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.3 1.3A5.957 5.957 0 0 0 6 7h12a5.957 5.957 0 0 0-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z" />
    </svg>
  )
}
