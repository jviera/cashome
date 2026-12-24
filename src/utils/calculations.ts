import type {
  AllocationPercentages,
  BucketSummary,
  BucketType,
  BudgetSummary,
  CashFlowItem,
  Currency,
  ExpenseItem,
  Period,
} from '../types/budget';

export const PERIODS_PER_YEAR: Record<Period, number> = {
  quincenal: 24,
  mensual: 12,
  anual: 1,
};

export const BUCKET_ORDER: BucketType[] = ['fixed', 'variable', 'savings'];

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sanitizeExchangeRate(rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) {
    return 1;
  }
  return rate;
}

export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  mxnPerUsd: number,
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const rate = sanitizeExchangeRate(mxnPerUsd);
  return from === 'USD' ? amount * rate : amount / rate;
}

export function convertPeriod(amount: number, from: Period, to: Period): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const annual = amount * PERIODS_PER_YEAR[from];
  return annual / PERIODS_PER_YEAR[to];
}

export function normalizeItemAmount(
  item: Pick<CashFlowItem, 'amount' | 'currency' | 'period'>,
  targetCurrency: Currency,
  targetPeriod: Period,
  mxnPerUsd: number,
): number {
  const inTargetCurrency = convertCurrency(item.amount, item.currency, targetCurrency, mxnPerUsd);
  const inTargetPeriod = convertPeriod(inTargetCurrency, item.period, targetPeriod);
  return roundMoney(inTargetPeriod);
}

export function getAllocationSum(allocations: AllocationPercentages): number {
  return roundMoney(allocations.fixed + allocations.variable + allocations.savings);
}

export function autoBalanceAllocations(
  allocations: AllocationPercentages,
  lockedBucket?: BucketType,
): AllocationPercentages {
  const clamped: AllocationPercentages = {
    fixed: Math.max(0, Math.min(100, roundMoney(allocations.fixed))),
    variable: Math.max(0, Math.min(100, roundMoney(allocations.variable))),
    savings: Math.max(0, Math.min(100, roundMoney(allocations.savings))),
  };

  if (lockedBucket) {
    const others = BUCKET_ORDER.filter((b) => b !== lockedBucket);
    const remaining = Math.max(0, roundMoney(100 - clamped[lockedBucket]));
    const othersSum = others.reduce((acc, b) => acc + clamped[b], 0);
    const result = { ...clamped };

    if (othersSum === 0) {
      const half = roundMoney(remaining / 2);
      result[others[0]] = half;
      result[others[1]] = roundMoney(remaining - half);
    } else {
      const firstScaled = roundMoney((clamped[others[0]] / othersSum) * remaining);
      result[others[0]] = firstScaled;
      result[others[1]] = roundMoney(remaining - firstScaled);
    }
    return result;
  }

  const total = getAllocationSum(clamped);
  if (total === 0) {
    return { fixed: 50, variable: 30, savings: 20 };
  }

  const fixed = roundMoney((clamped.fixed / total) * 100);
  const variable = roundMoney((clamped.variable / total) * 100);
  const savings = roundMoney(100 - fixed - variable);
  return { fixed, variable, savings };
}

export function calculateBudgetSummary(params: {
  incomes: CashFlowItem[];
  expenses: ExpenseItem[];
  allocations: AllocationPercentages;
  displayCurrency: Currency;
  viewPeriod: Period;
  exchangeRate: number;
}): BudgetSummary {
  const { incomes, expenses, allocations, displayCurrency, viewPeriod, exchangeRate } = params;

  const totalIncome = roundMoney(
    incomes.reduce(
      (sum, item) => sum + normalizeItemAmount(item, displayCurrency, viewPeriod, exchangeRate),
      0,
    ),
  );

  const allocationSum = getAllocationSum(allocations);
  const isAllocationBalanced = Math.abs(allocationSum - 100) < 0.01;

  const buckets = {} as Record<BucketType, BucketSummary>;
  let totalAssigned = 0;

  for (const bucket of BUCKET_ORDER) {
    const items = expenses.filter((e) => e.bucket === bucket);
    const assignedAmount = roundMoney(
      items.reduce(
        (sum, item) => sum + normalizeItemAmount(item, displayCurrency, viewPeriod, exchangeRate),
        0,
      ),
    );
    const targetPercent = allocations[bucket];
    const targetAmount = roundMoney((totalIncome * targetPercent) / 100);
    const remainingAmount = roundMoney(targetAmount - assignedAmount);
    const actualPercent = totalIncome > 0 ? roundMoney((assignedAmount / totalIncome) * 100) : 0;

    buckets[bucket] = {
      bucket,
      targetPercent,
      actualPercent,
      targetAmount,
      assignedAmount,
      remainingAmount,
      itemCount: items.length,
    };

    totalAssigned = roundMoney(totalAssigned + assignedAmount);
  }

  const netCashFlow = roundMoney(totalIncome - totalAssigned);

  return {
    totalIncome,
    totalAssigned,
    netCashFlow,
    allocationSum,
    isAllocationBalanced,
    buckets,
  };
}

export function buildPeriodComparison(params: {
  incomes: CashFlowItem[];
  expenses: ExpenseItem[];
  allocations: AllocationPercentages;
  displayCurrency: Currency;
  exchangeRate: number;
}): Array<{
  period: Period;
  label: string;
  ingresos: number;
  fijos: number;
  variables: number;
  ahorro: number;
  saldo: number;
}> {
  const periods: Array<{ period: Period; label: string }> = [
    { period: 'quincenal', label: 'Quincenal' },
    { period: 'mensual', label: 'Mensual' },
    { period: 'anual', label: 'Anual' },
  ];

  return periods.map(({ period, label }) => {
    const summary = calculateBudgetSummary({
      ...params,
      viewPeriod: period,
    });

    return {
      period,
      label,
      ingresos: summary.totalIncome,
      fijos: summary.buckets.fixed.assignedAmount,
      variables: summary.buckets.variable.assignedAmount,
      ahorro: summary.buckets.savings.assignedAmount,
      saldo: summary.netCashFlow,
    };
  });
}
