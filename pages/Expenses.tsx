
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Transaction } from '../types';
import { getTransactions } from '../services/dataService';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

const Expenses: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState('Todos');
  const [showBalance, setShowBalance] = useState(true);

  const categoryConfig: Record<string, { bg: string, text: string, activeBg: string, activeText: string }> = {
    'Todos': { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-300', activeBg: 'bg-slate-900 dark:bg-white', activeText: 'text-white dark:text-slate-900' },
    'Alimentação': { bg: 'bg-orange-50 dark:bg-orange-500/10', text: 'text-orange-600 dark:text-orange-400', activeBg: 'bg-orange-500', activeText: 'text-white' },
    'Moradia': { bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', activeBg: 'bg-blue-500', activeText: 'text-white' },
    'Lazer': { bg: 'bg-purple-50 dark:bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400', activeBg: 'bg-purple-500', activeText: 'text-white' },
    'Transporte': { bg: 'bg-indigo-50 dark:bg-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-400', activeBg: 'bg-indigo-500', activeText: 'text-white' },
    'Saúde': { bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400', activeBg: 'bg-red-500', activeText: 'text-white' },
  };

  const getCategoryStyle = (cat: string, isActive: boolean) => {
    const config = categoryConfig[cat] || categoryConfig['Todos'];
    return isActive
      ? `${config.activeBg} ${config.activeText} shadow-md`
      : `${config.bg} ${config.text} hover:opacity-80`;
  };

  useEffect(() => {
    const fetchTransactions = async () => {
      const { data, error } = await getTransactions();
      if (error) {
        showNotification(error, 'error');
      } else {
        setTransactions(data || []);
      }
    };
    fetchTransactions();
  }, []);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthExpenses = transactions
    .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((acc, t) => acc + t.amount, 0);

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'Todos') return true;
    if (filter === 'Alimentação') return t.category === 'Alimentação';
    if (filter === 'Moradia') return t.category === 'Moradia';
    if (filter === 'Lazer') return t.category === 'Lazer';
    if (filter === 'Transporte') return t.category === 'Transporte';
    if (filter === 'Saúde') return t.category === 'Saúde';
    return true;
  });

  return (
    <>
      <PageHeader
        title="Despesas"
        backPath="/dashboard"
        rightAction={
          <button className="flex items-center justify-center rounded-full h-10 w-10 active:bg-slate-200 dark:active:bg-white/10 transition-colors">
            <span className="material-symbols-outlined text-slate-900 dark:text-white text-2xl">notifications</span>
          </button>
        }
      />

      <div className="px-4">
        <div className="flex flex-col items-center justify-center py-6 gap-2 transition-transform">
          <div onClick={() => setShowBalance(!showBalance)} className="flex items-center gap-2 cursor-pointer group p-2">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">Total Gasto (Mês)</span>
            <span className="material-symbols-outlined text-slate-400 text-lg group-hover:text-slate-600 transition-colors">
              {showBalance ? 'visibility' : 'visibility_off'}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <h1 className="text-5xl font-bold tracking-tight mb-2 text-red-600 dark:text-red-500">
              {showBalance ? `-${monthExpenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace('-', '')}` : '••••••'}
            </h1>
          </div>
        </div>

        <div className="flex gap-3 py-3 flex-wrap sticky top-16 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm -mx-4 px-4 border-b border-slate-200 dark:border-white/5 transition-colors">
          {['Todos', 'Alimentação', 'Moradia', 'Lazer', 'Transporte', 'Saúde'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-full px-5 active:scale-95 transition-all duration-200 font-medium text-sm ${getCategoryStyle(f, filter === f)}`}
            >
              <p>{f}</p>
            </button>
          ))}
        </div>

        <div className="space-y-4 pb-4 mt-2">
          {filteredTransactions.length === 0 ? (
            <p className="text-center text-slate-500 dark:text-text-secondary-dark mt-10">Nenhuma despesa encontrada.</p>
          ) : (
            filteredTransactions.map((t) => (
              <div key={t.id} className="flex items-center gap-4 bg-white dark:bg-card-dark p-4 rounded-xl min-h-[72px] justify-between shadow-sm border border-slate-100 dark:border-white/5 active:scale-[0.99] transition-all">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center rounded-full bg-slate-100 dark:bg-[#334155] shrink-0 size-12 text-slate-600 dark:text-white">
                    <span className="material-symbols-outlined">{t.icon}</span>
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="text-base font-medium line-clamp-1 text-slate-900 dark:text-white">{t.title}</p>
                    <p className="text-slate-500 dark:text-text-secondary-dark text-sm line-clamp-2">{t.subtitle} • {t.category}</p>
                  </div>
                </div>
                <div className="shrink-0"><p className="text-red-500 dark:text-red-400 text-base font-semibold">- R$ {t.amount.toFixed(2)}</p></div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="fixed bottom-28 right-6 z-40">
        <button onClick={() => navigate('/expenses/add')} className="flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary text-white shadow-lg hover:scale-105 active:scale-95 transition-transform shadow-primary/30">
          <span className="material-symbols-outlined text-4xl">add</span>
        </button>
      </div>

    </>
  );
};

export default Expenses;
