import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Receipt,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import type { BudgetSummary, BucketType, Currency, Period } from '../types/budget';
import { convertCurrency, convertPeriod } from '../utils/calculations';
import { formatMoney, formatPercent, PERIOD_LABELS } from '../utils/format';

interface PeriodSummaryCardsProps {
  summary: BudgetSummary;
  displayCurrency: Currency;
  viewPeriod: Period;
  exchangeRate: number;
}

const BUCKET_META: Record<
  BucketType,
  {
    label: string;
    barClass: string;
    iconBg: string;
    iconColor: string;
    Icon: typeof Receipt;
  }
> = {
  fixed: {
    label: 'Gastos fijos',
    barClass: 'bg-sky-500',
    iconBg: 'bg-sky-100 dark:bg-sky-900/40',
    iconColor: 'text-sky-700 dark:text-sky-300',
    Icon: Receipt,
  },
  variable: {
    label: 'Gastos variables',
    barClass: 'bg-amber-500',
    iconBg: 'bg-amber-100 dark:bg-amber-900/40',
    iconColor: 'text-amber-700 dark:text-amber-300',
    Icon: ShoppingBag,
  },
  savings: {
    label: 'Ahorro',
    barClass: 'bg-emerald-500',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    Icon: PiggyBank,
  },
};

export function PeriodSummaryCards({
  summary,
  displayCurrency,
  viewPeriod,
  exchangeRate,
}: PeriodSummaryCardsProps) {
  const otherCurrency: Currency = displayCurrency === 'MXN' ? 'USD' : 'MXN';
  const incomeInOther = convertCurrency(
    summary.totalIncome,
    displayCurrency,
    otherCurrency,
    exchangeRate,
  );
  const netIsPositive = summary.netCashFlow >= 0;

  return (
    <section className="space-y-4" aria-label="Resumen del presupuesto">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Income Card */}
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Ingresos ({PERIOD_LABELS[viewPeriod]})
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {formatMoney(summary.totalIncome, displayCurrency)}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            ≈ {formatMoney(incomeInOther, otherCurrency)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
            {viewPeriod !== 'quincenal' && (
              <span>
                Qna: {formatMoney(convertPeriod(summary.totalIncome, viewPeriod, 'quincenal'), displayCurrency, { decimals: 0 })}
              </span>
            )}
            {viewPeriod !== 'mensual' && (
              <span>
                Mes: {formatMoney(convertPeriod(summary.totalIncome, viewPeriod, 'mensual'), displayCurrency, { decimals: 0 })}
              </span>
            )}
            {viewPeriod !== 'anual' && (
              <span>
                Año: {formatMoney(convertPeriod(summary.totalIncome, viewPeriod, 'anual'), displayCurrency, { decimals: 0 })}
              </span>
            )}
          </div>
        </article>

        {/* Bucket Cards */}
        {(['fixed', 'variable', 'savings'] as BucketType[]).map((bucket) => {
          const meta = BUCKET_META[bucket];
          const data = summary.buckets[bucket];
          const Icon = meta.Icon;
          const overBudget = data.remainingAmount < -0.01;
          const progress =
            data.targetAmount > 0 ? Math.min(100, (data.assignedAmount / data.targetAmount) * 100) : 0;

          return (
            <article
              key={bucket}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {meta.label} · Meta {formatPercent(data.targetPercent, 0)}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {formatMoney(data.targetAmount, displayCurrency)}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.iconBg} ${meta.iconColor}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    overBudget ? 'bg-rose-500' : meta.barClass
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Asignado: <strong className="text-slate-700 dark:text-slate-200">{formatPercent(data.actualPercent)}</strong>
                </span>
                <span
                  className={`font-semibold ${
                    overBudget
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {overBudget ? 'Excedido ' : 'Libre '}
                  {formatMoney(Math.abs(data.remainingAmount), displayCurrency, { decimals: 0 })}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Net Cash Flow Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
          netIsPositive
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100'
            : 'border-rose-200 bg-rose-50/80 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {netIsPositive ? (
            <ArrowUpRight className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <ArrowDownRight className="h-5 w-5 text-rose-600 dark:text-rose-400" />
          )}
          <span>
            <strong>Flujo neto ({PERIOD_LABELS[viewPeriod]}):</strong>{' '}
            {netIsPositive
              ? 'Te queda saldo sin asignar'
              : 'Tus gastos y ahorro superan tus ingresos'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-base font-bold">
            {formatMoney(summary.netCashFlow, displayCurrency)}
          </span>
          <span className="text-xs opacity-75">
            (Asignado: {formatMoney(summary.totalAssigned, displayCurrency, { decimals: 0 })})
          </span>
        </div>
      </div>
    </section>
  );
}
