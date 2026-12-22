const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })

/** A number short enough for a tight spot: 200, 1.5k, 100.5k, 1.5M. */
export const shortNumber = (n: number) => compact.format(n).replace("K", "k")
