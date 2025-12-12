
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { Investment } from '../types';
import { getInvestments } from '../services/dataService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

const data6M = [
  { name: 'Jan', value: 140000 },
  { name: 'Fev', value: 142000 },
  { name: 'Mar', value: 139000 },
  { name: 'Abr', value: 145000 },
  { name: 'Mai', value: 148000 },
  { name: 'Jun', value: 150000 },
];

const data1A = [
  { name: 'Jun', value: 120000 },
  { name: 'Ago', value: 125000 },
  { name: 'Out', value: 130000 },
  { name: 'Dez', value: 138000 },
  { name: 'Fev', value: 142000 },
  { name: 'Abr', value: 145000 },
  { name: 'Jun', value: 150000 },
];

const data1M = [
  { name: 'W1', value: 148000 },
  { name: 'W2', value: 148500 },
  { name: 'W3', value: 149200 },
  { name: 'W4', value: 150000 },
];

const Investments: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [filter, setFilter] = useState('Todos');
  const [timeRange, setTimeRange] = useState('6M');
  const [displayMode, setDisplayMode] = useState<'percent' | 'value'>('percent');

  const getChartData = () => {
    switch (timeRange) {
      case '1M': return data1M;
      case '1A': return data1A;
      default: return data6M;
    }
  };

  useEffect(() => {
    const fetchInvestments = async () => {
      const { data, error } = await getInvestments();
      if (error) {
        showNotification(error, 'error');
      } else {
        setInvestments(data || []);
      }
    };
    fetchInvestments();
  }, []);

  const filteredInvestments = investments.filter(i => {
    if (filter === 'Todos') return true;
    if (filter === 'Renda Fixa') return i.type === 'Renda Fixa';
    if (filter === 'Ações') return i.type === 'Ações' || i.type === 'ETF' || i.type === 'FIIs';
    return true;
  });

  const [showSettings, setShowSettings] = useState(false);

  const handleExportPDF = () => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.text('Relatório de Investimentos', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);

    // Summary
    const totalValue = investments.reduce((acc, i) => acc + i.value, 0);
    const totalProfit = investments.reduce((acc, i) => acc + i.profit, 0);

    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text(`Patrimônio Total: R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 14, 40);
    doc.text(`Lucro Total: R$ ${totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 14, 46);

    // Table
    const tableData = filteredInvestments.map(inv => [
      inv.name,
      inv.type,
      `R$ ${inv.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      `R$ ${inv.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      `${inv.profitPercent}%`
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['Ativo', 'Tipo', 'Valor Atual', 'Lucro (R$)', 'Rent. (%)']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' }
      }
    });

    doc.save('investimentos.pdf');
    setShowSettings(false);
  };

  const totalValue = investments.reduce((acc, i) => acc + i.value, 0);
  const totalProfit = investments.reduce((acc, i) => acc + i.profit, 0);
  const totalProfitPercent = totalValue > 0 ? ((totalProfit / (totalValue - totalProfit)) * 100) : 0;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <PageHeader
        title="Investimentos"
        backPath="/dashboard"
        rightAction={
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex h-12 w-12 items-center justify-center rounded-full text-slate-900 dark:text-white active:bg-slate-100 dark:active:bg-slate-800 transition-all"
          >
            <span className="material-symbols-outlined text-2xl">tune</span>
          </button>
        }
      />

      {/* Settings Dropdown */}
      {showSettings && (
        <>
          <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setShowSettings(false)}></div>
          <div className="absolute top-16 right-4 z-50 w-56 rounded-2xl bg-white dark:bg-slate-800 p-2 shadow-xl border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Exibir</p>
              <button
                onClick={() => { setDisplayMode('percent'); setShowSettings(false); }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${displayMode === 'percent' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
              >
                <span className="material-symbols-outlined text-lg">percent</span>
                Rentabilidade (%)
              </button>
              <button
                onClick={() => { setDisplayMode('value'); setShowSettings(false); }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${displayMode === 'value' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
              >
                <span className="material-symbols-outlined text-lg">attach_money</span>
                Valor (R$)
              </button>
            </div>
            <div className="h-px bg-slate-100 dark:bg-slate-700 my-1"></div>
            <div className="p-2">
              <button onClick={handleExportPDF} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
                Exportar Relatório
              </button>
            </div>
          </div>
        </>
      )}

      <main className="flex-1 px-4 pb-24">
        {/* Stats - Colorful Modern Cards */}
        <section className="flex flex-col gap-4 pt-4">
          <div className="w-full rounded-2xl bg-slate-900 dark:bg-black text-white p-6 shadow-lg shadow-slate-900/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <span className="material-symbols-outlined text-8xl">account_balance</span>
            </div>
            <div className="relative z-10">
              <p className="text-slate-400 text-sm font-medium mb-1">Patrimônio Total</p>
              <h2 className="text-4xl font-bold tracking-tight mb-2">
                {totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </h2>
              <div className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium backdrop-blur-sm ${totalProfit >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                <span className="material-symbols-outlined text-base">trending_up</span>
                {totalProfitPercent > 0 ? '+' : ''}{totalProfitPercent.toFixed(1)}% este mês
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 rounded-2xl bg-white dark:bg-card-dark p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3">
                <span className="material-symbols-outlined">payments</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Lucro Total</p>
              <p className={`text-lg font-bold ${totalProfit >= 0 ? 'text-slate-900 dark:text-white' : 'text-red-500'}`}>
                {totalProfit >= 0 ? '+' : ''}{totalProfit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>
            <div className="flex-1 rounded-2xl bg-white dark:bg-card-dark p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="size-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
                <span className="material-symbols-outlined">pie_chart</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Alocação</p>
              <p className="text-slate-900 dark:text-white text-lg font-bold">Diversificada</p>
            </div>
          </div>
        </section>

        {/* Charts */}
        <section className="flex flex-wrap gap-4 px-0 py-6">
          <div className="flex w-full flex-col gap-2">
            <div className="flex justify-between items-center">
              <p className="text-slate-900 dark:text-white text-base font-bold">Desempenho</p>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-500 focus:outline-none cursor-pointer"
              >
                <option value="6M">6 Meses</option>
                <option value="1A">1 Ano</option>
                <option value="1M">1 Mês</option>
              </select>
            </div>

            <div className="flex h-[180px] flex-1 flex-col py-4 w-full bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getChartData()}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex justify-between px-2 mt-2">
                {getChartData().map((d, i) => (
                  // Show label only for some points to avoid crowding if needed, or all for 6M
                  <p key={i} className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase w-6 text-center">{d.name}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <nav className="sticky top-16 z-20 flex px-0 py-3 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm -mx-4 px-4 border-b border-transparent transition-colors">
          <div className="flex h-11 flex-1 items-center justify-center rounded-xl bg-slate-200/50 dark:bg-slate-800 p-1">
            {['Todos', 'Renda Fixa', 'Ações'].map(f => (
              <label key={f} onClick={() => setFilter(f)} className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 ${filter === f ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'} text-xs font-bold transition-all active:scale-95`}>
                <span className="truncate">{f}</span>
              </label>
            ))}
          </div>
        </nav>

        <section className="flex flex-col gap-3 pt-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Meus Ativos</h2>
          {filteredInvestments.map((inv) => (
            <div key={inv.id} className="flex items-center gap-4 py-3 justify-between active:scale-[0.99] transition-transform cursor-pointer rounded-2xl bg-white dark:bg-card-dark p-4 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md">
              <div className="flex items-center gap-4">
                <div className="text-white flex items-center justify-center rounded-xl bg-indigo-500 shrink-0 size-12 shadow-md shadow-indigo-500/20">
                  <span className="material-symbols-outlined text-2xl">{inv.icon}</span>
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-slate-900 dark:text-white text-base font-bold line-clamp-1">{inv.name}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium line-clamp-2">R$ {inv.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className={`inline-flex px-2 py-0.5 rounded-md ${inv.profit >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-red-100 text-red-700'} mb-1`}>
                  <p className="text-xs font-bold">
                    {displayMode === 'percent'
                      ? `${inv.profitPercent >= 0 ? '+' : ''}${inv.profitPercent}%`
                      : `${inv.profit >= 0 ? '+' : '-'}R$ ${Math.abs(inv.profit).toLocaleString('pt-BR', { notation: 'compact' })}`
                    }
                  </p>
                </div>
                <p className={`text-xs font-medium ${inv.profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {displayMode === 'percent'
                    ? `${inv.profit >= 0 ? '+' : '-'}R$ ${Math.abs(inv.profit).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    : `${inv.profitPercent >= 0 ? '+' : ''}${inv.profitPercent}%`
                  }
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>

      <div className="fixed bottom-6 right-6 z-40">
        <button onClick={() => navigate('/investments/add')} className="flex items-center justify-center size-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-4xl">add</span>
        </button>
      </div>
    </div>
  );
};


export default Investments;
