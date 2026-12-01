import { describe, expect, test } from "bun:test"
import { pageInfo, paginate } from "./usePagination"

const rows = Array.from({ length: 12 }, (_, i) => i + 1)
const at = (pageIndex: number, pageSize = 5) => ({ pageIndex, pageSize })

describe("paginate", () => {
  test("slices one page", () => {
    expect(paginate(rows, at(1))).toEqual([6, 7, 8, 9, 10])
  })

  test("the last page holds what's left; a page past the end shows the last one", () => {
    expect(paginate(rows, at(2))).toEqual([11, 12])
    expect(paginate(rows, at(9))).toEqual([11, 12])
  })
})

describe("pageInfo", () => {
  test("counts pages and the rows shown", () => {
    expect(pageInfo(12, at(1))).toEqual({ pageIndex: 1, pageCount: 3, from: 6, to: 10 })
    expect(pageInfo(12, at(2))).toEqual({ pageIndex: 2, pageCount: 3, from: 11, to: 12 })
  })

  test("no rows is one empty page", () => {
    expect(pageInfo(0, at(0))).toEqual({ pageIndex: 0, pageCount: 1, from: 0, to: 0 })
  })
})
