// The signature element: a progress ring that fills as today's tasks get done.
export default function ProgressRing({ pct, size = 128, stroke = 10, children }) {
  const clamped = Math.min(100, Math.max(0, pct))
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (clamped / 100) * circumference
  const done = clamped >= 100

  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${pct}% of today complete`}>
      <svg width={size} height={size} className={`ring-svg${done ? ' is-done' : ''}`}>
        <defs>
          {/* A two-stop sweep rather than a flat stroke — the ring picks up light
              across its arc the way brushed metal does. Stop colours are themed
              from CSS (.ring-g1 / .ring-g2). */}
          <linearGradient id="ringSweep" x1="0" y1="0" x2="1" y2="1">
            <stop className="ring-g1" offset="0%" />
            <stop className="ring-g2" offset="100%" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
        <circle
          className="ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}
