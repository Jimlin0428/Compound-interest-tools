export type SimulationPoint = {
  month: number;
  year: number;
  total: number;
  principal: number;
  interest: number;
};

const EPS = 1e-12;

/** 每月複利、每月期末投入；月利率 = 年化 / 12 */
export function simulateDca(params: {
  initial: number;
  monthly: number;
  annualPercent: number;
  years: number;
}): SimulationPoint[] {
  const { initial, monthly, annualPercent, years } = params;
  const monthsTotal = Math.max(0, Math.round(years * 12));
  const rm = annualPercent / 100 / 12;
  const out: SimulationPoint[] = [];

  for (let m = 0; m <= monthsTotal; m++) {
    const total =
      Math.abs(rm) < EPS
        ? initial + monthly * m
        : initial * (1 + rm) ** m +
          (monthly * ((1 + rm) ** m - 1)) / rm;
    const principal = initial + monthly * m;
    const interest = Math.max(0, total - principal);
    out.push({
      month: m,
      year: m / 12,
      total,
      principal,
      interest,
    });
  }
  return out;
}

/** 僅初始金額複利成長（無定期定額） */
export function simulateLumpSumOnly(params: {
  initial: number;
  annualPercent: number;
  years: number;
}): SimulationPoint[] {
  return simulateDca({
    initial: params.initial,
    monthly: 0,
    annualPercent: params.annualPercent,
    years: params.years,
  });
}

export function pickYearlySamples(series: SimulationPoint[]): SimulationPoint[] {
  if (series.length === 0) return [];
  const last = series[series.length - 1];
  const maxYear = Math.round(last.year);
  const picked: SimulationPoint[] = [];
  for (let y = 0; y <= maxYear; y++) {
    const idx = Math.min(y * 12, series.length - 1);
    picked.push(series[idx]);
  }
  return picked;
}
