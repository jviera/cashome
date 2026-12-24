import { Moon, Settings, Sun, Home } from 'lucide-react';
import { useBudgetStore } from '../store/useBudgetStore';
import type { Currency, Period } from '../types/budget';
import { PERIOD_LABELS } from '../utils/format';

interface HeaderProps {
  onOpenSettings: () => void;
}

const PERIODS: Period[] = ['quincenal', 'mensual', 'anual'];
const CURRENCIES: Currency[] = ['MXN', 'USD'];

export function Header({ onOpenSettings }: HeaderProps) {
  const displayCurrency = useBudgetStore((s) => s.displayCurrency);
  const viewPeriod = useBudgetStore((s) => s.viewPeriod);
  const exchangeRate = useBudgetStore((s) => s.exchangeRate);
  const darkMode = useBudgetStore((s) => s.darkMode);
  const setDisplayCurrency = useBudgetStore((s) => s.setDisplayCurrency);
  const setViewPeriod = useBudgetStore((s) => s.setViewPeriod);
  const toggleDarkMode = useBudgetStore((s) => s.toggleDarkMode);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white shadow-sm">
              <Home className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Cashome
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Presupuesto familiar · 100% local
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Configuración y respaldo"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          {/* Period Switcher */}
          <div
            className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            role="group"
            aria-label="Periodicidad de vista"
          >
            {PERIODS.map((period) => {
              const active = viewPeriod === period;
              return (
                <button
                  key={period}
                  type="button"
                  onClick={() => setViewPeriod(period)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-white text-teal-700 shadow-sm dark:bg-slate-700 dark:text-teal-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {PERIOD_LABELS[period]}
                </button>
              );
            })}
          </div>

          {/* Currency Switcher */}
          <div
            className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            role="group"
            aria-label="Moneda principal"
          >
            {CURRENCIES.map((currency) => {
              const active = displayCurrency === currency;
              return (
                <button
                  key={currency}
                  type="button"
                  onClick={() => setDisplayCurrency(currency)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {currency}
                </button>
              );
            })}
          </div>

          {/* Exchange Rate Pill */}
          <button
            type="button"
            onClick={onOpenSettings}
            title="Cambiar tipo de cambio USD / MXN"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-teal-400 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-teal-500 dark:hover:text-teal-300"
          >
            1 USD = ${exchangeRate.toFixed(2)} MXN
          </button>

          {/* Desktop utility buttons */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Configuración y respaldo"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
