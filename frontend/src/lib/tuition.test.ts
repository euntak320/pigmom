import { describe, expect, it } from "vitest";
import { formatTuitionFeeRaw } from "./tuition";

describe("formatTuitionFeeRaw", () => {
  it("formats a single course:amount pair with comma separators and 원", () => {
    expect(formatTuitionFeeRaw("초등영어:285000")).toBe("초등영어: 285,000원");
  });

  it("formats multiple comma-separated pairs", () => {
    expect(
      formatTuitionFeeRaw("초등영어:285000, 중등영어1:350000, 고등영어:450000"),
    ).toBe("초등영어: 285,000원, 중등영어1: 350,000원, 고등영어: 450,000원");
  });

  it("leaves segments that do not match the name:amount shape unchanged", () => {
    expect(formatTuitionFeeRaw("문의 요망")).toBe("문의 요망");
  });

  it("handles a mix of parseable and unparseable segments", () => {
    expect(formatTuitionFeeRaw("초등영어:285000, 별도문의")).toBe(
      "초등영어: 285,000원, 별도문의",
    );
  });

  it("preserves large amounts with correct grouping", () => {
    expect(formatTuitionFeeRaw("입시지도A:1920000")).toBe("입시지도A: 1,920,000원");
  });
});
