import { expect, test } from "bun:test"
import { shortNumber } from "./shortNumber"

test("shortNumber", () => {
  const cases: [number, string][] = [
    [0, "0"],
    [200, "200"],
    [999, "999"],
    [1000, "1k"],
    [1500, "1.5k"],
    [100_500, "100.5k"],
    [999_999, "1M"],
    [1_500_000, "1.5M"],
  ]
  for (const [n, text] of cases) expect(shortNumber(n)).toBe(text)
})
