import { describe, expect, it } from "vitest";
import {
  calculate,
  isValidInvestmentInput,
  periodCount,
  roundMoney,
  type InvestmentInput,
} from "./calculator";

const base: InvestmentInput = {
  principal: 1000,
  rate: 0.05,
  time: 2,
  timeUnit: "years",
  frequency: 12,
};

describe("financial formulas", () => {
  it("calculates simple interest", () => {
    const result = calculate(base, false);
    expect(result.finalAmount).toBeCloseTo(1100, 10);
    expect(result.interest).toBeCloseTo(100, 10);
  });

  it("calculates compound interest", () => {
    const result = calculate(base, true);
    expect(result.finalAmount).toBeCloseTo(
      1000 * Math.pow(1 + 0.05 / 12, 24),
      10,
    );
  });

  it("handles a zero interest rate", () => {
    const input = { ...base, rate: 0 };
    expect(calculate(input, false).finalAmount).toBe(1000);
    expect(calculate(input, true).finalAmount).toBe(1000);
  });

  it("handles a zero principal", () => {
    const input = { ...base, principal: 0 };
    const result = calculate(input, true);
    expect(result.finalAmount).toBe(0);
    expect(result.interest).toBe(0);
    expect(result.growth).toBe(0);
  });

  it("handles zero time", () => {
    const input = { ...base, time: 0 };
    const result = calculate(input, true);
    expect(result.finalAmount).toBe(1000);
    expect(result.interest).toBe(0);
    expect(periodCount(input)).toBe(0);
  });

  it.each([
    [1, 1000 * Math.pow(1.05, 2)],
    [4, 1000 * Math.pow(1 + 0.05 / 4, 8)],
    [12, 1000 * Math.pow(1 + 0.05 / 12, 24)],
  ])("calculates compound interest with frequency %i", (frequency, expected) => {
    const result = calculate({ ...base, frequency }, true);
    expect(result.finalAmount).toBeCloseTo(expected, 10);
  });

  it("rejects negative or non-finite rates and principals", () => {
    expect(isValidInvestmentInput({ ...base, rate: -0.01 })).toBe(false);
    expect(isValidInvestmentInput({ ...base, principal: -1 })).toBe(false);
    expect(isValidInvestmentInput({ ...base, rate: Number.NaN })).toBe(false);
  });

  it("rejects invalid time and compounding periods", () => {
    expect(isValidInvestmentInput({ ...base, time: -1 })).toBe(false);
    expect(isValidInvestmentInput({ ...base, time: Number.POSITIVE_INFINITY })).toBe(false);
    expect(isValidInvestmentInput({ ...base, frequency: 0 })).toBe(false);
    expect(isValidInvestmentInput({ ...base, frequency: 2.5 })).toBe(false);
    expect(() => calculate({ ...base, frequency: 0 }, true)).toThrow(RangeError);
  });

  it("uses a consistent two-decimal monetary rounding policy", () => {
    expect(roundMoney(10.001)).toBe(10);
    expect(roundMoney(10.005)).toBe(10.01);
    expect(roundMoney(10.995)).toBe(11);
    expect(roundMoney(Number.POSITIVE_INFINITY)).toBe(0);
  });
});
