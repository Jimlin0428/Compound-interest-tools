"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  GitCompare,
  LineChart,
  Moon,
  PieChart,
  Sun,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  pickYearlySamples,
  simulateDca,
  simulateLumpSumOnly,
} from "@/lib/investment-sim";
import { GrowthChart, type ChartRow } from "./GrowthChart";

const currency = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function parseAmount(raw: string): number {
  const v = Number(raw.replace(/,/g, ""));
  return Number.isFinite(v) ? v : 0;
}

export function CompoundSimulator() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [initialStr, setInitialStr] = useState("500000");
  const [monthlyStr, setMonthlyStr] = useState("10000");
  const [rateStr, setRateStr] = useState("7");
  const [years, setYears] = useState(20);
  const [showCompare, setShowCompare] = useState(true);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("compound-theme");
    const prefersDark =
      stored === "dark" ||
      (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(prefersDark);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("compound-theme", dark ? "dark" : "light");
  }, [dark, mounted]);

  const initial = clamp(parseAmount(initialStr), 0, 1e12);
  const monthly = clamp(parseAmount(monthlyStr), 0, 1e12);
  const annualPercent = clamp(parseAmount(rateStr), -50, 50);
  const yearsClamped = clamp(years, 1, 50);

  const dcaSeries = useMemo(
    () =>
      simulateDca({
        initial,
        monthly,
        annualPercent,
        years: yearsClamped,
      }),
    [initial, monthly, annualPercent, yearsClamped],
  );

  const lumpSeries = useMemo(
    () =>
      simulateLumpSumOnly({
        initial,
        annualPercent,
        years: yearsClamped,
      }),
    [initial, annualPercent, yearsClamped],
  );

  const chartData: ChartRow[] = useMemo(() => {
    const dcaYearly = pickYearlySamples(dcaSeries);
    const lumpYearly = pickYearlySamples(lumpSeries);
    return dcaYearly.map((p, i) => ({
      year: Math.round(p.year),
      principal: Math.round(p.principal),
      interest: Math.round(p.interest),
      total: Math.round(p.total),
      lumpSumTotal: Math.round(lumpYearly[i]?.total ?? lumpYearly[lumpYearly.length - 1].total),
    }));
  }, [dcaSeries, lumpSeries]);

  const last = dcaSeries[dcaSeries.length - 1];
  const lastLump = lumpSeries[lumpSeries.length - 1];

  const chartColors = dark
    ? {
        principal: "#64748b",
        interest: "#34d399",
        lumpSum: "#fbbf24",
        grid: "#27272a",
        axis: "#a1a1aa",
      }
    : {
        principal: "#94a3b8",
        interest: "#059669",
        lumpSum: "#d97706",
        grid: "#e4e4e7",
        axis: "#71717a",
      };

  return (
    <div className="relative min-h-full bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-zinc-900 transition-colors duration-300 dark:from-zinc-950 dark:via-zinc-950 dark:to-black dark:text-zinc-50">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.18),transparent)]" />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
              <LineChart className="size-3.5" aria-hidden />
              複利模擬
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              複利投資模擬器
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              以每月複利、每月期末投入為假設，視覺化本金與利息堆疊成長；可開啟情境對比，觀察「僅單筆初始」與「定期定額」長期差異。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-zinc-200/90 bg-white/90 px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-md shadow-zinc-200/60 transition hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-100 dark:shadow-black/40 dark:hover:border-zinc-700"
            aria-label={dark ? "切換為淺色" : "切換為深色"}
          >
            {dark ? (
              <Sun className="size-4 text-amber-400" />
            ) : (
              <Moon className="size-4 text-indigo-500" />
            )}
            {dark ? "淺色模式" : "深色模式"}
          </button>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-4">
            <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 shadow-lg shadow-zinc-200/50 backdrop-blur-sm transition hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-black/40">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                <Wallet className="size-4" />
                參數輸入
              </h2>
              <div className="space-y-5">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                    初始投入金額（元）
                  </span>
                  <input
                    inputMode="decimal"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none ring-emerald-500/0 transition focus:border-emerald-500/60 focus:ring-4 focus:ring-emerald-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-emerald-400/50"
                    value={initialStr}
                    onChange={(e) => setInitialStr(e.target.value)}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                    每月定期定額（元）
                  </span>
                  <input
                    inputMode="decimal"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500/60 focus:ring-4 focus:ring-emerald-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-emerald-400/50"
                    value={monthlyStr}
                    onChange={(e) => setMonthlyStr(e.target.value)}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                    預計年化報酬率（％）
                  </span>
                  <input
                    inputMode="decimal"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500/60 focus:ring-4 focus:ring-emerald-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-emerald-400/50"
                    value={rateStr}
                    onChange={(e) => setRateStr(e.target.value)}
                  />
                </label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-medium text-zinc-700 dark:text-zinc-200">
                    <span>投資年限</span>
                    <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
                      {yearsClamped} 年
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={yearsClamped}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-emerald-600 dark:bg-zinc-800 dark:accent-emerald-500"
                  />
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>1 年</span>
                    <span>50 年</span>
                  </div>
                </div>

                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showCompare}
                    onClick={() => setShowCompare((v) => !v)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-200/90 bg-zinc-50/80 px-3 py-3 text-left text-sm transition hover:border-emerald-300/70 hover:bg-emerald-50/50 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30"
                  >
                    <span className="flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-100">
                      <GitCompare className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      情境對比
                    </span>
                    <span
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        showCompare
                          ? "justify-end bg-emerald-600 dark:bg-emerald-500"
                          : "justify-start bg-zinc-300 dark:bg-zinc-700"
                      }`}
                    >
                      <span className="inline-block size-5 rounded-full bg-white shadow transition-transform duration-200 ease-out" />
                    </span>
                  </button>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    開啟後圖表會顯示「僅以初始金額複利」的參考曲線，與含定期定額的總資產對照。
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-6 lg:col-span-8">
            <section className="grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={<TrendingUp className="size-5 text-emerald-600 dark:text-emerald-400" />}
                label="最終預估總資產"
                value={currency.format(last?.total ?? 0)}
                hint="含本金與複利成長"
              />
              <StatCard
                icon={<Wallet className="size-5 text-slate-600 dark:text-slate-300" />}
                label="總投入本金"
                value={currency.format(last?.principal ?? 0)}
                hint="初始＋累計定額"
              />
              <StatCard
                icon={<PieChart className="size-5 text-amber-600 dark:text-amber-400" />}
                label="總賺取利息"
                value={currency.format(last?.interest ?? 0)}
                hint="總資產 − 本金"
              />
            </section>

            {showCompare ? (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/35 dark:text-amber-100">
                <p>
                  <span className="font-semibold">單筆情境</span>（僅初始{" "}
                  {currency.format(initial)}）期末約{" "}
                  <span className="font-semibold tabular-nums">
                    {currency.format(lastLump?.total ?? 0)}
                  </span>
                  ；含每月定額時期末約{" "}
                  <span className="font-semibold tabular-nums">
                    {currency.format(last?.total ?? 0)}
                  </span>
                  ，差額約{" "}
                  <span className="font-semibold tabular-nums">
                    {currency.format((last?.total ?? 0) - (lastLump?.total ?? 0))}
                  </span>
                  。
                </p>
              </div>
            ) : null}

            <section className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 shadow-lg shadow-zinc-200/50 backdrop-blur-sm transition hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-black/40 sm:p-6">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                <LineChart className="size-4" />
                資產成長曲線
              </h2>
              <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
                堆疊面積：下層為累計本金，上層為累積利息
                {showCompare ? "；折線為單筆投入參考" : ""}。
              </p>
              <GrowthChart data={chartData} showCompare={showCompare} colors={chartColors} />
            </section>
          </div>
        </div>

        <footer className="border-t border-zinc-200/80 pt-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          本工具僅供教育與規劃參考，不構成投資建議；實際報酬受市場波動、費用與稅務等因素影響。
        </footer>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-4 shadow-md shadow-zinc-200/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-black/40 dark:hover:shadow-xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
        {icon}
      </div>
      <p className="text-lg font-semibold tabular-nums tracking-tight sm:text-xl">{value}</p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{hint}</p>
    </div>
  );
}
