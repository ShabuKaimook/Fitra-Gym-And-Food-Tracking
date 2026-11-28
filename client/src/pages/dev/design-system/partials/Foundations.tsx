import { useState } from "react"
import { Caption, Demo, Section } from "./Section"

// Tokens from index.css, grouped as in ai-docs/design-system.md. Hex values are read live below.
const COLOURS: { group: string; tokens: { name: string; use: string }[] }[] = [
  {
    group: "Brand",
    tokens: [
      { name: "primary", use: "Main action, progress, + button" },
      { name: "primary-hover", use: "Primary button hover" },
      { name: "primary-ink", use: "Orange text and links" },
      { name: "primary-100", use: "Hover tint, tinted borders" },
      { name: "primary-50", use: "Selected, soft buttons, active nav" },
    ],
  },
  {
    group: "Neutrals",
    tokens: [
      { name: "ink", use: "Text, big numbers" },
      { name: "ink-2", use: "Secondary text" },
      { name: "ink-3", use: "Placeholders, dashed outlines" },
      { name: "track", use: "Empty part of rings" },
      { name: "line", use: "Borders, dividers" },
      { name: "canvas", use: "Page background" },
      { name: "surface-2", use: "Inputs, inset areas" },
      { name: "surface", use: "Cards, sheets" },
    ],
  },
  {
    group: "Data",
    tokens: [
      { name: "protein", use: "Protein" },
      { name: "carbs", use: "Carbs" },
      { name: "fat", use: "Fat" },
      { name: "activity", use: "Steps, activity, active plan" },
      { name: "water", use: "Water" },
      { name: "sleep", use: "Sleep, recovery" },
    ],
  },
  {
    group: "Status",
    tokens: [
      { name: "danger", use: "Errors, delete" },
      { name: "success", use: "Completed, saved" },
    ],
  },
]

// Every text style is a step on Tailwind's default scale; tw is the class to use.
const TYPE = [
  { role: "Hero number", spec: "48 / 48 · 800", tw: "text-5xl", className: "text-5xl font-extrabold tracking-tight" },
  {
    role: "Screen title",
    spec: "24 / 32 · 800, desktop 30 / 36",
    tw: "text-2xl lg:text-3xl",
    className: "text-2xl font-extrabold tracking-tight lg:text-3xl",
  },
  {
    role: "Metric number",
    spec: "20 / 28 · 800, desktop 24 / 32",
    tw: "text-xl lg:text-2xl",
    className: "text-xl font-extrabold tabular-nums lg:text-2xl",
  },
  {
    role: "Card title, section title",
    spec: "18 / 28 · 700, desktop 16 / 24",
    tw: "type-card-title (text-lg, lg:text-base)",
    className: "type-card-title font-bold",
  },
  {
    role: "Body",
    spec: "16 / 24 · 500, desktop 14 / 20",
    tw: "type-body (text-base, lg:text-sm)",
    className: "type-body font-medium",
  },
  { role: "Secondary", spec: "12 / 16 · 500 · ink-2", tw: "text-xs", className: "text-xs font-medium text-ink-2" },
  { role: "Nav label", spec: "12 / 16 · 700", tw: "text-xs", className: "text-xs font-bold" },
  {
    role: "Typed input",
    spec: "16 / 24 · 500",
    tw: "text-base",
    className: "text-base font-medium",
  },
]

// Tailwind's default text sizes, for reference.
const TAILWIND_SCALE = [
  ["xs", 12],
  ["sm", 14],
  ["base", 16],
  ["lg", 18],
  ["xl", 20],
  ["2xl", 24],
  ["3xl", 30],
  ["4xl", 36],
  ["5xl", 48],
] as const

// Tailwind spacing steps the app uses for padding, margins and gaps (1 step = 4px).
const SPACING = [
  { step: "0.5", px: 2 },
  { step: "1", px: 4 },
  { step: "1.5", px: 6 },
  { step: "2", px: 8 },
  { step: "2.5", px: 10 },
  { step: "3", px: 12 },
  { step: "3.5", px: 14 },
  { step: "4", px: 16 },
  { step: "5", px: 20 },
  { step: "6", px: 24 },
  { step: "8", px: 32 },
]
// Tailwind's radius scale; a bigger radius means a higher level.
const RADII = [
  { name: "rounded-4xl", px: 32, use: "Hero card, dialog, sheet" },
  { name: "rounded-3xl", px: 24, use: "Card" },
  { name: "rounded-2xl", px: 16, use: "Button, input, tile, list row" },
  { name: "rounded-xl", px: 12, use: "Small button, icon box" },
  { name: "rounded-full", px: 9999, use: "Chip, badge, pill" },
]

// Every token's computed hex, so the page always shows what index.css says now. Read once on mount
// (a client-only app, so document is there).
const readTokenHexes = () => {
  const css = getComputedStyle(document.documentElement)
  const names = COLOURS.flatMap((g) => g.tokens.map((t) => t.name))
  return Object.fromEntries(names.map((n) => [n, css.getPropertyValue(`--color-${n}`).trim()]))
}

export const Foundations = () => {
  const [hex] = useState(readTokenHexes)
  return (
    <>
      <Section title="Typography" id="ds-type">
        <p className="m-0 text-xs text-ink-2">
          Nunito only, Tailwind's text scale only (no <code>text-xs</code>). Text you type into is{" "}
          <code>text-base</code> or larger, or iPhones zoom in. Numbers use <code>tabular-nums</code>. Sentence case
          everywhere.
        </p>
        <div className="flex flex-col divide-y divide-line-soft">
          {TYPE.map((t) => (
            <div key={t.role} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:items-baseline sm:gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold">{t.role}</span>
                <Caption>{t.spec}</Caption>
                <code className="w-fit rounded-md bg-surface-2 px-1.5 py-0.5 text-xs text-ink">{t.tw}</code>
              </div>
              <span className={`min-w-0 truncate ${t.className}`}>Hello 123</span>
            </div>
          ))}
        </div>
        <Demo name="Tailwind text scale" from="text-{name} · px">
          <div className="flex flex-col divide-y divide-line-soft">
            {TAILWIND_SCALE.map(([name, px]) => (
              <div key={name} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-3 py-1.5">
                <span className="flex items-baseline gap-1.5">
                  <code className="text-xs text-ink">{name}</code>
                  <Caption>{px}</Caption>
                </span>
                <span className="min-w-0 truncate leading-tight font-bold" style={{ fontSize: px }}>
                  Hello 123
                </span>
              </div>
            ))}
          </div>
        </Demo>
      </Section>

      <Section title="Colour" id="ds-colour">
        {COLOURS.map((g) => (
          <Demo key={g.group} name={g.group}>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
              {g.tokens.map((t) => (
                <div key={t.name} className="flex items-start gap-2.5">
                  <span
                    className="size-11 flex-none rounded-xl border border-line/80"
                    style={{ background: `var(--color-${t.name})` }}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-bold">{t.name}</span>
                    <code className="text-xs text-ink-2 uppercase">{hex[t.name]}</code>
                    <span className="text-xs leading-3.5 text-ink-3">{t.use}</span>
                  </span>
                </div>
              ))}
            </div>
          </Demo>
        ))}
      </Section>

      <Section title="Spacing and radius" id="ds-space">
        <Demo name="Spacing" from="p-* · m-* · gap-* (1 step = 4px)">
          <div className="flex flex-wrap items-end gap-5">
            {SPACING.map(({ step, px }) => (
              <div key={step} className="flex flex-col items-center gap-1.5">
                <span className="rounded-xs bg-primary" style={{ width: px, height: px }} />
                <code className="text-xs text-ink">{step}</code>
                <Caption>{px}px</Caption>
              </div>
            ))}
          </div>
        </Demo>
        <Demo name="Radius" from="Bigger radius = higher level">
          <div className="flex flex-wrap gap-4">
            {RADII.map((r) => (
              <div key={r.name} className="flex w-28 flex-col items-center gap-1.5 text-center">
                <span className="h-14 w-20 border-2 border-ink-3 bg-surface-2" style={{ borderRadius: r.px }} />
                <code className="text-xs text-ink">{r.name}</code>
                <Caption>{r.px === 9999 ? "full" : `${r.px}px`}</Caption>
                <Caption>{r.use}</Caption>
              </div>
            ))}
          </div>
        </Demo>
      </Section>
    </>
  )
}
