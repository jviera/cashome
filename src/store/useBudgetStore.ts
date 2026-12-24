import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AllocationPercentages,
  BucketType,
  BudgetSnapshot,
  CashFlowItem,
  Currency,
  ExpenseItem,
  Period,
} from '../types/budget';
import { autoBalanceAllocations, sanitizeExchangeRate } from '../utils/calculations';

const STORAGE_KEY = 'cashome-budget-v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const DEFAULT_SNAPSHOT: BudgetSnapshot = {
  version: 1,
  displayCurrency: 'MXN',
  viewPeriod: 'mensual',
  exchangeRate: 17.5,
  allocations: {
    fixed: 50,
    variable: 30,
    savings: 20,
  },
  incomes: [
    {
      id: 'inc-salary-1',
      name: 'Sueldo principal',
      amount: 18000,
      currency: 'MXN',
      period: 'quincenal',
    },
    {
      id: 'inc-salary-2',
      name: 'Ingreso freelance',
      amount: 400,
      currency: 'USD',
      period: 'mensual',
    },
  ],
  expenses: [
    {
      id: 'exp-rent',
      name: 'Renta / Hipoteca',
      amount: 11000,
      currency: 'MXN',
      period: 'mensual',
      bucket: 'fixed',
    },
    {
      id: 'exp-utilities',
      name: 'Servicios (luz, agua, internet)',
      amount: 2400,
      currency: 'MXN',
      period: 'mensual',
      bucket: 'fixed',
    },
    {
      id: 'exp-cloud',
      name: 'Suscripciones en USD',
      amount: 35,
      currency: 'USD',
      period: 'mensual',
      bucket: 'fixed',
    },
    {
      id: 'exp-groceries',
      name: 'Despensa familiar',
      amount: 3500,
      currency: 'MXN',
      period: 'quincenal',
      bucket: 'variable',
    },
    {
      id: 'exp-leisure',
      name: 'Salidas y entretenimiento',
      amount: 2500,
      currency: 'MXN',
      period: 'mensual',
      bucket: 'variable',
    },
    {
      id: 'exp-emergency',
      name: 'Fondo de emergencia',
      amount: 5000,
      currency: 'MXN',
      period: 'mensual',
      bucket: 'savings',
    },
    {
      id: 'exp-invest',
      name: 'Inversión / retiro',
      amount: 150,
      currency: 'USD',
      period: 'mensual',
      bucket: 'savings',
    },
  ],
  darkMode: false,
};

interface BudgetStore extends BudgetSnapshot {
  setDisplayCurrency: (currency: Currency) => void;
  setViewPeriod: (period: Period) => void;
  setExchangeRate: (rate: number) => void;
  setAllocation: (bucket: BucketType, value: number) => void;
  setAllocations: (allocations: AllocationPercentages) => void;
  balanceAllocations: () => void;
  addIncome: (item: Omit<CashFlowItem, 'id'>) => void;
  updateIncome: (id: string, patch: Partial<Omit<CashFlowItem, 'id'>>) => void;
  removeIncome: (id: string) => void;
  addExpense: (item: Omit<ExpenseItem, 'id'>) => void;
  updateExpense: (id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => void;
  removeExpense: (id: string) => void;
  toggleDarkMode: () => void;
  exportSnapshot: () => BudgetSnapshot;
  importSnapshot: (snapshot: Partial<BudgetSnapshot>) => { ok: boolean; error?: string };
  resetDefaults: () => void;
}

export const useBudgetStore = create<BudgetStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SNAPSHOT,

      setDisplayCurrency: (displayCurrency) => set({ displayCurrency }),
      setViewPeriod: (viewPeriod) => set({ viewPeriod }),
      setExchangeRate: (rate) => set({ exchangeRate: sanitizeExchangeRate(rate) }),

      setAllocation: (bucket, value) =>
        set((state) => ({
          allocations: {
            ...state.allocations,
            [bucket]: Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)),
          },
        })),

      setAllocations: (allocations) =>
        set({
          allocations: {
            fixed: Math.max(0, Math.min(100, allocations.fixed)),
            variable: Math.max(0, Math.min(100, allocations.variable)),
            savings: Math.max(0, Math.min(100, allocations.savings)),
          },
        }),

      balanceAllocations: () =>
        set((state) => ({
          allocations: autoBalanceAllocations(state.allocations),
        })),

      addIncome: (item) =>
        set((state) => ({
          incomes: [
            ...state.incomes,
            {
              ...item,
              id: createId('inc'),
              amount: Math.max(0, Number.isFinite(item.amount) ? item.amount : 0),
            },
          ],
        })),

      updateIncome: (id, patch) =>
        set((state) => ({
          incomes: state.incomes.map((inc) =>
            inc.id === id
              ? {
                  ...inc,
                  ...patch,
                  amount:
                    patch.amount !== undefined
                      ? Math.max(0, Number.isFinite(patch.amount) ? patch.amount : 0)
                      : inc.amount,
                }
              : inc,
          ),
        })),

      removeIncome: (id) =>
        set((state) => ({
          incomes: state.incomes.filter((inc) => inc.id !== id),
        })),

      addExpense: (item) =>
        set((state) => ({
          expenses: [
            ...state.expenses,
            {
              ...item,
              id: createId('exp'),
              amount: Math.max(0, Number.isFinite(item.amount) ? item.amount : 0),
            },
          ],
        })),

      updateExpense: (id, patch) =>
        set((state) => ({
          expenses: state.expenses.map((exp) =>
            exp.id === id
              ? {
                  ...exp,
                  ...patch,
                  amount:
                    patch.amount !== undefined
                      ? Math.max(0, Number.isFinite(patch.amount) ? patch.amount : 0)
                      : exp.amount,
                }
              : exp,
          ),
        })),

      removeExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((exp) => exp.id !== id),
        })),

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      exportSnapshot: () => {
        const s = get();
        return {
          version: 1,
          displayCurrency: s.displayCurrency,
          viewPeriod: s.viewPeriod,
          exchangeRate: s.exchangeRate,
          allocations: s.allocations,
          incomes: s.incomes,
          expenses: s.expenses,
          darkMode: s.darkMode,
        };
      },

      importSnapshot: (snapshot) => {
        try {
          if (!snapshot || typeof snapshot !== 'object') {
            return { ok: false, error: 'El archivo no contiene un objeto JSON válido.' };
          }
          const validCurrencies: Currency[] = ['MXN', 'USD'];
          const validPeriods: Period[] = ['quincenal', 'mensual', 'anual'];
          const validBuckets: BucketType[] = ['fixed', 'variable', 'savings'];

          const displayCurrency = validCurrencies.includes(snapshot.displayCurrency as Currency)
            ? (snapshot.displayCurrency as Currency)
            : 'MXN';
          const viewPeriod = validPeriods.includes(snapshot.viewPeriod as Period)
            ? (snapshot.viewPeriod as Period)
            : 'mensual';
          const exchangeRate = sanitizeExchangeRate(Number(snapshot.exchangeRate ?? 17.5));

          const rawAlloc = snapshot.allocations ?? DEFAULT_SNAPSHOT.allocations;
          const allocations: AllocationPercentages = {
            fixed: Math.max(0, Math.min(100, Number(rawAlloc.fixed) || 0)),
            variable: Math.max(0, Math.min(100, Number(rawAlloc.variable) || 0)),
            savings: Math.max(0, Math.min(100, Number(rawAlloc.savings) || 0)),
          };

          const incomes: CashFlowItem[] = Array.isArray(snapshot.incomes)
            ? snapshot.incomes
                .filter((i) => i && typeof i.name === 'string')
                .map((i) => ({
                  id: typeof i.id === 'string' && i.id ? i.id : createId('inc'),
                  name: i.name.trim() || 'Ingreso',
                  amount: Math.max(0, Number(i.amount) || 0),
                  currency: validCurrencies.includes(i.currency) ? i.currency : 'MXN',
                  period: validPeriods.includes(i.period) ? i.period : 'mensual',
                }))
            : [];

          const expenses: ExpenseItem[] = Array.isArray(snapshot.expenses)
            ? snapshot.expenses
                .filter((e) => e && typeof e.name === 'string')
                .map((e) => ({
                  id: typeof e.id === 'string' && e.id ? e.id : createId('exp'),
                  name: e.name.trim() || 'Gasto',
                  amount: Math.max(0, Number(e.amount) || 0),
                  currency: validCurrencies.includes(e.currency) ? e.currency : 'MXN',
                  period: validPeriods.includes(e.period) ? e.period : 'mensual',
                  bucket: validBuckets.includes(e.bucket) ? e.bucket : 'fixed',
                }))
            : [];

          set({
            version: 1,
            displayCurrency,
            viewPeriod,
            exchangeRate,
            allocations,
            incomes,
            expenses,
            darkMode: Boolean(snapshot.darkMode),
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'No se pudo procesar el respaldo JSON.' };
        }
      },

      resetDefaults: () => set((state) => ({ ...DEFAULT_SNAPSHOT, darkMode: state.darkMode })),
    }),
    {
      name: STORAGE_KEY,
    },
  ),
);
