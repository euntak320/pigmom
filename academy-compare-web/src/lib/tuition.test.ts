import { describe, expect, it } from "vitest";
import { formatTuitionFeeRaw, formatTuitionShort } from "./tuition";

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

describe("formatTuitionShort", () => {
  it("returns null for null input", () => {
    expect(formatTuitionShort(null)).toBeNull();
  });

  it("extracts the first amount and converts to 만원 units", () => {
    expect(formatTuitionShort("초등영어:285000")).toBe("29만");
  });

  it("uses the first amount when multiple courses are listed", () => {
    expect(formatTuitionShort("문법 영어:268000, 리딩:268000")).toBe("27만");
  });

  it("returns null when no numeric amount is present", () => {
    expect(formatTuitionShort("문의 요망")).toBeNull();
  });

  it("falls back to 원 unit for amounts under 10,000", () => {
    expect(formatTuitionShort("교재비:5000")).toBe("5,000원");
  });
});
