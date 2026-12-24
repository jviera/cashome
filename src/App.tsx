import { useEffect, useMemo, useState } from 'react';
import { AllocationConfig } from './components/AllocationConfig';
import { CashFlowSection } from './components/CashFlowSection';
import { ChartsSection } from './components/ChartsSection';
import { Header } from './components/Header';
import { InstallPwaBanner } from './components/InstallPwaBanner';
import { PeriodSummaryCards } from './components/PeriodSummaryCards';
import { SettingsModal } from './components/SettingsModal';
import { useBudgetStore } from './store/useBudgetStore';
import { buildPeriodComparison, calculateBudgetSummary } from './utils/calculations';

export function App() {
  const displayCurrency = useBudgetStore((s) => s.displayCurrency);
  const viewPeriod = useBudgetStore((s) => s.viewPeriod);
  const exchangeRate = useBudgetStore((s) => s.exchangeRate);
  const allocations = useBudgetStore((s) => s.allocations);
  const incomes = useBudgetStore((s) => s.incomes);
  const expenses = useBudgetStore((s) => s.expenses);
  const darkMode = useBudgetStore((s) => s.darkMode);

  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const summary = useMemo(
    () =>
      calculateBudgetSummary({
        incomes,
        expenses,
        allocations,
        displayCurrency,
        viewPeriod,
        exchangeRate,
      }),
    [incomes, expenses, allocations, displayCurrency, viewPeriod, exchangeRate],
  );

  const comparisonData = useMemo(
    () =>
      buildPeriodComparison({
        incomes,
        expenses,
        allocations,
        displayCurrency,
        exchangeRate,
      }),
    [incomes, expenses, allocations, displayCurrency, exchangeRate],
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <InstallPwaBanner />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <PeriodSummaryCards
          summary={summary}
          displayCurrency={displayCurrency}
          viewPeriod={viewPeriod}
          exchangeRate={exchangeRate}
        />

        <AllocationConfig
          allocationSum={summary.allocationSum}
          isBalanced={summary.isAllocationBalanced}
          buckets={summary.buckets}
          displayCurrency={displayCurrency}
        />

        <CashFlowSection
          buckets={summary.buckets}
          displayCurrency={displayCurrency}
          viewPeriod={viewPeriod}
          exchangeRate={exchangeRate}
        />

        <ChartsSection
          summary={summary}
          comparisonData={comparisonData}
          displayCurrency={displayCurrency}
          darkMode={darkMode}
        />
      </main>

      <footer className="border-t border-slate-200/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        Cashome · Presupuesto familiar 100% local · MXN y USD · Quincenal, mensual y anual
      </footer>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
export default App;
