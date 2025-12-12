
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Goal } from '../types';
import { getGoals } from '../services/dataService';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

const SavingsGoals: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    const fetchGoals = async () => {
      const { data, error } = await getGoals();
      if (error) {
        showNotification(error, 'error');
      } else {
        setGoals(data || []);
      }
    };
    fetchGoals();
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <PageHeader
        title="Metas de Economia"
        backPath="/goals"
      />

      <main className="flex flex-col gap-3 px-4 py-4 pb-24 h-full flex-grow">
        {goals.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
            <div className="bg-slate-100 dark:bg-slate-800/50 p-6 rounded-full mb-4">
              <span className="material-symbols-outlined text-4xl text-slate-400 dark:text-slate-500">savings</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Nenhuma meta ainda</h3>
            <p className="text-sm text-slate-500 max-w-[200px] mt-1">Defina um objetivo para começar a economizar.</p>
          </div>
        )}
        {goals.map((goal, idx) => {
          const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          return (
            <div key={idx} className="flex flex-col gap-4 bg-white dark:bg-card-dark p-4 rounded-xl active:scale-[0.99] transition-all border border-slate-100 dark:border-white/5 shadow-lg hover:bg-slate-50 dark:hover:bg-input-dark cursor-pointer">
              <div className="flex items-start gap-4">
                <div className={`text-slate-900 dark:text-white flex items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/10 shrink-0 size-12 transition-colors`}>
                  <span className={`material-symbols-outlined text-3xl text-emerald-600 dark:text-emerald-400`}>{goal.icon}</span>
                </div>
                <div className="flex flex-1 flex-col justify-center gap-1">
                  <p className="text-slate-900 dark:text-white text-base font-medium">{goal.title}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-slate-500 dark:text-text-secondary-dark text-sm font-normal">{goal.deadline}</p>
                    <p className="text-slate-900 dark:text-white font-medium text-sm">R$ {goal.currentAmount.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full">
                <div className="flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 h-2.5 transition-colors">
                  <div className="h-2.5 rounded-full bg-emerald-500" style={{ width: `${percent}%` }}></div>
                </div>
                <p className="text-slate-700 dark:text-white text-sm font-medium w-8 text-right">{percent}%</p>
              </div>
            </div>
          )
        })}
      </main>

      <div className="fixed bottom-6 right-6 z-40">
        <button onClick={() => navigate('/goals/add')} className="flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary text-white shadow-lg hover:scale-105 active:scale-95 transition-transform shadow-primary/30">
          <span className="material-symbols-outlined text-4xl">add</span>
        </button>
      </div>
    </div>
  );
};

export default SavingsGoals;
