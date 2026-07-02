import { describe, it, expect } from "vitest";
import { formatFollowers, formatEngagementRate } from "./formatters";

describe("formatFollowers", () => {
  it("should format millions correctly", () => {
    expect(formatFollowers(1200000)).toBe("1.2M");
    expect(formatFollowers(600709593)).toBe("600.7M");
  });

  it("should format thousands correctly", () => {
    expect(formatFollowers(1500)).toBe("1.5K");
    expect(formatFollowers(98000)).toBe("98.0K");
  });

  it("should format lower numbers without symbols", () => {
    expect(formatFollowers(450)).toBe("450");
    expect(formatFollowers(0)).toBe("0");
  });
});

describe("formatEngagementRate", () => {
  it("should format engagement rate as percentage with two decimal places", () => {
    expect(formatEngagementRate(0.012551)).toBe("1.26%");
    expect(formatEngagementRate(0.000058)).toBe("0.01%");
    expect(formatEngagementRate(0.03)).toBe("3.00%");
  });

  it("should return N/A if undefined", () => {
    expect(formatEngagementRate(undefined)).toBe("N/A");
  });
});
