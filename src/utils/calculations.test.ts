import { describe, expect, it } from 'vitest';
import {
  autoBalanceAllocations,
  buildPeriodComparison,
  calculateBudgetSummary,
  convertCurrency,
  convertPeriod,
  getAllocationSum,
  normalizeItemAmount,
} from './calculations';

describe('Currency conversions', () => {
  it('returns the same amount when currencies match', () => {
    expect(convertCurrency(1500, 'MXN', 'MXN', 17.5)).toBe(1500);
    expect(convertCurrency(200, 'USD', 'USD', 17.5)).toBe(200);
  });

  it('converts USD to MXN and back using the exchange rate', () => {
    expect(convertCurrency(100, 'USD', 'MXN', 17.5)).toBe(1750);
    expect(convertCurrency(1750, 'MXN', 'USD', 17.5)).toBe(100);
  });
});

describe('Period conversions', () => {
  it('converts between quincenal, mensual and anual accurately', () => {
    expect(convertPeriod(10000, 'quincenal', 'mensual')).toBe(20000);
    expect(convertPeriod(10000, 'quincenal', 'anual')).toBe(240000);
    expect(convertPeriod(120000, 'anual', 'mensual')).toBe(10000);
    expect(convertPeriod(120000, 'anual', 'quincenal')).toBe(5000);
  });

  it('normalizes both currency and period together', () => {
    // 100 USD quincenal at 18 MXN/USD = 1800 MXN quincenal = 3600 MXN mensual
    const result = normalizeItemAmount(
      { amount: 100, currency: 'USD', period: 'quincenal' },
      'MXN',
      'mensual',
      18,
    );
    expect(result).toBe(3600);
  });
});

describe('Allocation helpers', () => {
  it('detects balanced and unbalanced allocations', () => {
    expect(getAllocationSum({ fixed: 50, variable: 30, savings: 20 })).toBe(100);
    expect(getAllocationSum({ fixed: 60, variable: 30, savings: 20 })).toBe(110);
  });

  it('auto-balances arbitrary percentages to sum exactly 100', () => {
    const balanced = autoBalanceAllocations({ fixed: 60, variable: 30, savings: 30 });
    expect(getAllocationSum(balanced)).toBe(100);
    expect(balanced.fixed).toBe(50);
    expect(balanced.variable).toBe(25);
    expect(balanced.savings).toBe(25);
  });

  it('falls back to 50/30/20 when all allocations are zero', () => {
    expect(autoBalanceAllocations({ fixed: 0, variable: 0, savings: 0 })).toEqual({
      fixed: 50,
      variable: 30,
      savings: 20,
    });
  });
});

describe('calculateBudgetSummary', () => {
  it('aggregates mixed currencies and periods accurately', () => {
    const summary = calculateBudgetSummary({
      incomes: [
        { id: '1', name: 'Sueldo', amount: 10000, currency: 'MXN', period: 'quincenal' },
        { id: '2', name: 'Extra', amount: 500, currency: 'USD', period: 'mensual' },
      ],
      expenses: [
        {
          id: 'e1',
          name: 'Renta',
          amount: 12000,
          currency: 'MXN',
          period: 'mensual',
          bucket: 'fixed',
        },
        {
          id: 'e2',
          name: 'Despensa',
          amount: 2000,
          currency: 'MXN',
          period: 'quincenal',
          bucket: 'variable',
        },
        {
          id: 'e3',
          name: 'Inversion',
          amount: 100,
          currency: 'USD',
          period: 'mensual',
          bucket: 'savings',
        },
      ],
      allocations: { fixed: 50, variable: 30, savings: 20 },
      displayCurrency: 'MXN',
      viewPeriod: 'mensual',
      exchangeRate: 20,
    });

    // Income: 20,000 + (500 * 20) = 30,000 MXN/mes
    expect(summary.totalIncome).toBe(30000);
    expect(summary.isAllocationBalanced).toBe(true);

    // Fixed: target 15,000, assigned 12,000 -> remaining 3,000
    expect(summary.buckets.fixed.targetAmount).toBe(15000);
    expect(summary.buckets.fixed.assignedAmount).toBe(12000);
    expect(summary.buckets.fixed.remainingAmount).toBe(3000);

    // Variable: target 9,000, assigned 4,000 -> remaining 5,000
    expect(summary.buckets.variable.targetAmount).toBe(9000);
    expect(summary.buckets.variable.assignedAmount).toBe(4000);
    expect(summary.buckets.variable.remainingAmount).toBe(5000);

    // Savings: target 6,000, assigned 2,000 -> remaining 4,000
    expect(summary.buckets.savings.targetAmount).toBe(6000);
    expect(summary.buckets.savings.assignedAmount).toBe(2000);
    expect(summary.buckets.savings.remainingAmount).toBe(4000);

    expect(summary.totalAssigned).toBe(18000);
    expect(summary.netCashFlow).toBe(12000);
  });

  it('builds consistent quincenal, mensual and anual comparison', () => {
    const data = buildPeriodComparison({
      incomes: [{ id: '1', name: 'Sueldo', amount: 12000, currency: 'MXN', period: 'mensual' }],
      expenses: [
        {
          id: 'e1',
          name: 'Renta',
          amount: 6000,
          currency: 'MXN',
          period: 'mensual',
          bucket: 'fixed',
        },
      ],
      allocations: { fixed: 50, variable: 30, savings: 20 },
      displayCurrency: 'MXN',
      exchangeRate: 18,
    });

    expect(data).toHaveLength(3);
    expect(data[0].ingresos).toBe(6000); // quincenal
    expect(data[1].ingresos).toBe(12000); // mensual
    expect(data[2].ingresos).toBe(144000); // anual
  });
});
