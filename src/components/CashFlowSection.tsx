import { useState, type FormEvent } from 'react';
import {
  PiggyBank,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useBudgetStore } from '../store/useBudgetStore';
import type {
  BucketSummary,
  BucketType,
  CashFlowItem,
  Currency,
  ExpenseItem,
  Period,
} from '../types/budget';
import { normalizeItemAmount } from '../utils/calculations';
import { formatMoney, PERIOD_LABELS, PERIOD_SHORT_LABELS } from '../utils/format';

interface CashFlowSectionProps {
  buckets: Record<BucketType, BucketSummary>;
  displayCurrency: Currency;
  viewPeriod: Period;
  exchangeRate: number;
}

type TabKey = 'income' | BucketType;

const TABS: Array<{
  key: TabKey;
  label: string;
  accent: string;
  activeClass: string;
  Icon: typeof TrendingUp;
}> = [
  {
    key: 'income',
    label: 'Ingresos',
    accent: 'teal',
    activeClass: 'bg-teal-600 text-white shadow-sm',
    Icon: TrendingUp,
  },
  {
    key: 'fixed',
    label: 'Gastos fijos',
    accent: 'sky',
    activeClass: 'bg-sky-600 text-white shadow-sm',
    Icon: Receipt,
  },
  {
    key: 'variable',
    label: 'Gastos variables',
    accent: 'amber',
    activeClass: 'bg-amber-500 text-white shadow-sm',
    Icon: ShoppingBag,
  },
  {
    key: 'savings',
    label: 'Ahorro',
    accent: 'emerald',
    activeClass: 'bg-emerald-600 text-white shadow-sm',
    Icon: PiggyBank,
  },
];

export function CashFlowSection({
  buckets,
  displayCurrency,
  viewPeriod,
  exchangeRate,
}: CashFlowSectionProps) {
  const incomes = useBudgetStore((s) => s.incomes);
  const expenses = useBudgetStore((s) => s.expenses);
  const addIncome = useBudgetStore((s) => s.addIncome);
  const updateIncome = useBudgetStore((s) => s.updateIncome);
  const removeIncome = useBudgetStore((s) => s.removeIncome);
  const addExpense = useBudgetStore((s) => s.addExpense);
  const updateExpense = useBudgetStore((s) => s.updateExpense);
  const removeExpense = useBudgetStore((s) => s.removeExpense);

  const [activeTab, setActiveTab] = useState<TabKey>('income');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(displayCurrency);
  const [period, setPeriod] = useState<Period>(viewPeriod);

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setCurrency(displayCurrency);
    setPeriod(viewPeriod);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!name.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return;
    }

    if (activeTab === 'income') {
      addIncome({
        name: name.trim(),
        amount: numericAmount,
        currency,
        period,
      });
    } else {
      addExpense({
        name: name.trim(),
        amount: numericAmount,
        currency,
        period,
        bucket: activeTab,
      });
    }

    setName('');
    setAmount('');
  };

  const currentItems: Array<CashFlowItem | ExpenseItem> =
    activeTab === 'income'
      ? incomes
      : expenses.filter((e) => e.bucket === activeTab);

  const activeBucketSummary = activeTab === 'income' ? null : buckets[activeTab];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Flujo de caja y partidas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Registra ingresos, gastos y metas de ahorro en MXN o USD con su propia periodicidad.
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {TABS.map(({ key, label, activeClass, Icon }) => {
            const active = activeTab === key;
            const count =
              key === 'income'
                ? incomes.length
                : buckets[key].itemCount;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabChange(key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? activeClass
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bucket mini-summary */}
      {activeBucketSummary && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/60">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <span className="text-slate-500 dark:text-slate-400">Meta ({PERIOD_SHORT_LABELS[viewPeriod]}): </span>
              <strong className="text-slate-900 dark:text-white">
                {formatMoney(activeBucketSummary.targetAmount, displayCurrency)}
              </strong>
            </span>
            <span>
              <span className="text-slate-500 dark:text-slate-400">Asignado: </span>
              <strong className="text-slate-900 dark:text-white">
                {formatMoney(activeBucketSummary.assignedAmount, displayCurrency)}
              </strong>
            </span>
          </div>
          <span
            className={`font-semibold ${
              activeBucketSummary.remainingAmount < -0.01
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {activeBucketSummary.remainingAmount < -0.01 ? 'Excedido por ' : 'Disponible: '}
            {formatMoney(Math.abs(activeBucketSummary.remainingAmount), displayCurrency)}
          </span>
        </div>
      )}

      {/* Add item inline form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3 sm:grid-cols-12 dark:border-slate-700 dark:bg-slate-800/30"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={
            activeTab === 'income'
              ? 'Ej. Sueldo quincenal, bono, rentas...'
              : activeTab === 'fixed'
                ? 'Ej. Renta, luz, internet, colegio...'
                : activeTab === 'variable'
                  ? 'Ej. Despensa, gasolina, salidas...'
                  : 'Ej. Fondo de emergencia, CETES, retiro...'
          }
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none sm:col-span-5 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        />
        <input
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Monto"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none sm:col-span-2 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        />
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as Currency)}
          aria-label="Moneda del concepto"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none sm:col-span-1 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        >
          <option value="MXN">MXN</option>
          <option value="USD">USD</option>
        </select>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          aria-label="Frecuencia del concepto"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none sm:col-span-2 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        >
          <option value="quincenal">Quincenal</option>
          <option value="mensual">Mensual</option>
          <option value="anual">Anual</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 sm:col-span-2"
        >
          <Plus className="h-4 w-4" />
          Agregar
        </button>
      </form>

      {/* Items list */}
      <div className="mt-4 space-y-2">
        {currentItems.length === 0 ? (
          <div className="rounded-xl border border-slate-100 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Aún no hay conceptos en esta categoría. Agrega el primero arriba.
          </div>
        ) : (
          currentItems.map((item) => {
            const normalized = normalizeItemAmount(
              item,
              displayCurrency,
              viewPeriod,
              exchangeRate,
            );
            const showConversion =
              item.currency !== displayCurrency || item.period !== viewPeriod;

            const handleUpdate = (patch: Partial<Omit<CashFlowItem, 'id'>>) => {
              if (activeTab === 'income') {
                updateIncome(item.id, patch);
              } else {
                updateExpense(item.id, patch);
              }
            };

            const handleRemove = () => {
              if (activeTab === 'income') {
                removeIncome(item.id);
              } else {
                removeExpense(item.id);
              }
            };

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-white p-3 transition hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700"
              >
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdate({ name: e.target.value })}
                    aria-label={`Nombre de ${item.name}`}
                    className="min-w-[160px] flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-slate-900 hover:border-slate-200 focus:border-teal-500 focus:bg-white focus:outline-none dark:text-white dark:hover:border-slate-700 dark:focus:bg-slate-900"
                  />

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.amount}
                      onChange={(e) => handleUpdate({ amount: Number(e.target.value) })}
                      aria-label={`Monto de ${item.name}`}
                      className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-right text-sm font-semibold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <select
                      value={item.currency}
                      onChange={(e) => handleUpdate({ currency: e.target.value as Currency })}
                      aria-label={`Moneda de ${item.name}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="MXN">MXN</option>
                      <option value="USD">USD</option>
                    </select>
                    <select
                      value={item.period}
                      onChange={(e) => handleUpdate({ period: e.target.value as Period })}
                      aria-label={`Periodicidad de ${item.name}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="quincenal">{PERIOD_LABELS.quincenal}</option>
                      <option value="mensual">{PERIOD_LABELS.mensual}</option>
                      <option value="anual">{PERIOD_LABELS.anual}</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatMoney(normalized, displayCurrency)}
                    </p>
                    {showConversion && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        /{PERIOD_SHORT_LABELS[viewPeriod]} (desde {item.currency} {PERIOD_SHORT_LABELS[item.period]})
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRemove}
                    aria-label={`Eliminar ${item.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
