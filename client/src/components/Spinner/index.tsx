type Props = {
  /** Size and colour, e.g. "size-5 text-on-primary" in a button. Default: 32px, orange. */
  className?: string
  /** Read by screen readers. "" = decorative, when text beside it already says what's loading. */
  label?: string
}

// Ease in and out on both halves of the lift.
const EASE = { calcMode: "spline", keyTimes: "0;0.5;1", keySplines: "0.42 0 0.58 1;0.42 0 0.58 1" } as const

// Loading spinner: a dumbbell being lifted, its floor shadow shrinking as it rises. Draws in currentColor,
// so it works on any background. Animated with SVG's own <animate> rather than CSS transforms: Firefox
// draws CSS-animated SVG on its own layer, and that layer's edges showed as faint lines around it.
// Reduced motion slows it down rather than stopping it, so it still shows something is happening.
export const Spinner = ({ className = "size-8 text-primary", label = "Loading" }: Props) => {
  const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? "2s" : "1s"
  return (
    <svg
      viewBox="0 0 48 48"
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
      // Own layer: the browser redraws only this box each frame, never the page around it. Without it,
      // Firefox at fractional zoom (e.g. 110%) left a faint seam where the redrawn patch met the page.
      className={`inline-block flex-none will-change-transform ${className}`}
    >
      <ellipse cx="24" cy="42" rx="13" ry="1.6" fill="currentColor" opacity="0.25">
        <animate attributeName="rx" values="13;7.8;13" dur={dur} repeatCount="indefinite" {...EASE} />
        <animate attributeName="opacity" values="0.25;0.1;0.25" dur={dur} repeatCount="indefinite" {...EASE} />
      </ellipse>
      <g fill="currentColor">
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 4;0 -10;0 4"
          dur={dur}
          repeatCount="indefinite"
          {...EASE}
        />
        <rect x="10" y="22.5" width="28" height="3" rx="1.5" />
        <rect x="12.5" y="15" width="4.5" height="18" rx="1.8" />
        <rect x="31" y="15" width="4.5" height="18" rx="1.8" />
        <rect x="8" y="18" width="3.5" height="12" rx="1.5" />
        <rect x="36.5" y="18" width="3.5" height="12" rx="1.5" />
      </g>
    </svg>
  )
}
