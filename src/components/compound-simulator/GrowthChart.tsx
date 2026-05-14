"use client";

import { useEffect, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ChartRow = {
  year: number;
  principal: number;
  interest: number;
  total: number;
  lumpSumTotal: number;
};

const currency = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

function formatAxisValue(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1e8) return `${(v / 1e8).toFixed(1)}億`;
  if (abs >= 1e4) return `${Math.round(v / 1e4)}萬`;
  return currency.format(v);
}

function ChartTooltip({
  active,
  payload,
  label,
  showCompare,
}: {
  active?: boolean;
  payload?: { payload?: unknown }[];
  label?: string | number;
  showCompare: boolean;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload as ChartRow | undefined;
  if (!row) return null;

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/95">
      <p className="mb-1.5 font-medium text-zinc-800 dark:text-zinc-100">
        第 {label} 年
      </p>
      <ul className="space-y-1 text-zinc-600 dark:text-zinc-300">
        <li>總資產：{currency.format(row.total)}</li>
        <li>本金：{currency.format(row.principal)}</li>
        <li>累積利息：{currency.format(row.interest)}</li>
        {showCompare ? (
          <li className="text-amber-700 dark:text-amber-300">
            單筆情境總額：{currency.format(row.lumpSumTotal)}
          </li>
        ) : null}
      </ul>
    </div>
  );
}

type GrowthChartProps = {
  data: ChartRow[];
  showCompare: boolean;
  colors: {
    principal: string;
    interest: string;
    lumpSum: string;
    grid: string;
    axis: string;
  };
};

export function GrowthChart({ data, showCompare, colors }: GrowthChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="flex h-80 min-h-[280px] w-full min-w-0 items-center justify-center rounded-xl border border-dashed border-zinc-200/90 bg-zinc-50/80 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400"
        aria-hidden
      >
        圖表載入中…
      </div>
    );
  }

  return (
    <div className="h-80 w-full min-h-[280px] min-w-0 transition-opacity duration-300">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="fillPrincipal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.principal} stopOpacity={0.35} />
              <stop offset="100%" stopColor={colors.principal} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="fillInterest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.interest} stopOpacity={0.45} />
              <stop offset="100%" stopColor={colors.interest} stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            tickFormatter={(y) => `${y}年`}
          />
          <YAxis
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={formatAxisValue}
          />
          <Tooltip
            content={(props) => (
              <ChartTooltip
                active={props.active}
                label={props.label}
                payload={props.payload as unknown as { payload?: unknown }[] | undefined}
                showCompare={showCompare}
              />
            )}
          />
          <Legend
            wrapperStyle={{ fontSize: 12 }}
            formatter={(value) => <span className="text-zinc-600 dark:text-zinc-300">{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="principal"
            name="本金"
            stackId="stack"
            stroke={colors.principal}
            fill="url(#fillPrincipal)"
            strokeWidth={1.5}
            isAnimationActive
          />
          <Area
            type="monotone"
            dataKey="interest"
            name="累積利息"
            stackId="stack"
            stroke={colors.interest}
            fill="url(#fillInterest)"
            strokeWidth={1.5}
            isAnimationActive
          />
          {showCompare ? (
            <Line
              type="monotone"
              dataKey="lumpSumTotal"
              name="單筆投入（僅初始金）"
              stroke={colors.lumpSum}
              strokeWidth={2}
              dot={false}
              isAnimationActive
            />
          ) : null}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
