import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BudgetSummary, Currency } from '../types/budget';
import { formatCompactNumber, formatMoney } from '../utils/format';

interface ChartsSectionProps {
  summary: BudgetSummary;
  comparisonData: Array<{
    period: string;
    label: string;
    ingresos: number;
    fijos: number;
    variables: number;
    ahorro: number;
    saldo: number;
  }>;
  displayCurrency: Currency;
  darkMode: boolean;
}

const COLORS = {
  fixed: '#0ea5e9',
  variable: '#f59e0b',
  savings: '#10b981',
  unassigned: '#94a3b8',
  income: '#0f766e',
};

export function ChartsSection({
  summary,
  comparisonData,
  displayCurrency,
  darkMode,
}: ChartsSectionProps) {
  const [pieMode, setPieMode] = useState<'assigned' | 'target'>('assigned');

  const pieData =
    pieMode === 'target'
      ? [
          { name: 'Gastos fijos', value: summary.buckets.fixed.targetAmount, color: COLORS.fixed },
          { name: 'Gastos variables', value: summary.buckets.variable.targetAmount, color: COLORS.variable },
          { name: 'Ahorro', value: summary.buckets.savings.targetAmount, color: COLORS.savings },
        ].filter((d) => d.value > 0)
      : [
          { name: 'Gastos fijos', value: summary.buckets.fixed.assignedAmount, color: COLORS.fixed },
          { name: 'Gastos variables', value: summary.buckets.variable.assignedAmount, color: COLORS.variable },
          { name: 'Ahorro', value: summary.buckets.savings.assignedAmount, color: COLORS.savings },
          ...(summary.netCashFlow > 0
            ? [{ name: 'Sin asignar', value: summary.netCashFlow, color: COLORS.unassigned }]
            : []),
        ].filter((d) => d.value > 0);

  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    borderColor: darkMode ? '#334155' : '#e2e8f0',
    borderRadius: '0.75rem',
    color: darkMode ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Donut chart */}
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Distribución del presupuesto
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compara tus metas porcentuales contra lo asignado.
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setPieMode('assigned')}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                pieMode === 'assigned'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Asignado
            </button>
            <button
              type="button"
              onClick={() => setPieMode('target')}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                pieMode === 'target'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Meta %
            </button>
          </div>
        </div>

        <div className="mt-4 h-72 w-full">
          {pieData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Agrega ingresos o gastos para visualizar la gráfica.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => formatMoney(value, displayCurrency)}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </article>

      {/* Period comparison bar chart */}
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Proyección comparativa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ingresos vs. gastos fijos, variables y ahorro en cada periodo ({displayCurrency}).
          </p>
        </div>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value: number) => formatCompactNumber(value, displayCurrency)}
                width={64}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: number, name: string) => [formatMoney(value, displayCurrency), name]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="ingresos" name="Ingresos" fill={COLORS.income} radius={[4, 4, 0, 0]} />
              <Bar dataKey="fijos" name="Fijos" fill={COLORS.fixed} radius={[4, 4, 0, 0]} />
              <Bar dataKey="variables" name="Variables" fill={COLORS.variable} radius={[4, 4, 0, 0]} />
              <Bar dataKey="ahorro" name="Ahorro" fill={COLORS.savings} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}
