/** Brings it to the top of the page, without the glide for people who ask for less motion. */
export const scrollIntoViewSmooth = (el: Element | null | undefined) => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  el?.scrollIntoView({ behavior: still ? "auto" : "smooth" })
}
