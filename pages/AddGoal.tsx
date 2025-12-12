
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addGoal } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';

const AddGoal: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    icon: 'savings',
    image: ''
  });

  const handleSubmit = async () => {
    if (!formData.title || !formData.targetAmount) {
      showNotification("Preencha título e valor alvo!", 'warning');
      return;
    }

    try {
      const { error } = await addGoal({
        title: formData.title,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: parseFloat(formData.currentAmount || '0'),
        deadline: `Falta ${formData.deadline} meses`,
        icon: formData.icon,
        iconBgClass: 'bg-primary/20',
        iconColorClass: 'text-primary',
        image: formData.image || undefined
      });

      if (error) throw new Error(error);

      showNotification('Meta criada com sucesso!', 'success');
      navigate('/goals');
    } catch (error) {
      console.error("Erro ao salvar meta:", error);
      showNotification('Erro ao salvar meta. Tente novamente.', 'error');
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <header className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex size-12 shrink-0 items-center justify-start"></div>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Nova Meta</h1>
        <div className="flex w-12 items-center justify-end"></div>
      </header>

      <main className="flex-1 p-4 pb-24">
        <div className="flex flex-col gap-6">

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Imagem de Capa (URL)</label>
            {formData.image && (
              <div className="relative h-40 w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2 border border-slate-200 dark:border-white/5 shadow-sm group">
                <img
                  src={formData.image}
                  alt="Prévia da capa"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Erro+na+Imagem'; }}
                />
                <div className="absolute inset-0 bg-black/10 dark:bg-black/20"></div>
              </div>
            )}
            <input
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              placeholder="Cole a URL da imagem aqui..."
              type="text"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Título da Meta</label>
            <input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              placeholder="Ex: Viagem"
              type="text"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Valor Alvo</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
              <input
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
                placeholder="0,00"
                type="number"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Já Guardado</label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
              <input
                value={formData.currentAmount}
                onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
                placeholder="0,00"
                type="number"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Prazo (Meses)</label>
            <input
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
              placeholder="Ex: 12"
              type="number"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Ícone</label>
            <select
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              className="form-select w-full appearance-none rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary h-12 px-4 transition-all shadow-sm dark:shadow-none"
            >
              <option className="bg-white dark:bg-card-dark" value="flight_takeoff">Viagem</option>
              <option className="bg-white dark:bg-card-dark" value="directions_car">Carro</option>
              <option className="bg-white dark:bg-card-dark" value="home">Casa</option>
              <option className="bg-white dark:bg-card-dark" value="emergency">Emergência</option>
              <option className="bg-white dark:bg-card-dark" value="savings">Cofrinho</option>
            </select>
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

export default AddGoal;
