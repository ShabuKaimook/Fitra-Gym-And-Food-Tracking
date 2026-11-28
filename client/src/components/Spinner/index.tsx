type Props = {
  /** Size and colour, e.g. "size-5 text-on-primary" in a button. Default: 32px, orange. */
  className?: string
  /** Read by screen readers. "" = decorative, when text beside it already says what's loading. */
  label?: string
  /** Next to text (in a button): just the dumbbell, bobbing around the centre so it lines up with the
   * label. Without it: the full lift with a floor shadow, for a spinner on its own. */
  inline?: boolean
}

const Dumbbell = ({ className }: { className: string }) => (
  <g fill="currentColor" className={className}>
    <rect x="10" y="22.5" width="28" height="3" rx="1.5" />
    <rect x="12.5" y="15" width="4.5" height="18" rx="1.8" />
    <rect x="31" y="15" width="4.5" height="18" rx="1.8" />
    <rect x="8" y="18" width="3.5" height="12" rx="1.5" />
    <rect x="36.5" y="18" width="3.5" height="12" rx="1.5" />
  </g>
)

// Loading spinner (a dumbbell being lifted). Draws in currentColor, so it works on any background.
// Reduced motion slows it down rather than stopping it, so it still shows something is happening.
export const Spinner = ({ className = 'size-8 text-primary', label = 'Loading', inline = false }: Props) => (
  <svg
    // Inline crops to the dumbbell (plus room to bob), so it fills the box and sits on the text's centre.
    viewBox={inline ? '6 6 36 36' : '0 0 48 48'}
    {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })}
    className={`inline-block flex-none ${className}`}
  >
    {inline ? (
      <Dumbbell className="animate-bob motion-reduce:[animation-duration:1s]" />
    ) : (
      <>
        <ellipse
          cx="24"
          cy="42"
          rx="13"
          ry="1.6"
          fill="currentColor"
          className="origin-center animate-lift-shadow opacity-25 [transform-box:fill-box] motion-reduce:[animation-duration:2s]"
        />
        <Dumbbell className="translate-y-1 animate-lift motion-reduce:[animation-duration:2s]" />
      </>
    )}
  </svg>
)
