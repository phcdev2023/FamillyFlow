import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, YAxis, CartesianGrid } from 'recharts';

interface ChartData {
    month: string;
    income: number;
    expense: number;
}

interface FinancialChartProps {
    data: ChartData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">{label}</p>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <p className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">
                            +{payload[0].value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <p className="text-red-500 dark:text-red-400 text-sm font-bold">
                            -{payload[1].value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

const FinancialChart: React.FC<FinancialChartProps> = ({ data }) => {
    return (
        <div className="w-full h-64 bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Fluxo de Caixa</h3>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <div className="size-2.5 rounded-full bg-emerald-500"></div>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Receitas</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="size-2.5 rounded-full bg-red-500"></div>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Despesas</span>
                    </div>
                </div>
            </div>

            <ResponsiveContainer width="100%" height="85%">
                <BarChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 10,
                        left: -20,
                        bottom: 5,
                    }}
                    barGap={8}
                >
                    <defs>
                        <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                            <stop offset="100%" stopColor="#34d399" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ef4444" stopOpacity={1} />
                            <stop offset="100%" stopColor="#f87171" stopOpacity={0.6} />
                        </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />

                    <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        tickFormatter={(value) => `${value / 1000}k`}
                    />

                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />

                    <Bar
                        dataKey="income"
                        fill="url(#incomeGradient)"
                        radius={[20, 20, 20, 20]}
                        barSize={12}
                        animationDuration={1500}
                    />
                    <Bar
                        dataKey="expense"
                        fill="url(#expenseGradient)"
                        radius={[20, 20, 20, 20]}
                        barSize={12}
                        animationDuration={1500}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default FinancialChart;
