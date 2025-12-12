
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addTransaction } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

import { auth } from '../services/firebase';

const AddTransaction: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  // ... state ...
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Alimentação',
    date: new Date().toISOString().split('T')[0],
    type: 'expense' as 'income' | 'expense'
  });

  const handleSubmit = async () => {
    if (!formData.title || !formData.amount) {
      showNotification('Por favor, preencha a descrição e o valor.', 'warning');
      return;
    }

    let icon = formData.type === 'expense' ? 'receipt_long' : 'attach_money';

    if (formData.type === 'expense') {
      if (formData.category === 'Alimentação') icon = 'restaurant';
      if (formData.category === 'Moradia') icon = 'home';
      if (formData.category === 'Lazer') icon = 'movie';
      if (formData.category === 'Transporte') icon = 'directions_car';
    } else {
      if (formData.category === 'Salário') icon = 'work';
      if (formData.category === 'Freelance') icon = 'computer';
      if (formData.category === 'Investimentos') icon = 'trending_up';
    }

    try {
      const user = auth.currentUser;
      const userName = user?.displayName || 'Membro da Família';
      // Simple hash specific color based on name length or random for now, since we don't have user profiles in DB yet
      const colors = ['bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-pink-100 text-pink-600', 'bg-orange-100 text-orange-600'];
      const userColor = colors[userName.length % colors.length];

      const { error } = await addTransaction({
        title: formData.title,
        subtitle: userName, // Using existing subtitle field for compatibility
        amount: parseFloat(formData.amount),
        date: formData.date,
        type: formData.type,
        category: formData.category,
        icon: icon,
        userName: userName,
        userColor: userColor
      });

      if (error) {
        throw new Error(error);
      }

      showNotification('Despesa salva com sucesso!', 'success');
      navigate('/expenses');
    } catch (error) {
      console.error("Erro ao salvar despesa:", error);
      showNotification('Erro ao salvar despesa. Tente novamente.', 'error');
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <header className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex size-12 shrink-0 items-center justify-start"></div>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Nova Despesa</h1>
        <div className="flex w-12 items-center justify-end"></div>
      </header>

      <main className="flex-1 p-4 pb-24">
        <div className="flex flex-col gap-6">
          {/* Type Toggle */}
          <div className="flex p-1 bg-slate-100 dark:bg-card-dark rounded-xl border border-slate-200 dark:border-white/5">
            <button
              onClick={() => setFormData({ ...formData, type: 'expense' })}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formData.type === 'expense' ? 'bg-white dark:bg-slate-700 text-red-500 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              Despesa
            </button>
            <button
              onClick={() => setFormData({ ...formData, type: 'income' })}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formData.type === 'income' ? 'bg-white dark:bg-slate-700 text-green-500 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              Receita
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Descrição</label>
            <input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              placeholder="Ex: Almoço"
              type="text"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Valor</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
              <input
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
                placeholder="0,00"
                type="number"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Data</label>
            <div className="relative">
              <input
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="form-input relative w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 pr-12 transition-all shadow-sm dark:shadow-none"
                type="date"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Categoria</label>
            <div className="relative">
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="form-select w-full appearance-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 pr-12 transition-all shadow-sm dark:shadow-none"
              >
                {formData.type === 'expense' ? (
                  <>
                    <option className="bg-white dark:bg-card-dark">Alimentação</option>
                    <option className="bg-white dark:bg-card-dark">Moradia</option>
                    <option className="bg-white dark:bg-card-dark">Transporte</option>
                    <option className="bg-white dark:bg-card-dark">Lazer</option>
                    <option className="bg-white dark:bg-card-dark">Saúde</option>
                    <option className="bg-white dark:bg-card-dark">Outros</option>
                  </>
                ) : (
                  <>
                    <option className="bg-white dark:bg-card-dark">Salário</option>
                    <option className="bg-white dark:bg-card-dark">Freelance</option>
                    <option className="bg-white dark:bg-card-dark">Investimentos</option>
                    <option className="bg-white dark:bg-card-dark">Presente</option>
                    <option className="bg-white dark:bg-card-dark">Outros</option>
                  </>
                )}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-500 dark:text-text-secondary-dark">
                <span className="material-symbols-outlined">expand_more</span>
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 py-4 border-t border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="flex-1 rounded-xl bg-white dark:bg-card-dark py-3 text-center text-base font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-input-dark active:scale-95 transition-all border border-slate-200 dark:border-none shadow-sm dark:shadow-none">Cancelar</button>
          <button onClick={handleSubmit} className="flex-1 rounded-xl bg-primary py-3 text-center text-base font-bold text-white shadow-lg shadow-primary/30 hover:bg-blue-500 active:scale-95 transition-all">Salvar</button>
        </div>
      </footer>
    </div>
  );
};

export default AddTransaction;
