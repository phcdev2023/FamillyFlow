
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addBill } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';

const AddBill: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    dueDate: '',
    category: ''
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.amount) {
      showNotification("Preencha nome e valor!", 'warning');
      return;
    }

    try {
      const { error } = await addBill({
        name: formData.name,
        amount: parseFloat(formData.amount),
        dueDate: `Vence em ${Math.floor(Math.random() * 10) + 1} dias`,
        status: 'Pendente',
        icon: 'receipt_long',
        bgIconClass: 'bg-orange-100 dark:bg-orange-500/20',
        iconColorClass: 'text-orange-500 dark:text-orange-400'
      });

      if (error) throw new Error(error);

      showNotification('Conta adicionada com sucesso!', 'success');
      navigate('/bills');
    } catch (error) {
      console.error("Erro ao salvar conta:", error);
      showNotification('Erro ao salvar conta. Tente novamente.', 'error');
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <header className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex size-12 shrink-0 items-center justify-start"></div>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Adicionar Conta</h1>
        <div className="flex w-12 items-center justify-end"></div>
      </header>

      <main className="flex-1 p-4 pb-24">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="bill-name">Nome da Conta</label>
            <input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              id="bill-name"
              placeholder="Ex: Conta de Luz"
              type="text"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="bill-amount">Valor</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
              <input
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
                id="bill-amount"
                placeholder="0,00"
                type="number"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="due-date">Data de Vencimento</label>
            <div className="relative">
              <input
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="form-input relative w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 pr-12 transition-all shadow-sm dark:shadow-none"
                id="due-date"
                type="date"
              />
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-500 dark:text-text-secondary-dark">
                <span className="material-symbols-outlined">calendar_today</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="category">Categoria</label>
            <div className="relative">
              <select className="form-select w-full appearance-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 pr-12 transition-all shadow-sm dark:shadow-none" id="category" defaultValue="">
                <option className="bg-white dark:bg-card-dark" value="" disabled>Selecione uma categoria</option>
                <option className="bg-white dark:bg-card-dark">Moradia</option>
                <option className="bg-white dark:bg-card-dark">Alimentação</option>
                <option className="bg-white dark:bg-card-dark">Transporte</option>
                <option className="bg-white dark:bg-card-dark">Lazer</option>
                <option className="bg-white dark:bg-card-dark">Educação</option>
                <option className="bg-white dark:bg-card-dark">Saúde</option>
                <option className="bg-white dark:bg-card-dark">Outros</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-500 dark:text-text-secondary-dark">
                <span className="material-symbols-outlined">expand_more</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="frequency">Frequência</label>
            <div className="relative">
              <select className="form-select w-full appearance-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 pr-12 transition-all shadow-sm dark:shadow-none" id="frequency">
                <option className="bg-white dark:bg-card-dark">Única</option>
                <option className="bg-white dark:bg-card-dark">Mensal</option>
                <option className="bg-white dark:bg-card-dark">Anual</option>
                <option className="bg-white dark:bg-card-dark">Semanal</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-500 dark:text-text-secondary-dark">
                <span className="material-symbols-outlined">expand_more</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark" htmlFor="notes">Observações (opcional)</label>
            <textarea className="form-textarea w-full resize-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary p-4 transition-all shadow-sm dark:shadow-none" id="notes" placeholder="Adicione uma nota..." rows={3}></textarea>
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 py-4 border-t border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="flex-1 rounded-xl bg-white dark:bg-card-dark py-3 text-center text-base font-bold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-input-dark active:scale-95 transition-all shadow-sm dark:shadow-none border border-slate-200 dark:border-none">Cancelar</button>
          <button onClick={handleSubmit} className="flex-1 rounded-xl bg-primary py-3 text-center text-base font-bold text-white shadow-lg shadow-primary/30 hover:bg-blue-500 active:scale-95 transition-all">Salvar</button>
        </div>
      </footer>
    </div>
  );
};

export default AddBill;
