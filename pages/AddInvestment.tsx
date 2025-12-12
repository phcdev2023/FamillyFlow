
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addInvestment } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';

const AddInvestment: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [formData, setFormData] = useState({
    name: '',
    type: 'Renda Fixa',
    value: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.value) {
      showNotification('Preencha nome e valor do investimento.', 'warning');
      return;
    }

    try {
      const { error } = await addInvestment({
        name: formData.name,
        type: formData.type,
        value: parseFloat(formData.value),
        profit: 0,
        profitPercent: 0,
        icon: 'savings'
      });

      if (error) throw new Error(error);

      showNotification('Investimento adicionado!', 'success');
      navigate('/investments');
    } catch (error) {
      console.error(error);
      showNotification('Erro ao salvar investimento.', 'error');
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <header className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex size-12 shrink-0 items-center justify-start"></div>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Adicionar Investimento</h1>
        <div className="flex w-12 items-center justify-end"></div>
      </header>

      <main className="flex-1 p-4 pb-24">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Nome do Ativo</label>
            <input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              placeholder="Ex: CDB Banco X"
              type="text"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Tipo</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="form-select w-full appearance-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
            >
              <option className="bg-white dark:bg-card-dark">Renda Fixa</option>
              <option className="bg-white dark:bg-card-dark">Ações</option>
              <option className="bg-white dark:bg-card-dark">FIIs</option>
              <option className="bg-white dark:bg-card-dark">ETF</option>
              <option className="bg-white dark:bg-card-dark">Cripto</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Valor Investido</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
              <input
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
                placeholder="0,00"
                type="number"
              />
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

export default AddInvestment;
