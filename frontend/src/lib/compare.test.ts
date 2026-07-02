import { describe, expect, it } from "vitest";
import {
  buildCompareHref,
  MAX_COMPARE,
  parseCompareIds,
  toggleCompareId,
} from "./compare";

describe("toggleCompareId", () => {
  it("adds an id that is not selected", () => {
    expect(toggleCompareId([1], 2)).toEqual([1, 2]);
  });

  it("removes an id that is already selected", () => {
    expect(toggleCompareId([1, 2], 1)).toEqual([2]);
  });

  it("does not exceed the max compare count", () => {
    const full = Array.from({ length: MAX_COMPARE }, (_, i) => i + 1);
    expect(toggleCompareId(full, 99)).toEqual(full);
  });
});

describe("buildCompareHref", () => {
  it("builds a compare url from ids", () => {
    expect(buildCompareHref([3, 7])).toBe("/compare?ids=3,7");
  });
});

describe("parseCompareIds", () => {
  it("parses a comma separated list", () => {
    expect(parseCompareIds("1,2,3")).toEqual([1, 2, 3]);
  });

  it("drops invalid values", () => {
    expect(parseCompareIds("1,abc,-5,2")).toEqual([1, 2]);
  });

  it("returns empty array for missing param", () => {
    expect(parseCompareIds(null)).toEqual([]);
    expect(parseCompareIds(undefined)).toEqual([]);
    expect(parseCompareIds("")).toEqual([]);
  });

  it("caps at the max compare count", () => {
    expect(parseCompareIds("1,2,3,4,5")).toHaveLength(MAX_COMPARE);
  });
});
