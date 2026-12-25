type Props = {
  value: number
  max: number
  /** Fill colour, e.g. 'var(--color-protein)'. */
  color: string
  trackColor?: string
  /** Height defaults to 10px; pass layout classes here (e.g. a grid-area). */
  className?: string
}

// Horizontal progress meter, fully rounded, capped at 100%. The fill is as long as the track and slides in from the
// left. Not a Recharts bar: that one redraws in JS on every frame, which stutters on phones.
// Decorative: the numbers next to it carry the meaning for screen readers.
export const ProgressBar = ({ value, max, color, trackColor = "var(--color-canvas)", className = "" }: Props) => {
  const share = max > 0 ? Math.min(Math.max(0, value) / max, 1) : 0
  return (
    <div
      className={`h-2.5 min-w-7.5 overflow-hidden rounded-sm ${className}`}
      style={{ background: trackColor }}
      aria-hidden
    >
      <div
        className="h-full animate-fill rounded-sm transition-transform duration-600 ease-out"
        style={{ background: color, transform: `translateX(${(share - 1) * 100}%)` }}
      />
    </div>
  )
}
