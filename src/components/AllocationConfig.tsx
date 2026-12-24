import { AlertTriangle, CheckCircle2, Scale } from 'lucide-react';
import { useBudgetStore } from '../store/useBudgetStore';
import type { AllocationPercentages, BucketSummary, BucketType, Currency } from '../types/budget';
import { formatMoney, formatPercent } from '../utils/format';

interface AllocationConfigProps {
  allocationSum: number;
  isBalanced: boolean;
  buckets: Record<BucketType, BucketSummary>;
  displayCurrency: Currency;
}

const PRESETS: Array<{ label: string; values: AllocationPercentages }> = [
  { label: '50 / 30 / 20', values: { fixed: 50, variable: 30, savings: 20 } },
  { label: '60 / 20 / 20', values: { fixed: 60, variable: 20, savings: 20 } },
  { label: '70 / 20 / 10', values: { fixed: 70, variable: 20, savings: 10 } },
  { label: '40 / 30 / 30', values: { fixed: 40, variable: 30, savings: 30 } },
];

const SLIDERS: Array<{
  bucket: BucketType;
  label: string;
  description: string;
  sliderColor: string;
  barColor: string;
  badgeClass: string;
}> = [
  {
    bucket: 'fixed',
    label: 'Gastos fijos',
    description: 'Renta, hipoteca, servicios, seguros, escuelas',
    sliderColor: 'text-sky-500',
    barColor: 'bg-sky-500',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  },
  {
    bucket: 'variable',
    label: 'Gastos variables',
    description: 'Despensa, transporte, salidas, ropa, imprevistos',
    sliderColor: 'text-amber-500',
    barColor: 'bg-amber-500',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  },
  {
    bucket: 'savings',
    label: 'Ahorro',
    description: 'Fondo de emergencia, metas, inversiones, retiro',
    sliderColor: 'text-emerald-500',
    barColor: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
];

export function AllocationConfig({
  allocationSum,
  isBalanced,
  buckets,
  displayCurrency,
}: AllocationConfigProps) {
  const allocations = useBudgetStore((s) => s.allocations);
  const setAllocation = useBudgetStore((s) => s.setAllocation);
  const setAllocations = useBudgetStore((s) => s.setAllocations);
  const balanceAllocations = useBudgetStore((s) => s.balanceAllocations);

  const barTotal = allocationSum > 0 ? Math.max(100, allocationSum) : 100;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Distribución por porcentajes
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define cuánto quieres destinar a gastos fijos, variables y ahorro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => {
            const active =
              allocations.fixed === preset.values.fixed &&
              allocations.variable === preset.values.variable &&
              allocations.savings === preset.values.savings;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setAllocations(preset.values)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-500 dark:hover:text-teal-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Combined segmented bar */}
      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        {SLIDERS.map((s) => (
          <div
            key={s.bucket}
            className={`${s.barColor} transition-all duration-300`}
            style={{ width: `${(allocations[s.bucket] / barTotal) * 100}%` }}
          />
        ))}
      </div>

      {/* Sliders grid */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {SLIDERS.map(({ bucket, label, description, sliderColor, badgeClass }) => (
          <div
            key={bucket}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {label}
              </span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  aria-label={`Porcentaje para ${label}`}
                  value={allocations[bucket]}
                  onChange={(e) => setAllocation(bucket, Number(e.target.value))}
                  className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-right text-sm font-bold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-xs font-semibold text-slate-500">%</span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              aria-label={`Control deslizante para ${label}`}
              value={allocations[bucket]}
              onChange={(e) => setAllocation(bucket, Number(e.target.value))}
              className={`cashome-slider mt-3 w-full ${sliderColor}`}
            />

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {description}
              </p>
              <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                {formatMoney(buckets[bucket].targetAmount, displayCurrency, { decimals: 0 })}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Balance validation bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        {isBalanced ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>Total asignado: {formatPercent(allocationSum, 0)} (balanceado)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span>
              Total: {formatPercent(allocationSum, 1)} —{' '}
              {allocationSum < 100
                ? `falta ${formatPercent(100 - allocationSum, 1)} por asignar`
                : `te pasaste por ${formatPercent(allocationSum - 100, 1)}`}
            </span>
          </div>
        )}

        {!isBalanced && (
          <button
            type="button"
            onClick={balanceAllocations}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600"
          >
            <Scale className="h-3.5 w-3.5" />
            Ajustar al 100%
          </button>
        )}
      </div>
    </section>
  );
}
