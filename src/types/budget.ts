export type Currency = 'MXN' | 'USD';

export type Period = 'quincenal' | 'mensual' | 'anual';

export type BucketType = 'fixed' | 'variable' | 'savings';

export interface CashFlowItem {
  id: string;
  name: string;
  amount: number;
  currency: Currency;
  period: Period;
}

export interface ExpenseItem extends CashFlowItem {
  bucket: BucketType;
}

export interface AllocationPercentages {
  fixed: number;
  variable: number;
  savings: number;
}

export interface BucketSummary {
  bucket: BucketType;
  targetPercent: number;
  actualPercent: number;
  targetAmount: number;
  assignedAmount: number;
  remainingAmount: number;
  itemCount: number;
}

export interface BudgetSummary {
  totalIncome: number;
  totalAssigned: number;
  netCashFlow: number;
  allocationSum: number;
  isAllocationBalanced: boolean;
  buckets: Record<BucketType, BucketSummary>;
}

export interface BudgetSnapshot {
  version: number;
  displayCurrency: Currency;
  viewPeriod: Period;
  exchangeRate: number;
  allocations: AllocationPercentages;
  incomes: CashFlowItem[];
  expenses: ExpenseItem[];
  darkMode: boolean;
}
