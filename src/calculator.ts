export type TimeUnit = "years" | "months";

export interface InvestmentInput {
  principal: number;
  rate: number;
  time: number;
  timeUnit: TimeUnit;
  frequency: number;
}

export interface GrowthPoint {
  period: number;
  starting: number;
  interest: number;
  ending: number;
}

export interface Calculation {
  finalAmount: number;
  interest: number;
  growth: number;
  points: GrowthPoint[];
}

export function isValidInvestmentInput(input: InvestmentInput): boolean {
  return (
    Number.isFinite(input.principal) &&
    Number.isFinite(input.rate) &&
    Number.isFinite(input.time) &&
    Number.isInteger(input.frequency) &&
    input.frequency > 0 &&
    input.principal >= 0 &&
    input.rate >= 0 &&
    input.time >= 0 &&
    (input.timeUnit === "years" || input.timeUnit === "months")
  );
}

export function periodCount(input: InvestmentInput): number {
  if (!isValidInvestmentInput(input)) {
    throw new RangeError("Invalid investment input");
  }
  if (input.time === 0) return 0;
  return input.timeUnit === "months"
    ? Math.ceil(input.time * 12)
    : Math.ceil(input.time);
}

export function calculate(
  input: InvestmentInput,
  compound: boolean,
): Calculation {
  if (!isValidInvestmentInput(input)) {
    throw new RangeError("Invalid investment input");
  }

  const count = periodCount(input);
  const points: GrowthPoint[] = [
    {
      period: 0,
      starting: input.principal,
      interest: 0,
      ending: input.principal,
    },
  ];

  for (let period = 1; period <= count; period += 1) {
    const years =
      input.timeUnit === "months" ? period / 12 : period;
    const elapsedTime = Math.min(years, input.time);
    const ending = compound
      ? input.principal *
        Math.pow(
          1 + input.rate / input.frequency,
          input.frequency * elapsedTime,
        )
      : input.principal * (1 + input.rate * elapsedTime);

    points.push({
      period,
      starting: points[period - 1].ending,
      interest: ending - points[period - 1].ending,
      ending,
    });
  }

  const finalAmount = compound
    ? input.principal *
      Math.pow(1 + input.rate / input.frequency, input.frequency * input.time)
    : input.principal * (1 + input.rate * input.time);

  return {
    finalAmount,
    interest: finalAmount - input.principal,
    growth: input.principal ? (finalAmount / input.principal - 1) * 100 : 0,
    points,
  };
}

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
