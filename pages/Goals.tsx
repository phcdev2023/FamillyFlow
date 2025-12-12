import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Goal } from '../types';
import { getGoals, updateGoal } from '../services/dataService';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

// Color Mapping
const colorMap: Record<string, { bg: string, text: string, bar: string, border: string }> = {
  blue: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-600 dark:text-blue-300', bar: 'bg-blue-500', border: 'border-blue-200 dark:border-blue-800' },
  green: { bg: 'bg-green-100 dark:bg-green-900/40', text: 'text-green-600 dark:text-green-300', bar: 'bg-green-500', border: 'border-green-200 dark:border-green-800' },
  emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-300', bar: 'bg-emerald-500', border: 'border-emerald-200 dark:border-emerald-800' },
  red: { bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-600 dark:text-red-300', bar: 'bg-red-500', border: 'border-red-200 dark:border-red-800' },
  orange: { bg: 'bg-orange-100 dark:bg-orange-900/40', text: 'text-orange-600 dark:text-orange-300', bar: 'bg-orange-500', border: 'border-orange-200 dark:border-orange-800' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-600 dark:text-purple-300', bar: 'bg-purple-500', border: 'border-purple-200 dark:border-purple-800' },
  pink: { bg: 'bg-pink-100 dark:bg-pink-900/40', text: 'text-pink-600 dark:text-pink-300', bar: 'bg-pink-500', border: 'border-pink-200 dark:border-pink-800' },
};

const Goals: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [status, setStatus] = useState('Em Andamento');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [tagInput, setTagInput] = useState('');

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

  const handleCardClick = (goal: Goal) => {
    setEditingGoal({ ...goal });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingGoal(null);
    setTagInput('');
  };

  const handleSave = async () => {
    if (editingGoal) {
      // Create derived classes based on color selection
      if (editingGoal.color && colorMap[editingGoal.color]) {
        const theme = colorMap[editingGoal.color];
        editingGoal.iconBgClass = theme.bg;
        editingGoal.iconColorClass = theme.text;
      }

      await updateGoal(editingGoal);
      const updatedGoals = goals.map(g => g.id === editingGoal.id ? editingGoal : g);
      setGoals(updatedGoals);
      handleCloseModal();
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && editingGoal) {
      const newTags = editingGoal.tags ? [...editingGoal.tags, tagInput.trim()] : [tagInput.trim()];
      setEditingGoal({ ...editingGoal, tags: newTags });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (editingGoal && editingGoal.tags) {
      const newTags = editingGoal.tags.filter(tag => tag !== tagToRemove);
      setEditingGoal({ ...editingGoal, tags: newTags });
    }
  };

  const filteredGoals = goals.filter(g => {
    const percentage = (g.currentAmount / g.targetAmount);
    if (status === 'Concluídas') return percentage >= 1;
    return percentage < 1;
  });

  return (
    <>
      <PageHeader
        title="Metas Financeiras"
        backPath="/dashboard"
      />

      <div className="sticky top-16 z-20 flex px-4 py-3 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-slate-200 dark:border-white/5 transition-colors">
        <div className="flex h-10 flex-1 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 p-1 transition-colors">
          <label onClick={() => setStatus('Em Andamento')} className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 text-sm font-medium transition-all active:scale-95 ${status === 'Em Andamento' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'}`}>
            <span className="truncate">Em Andamento</span>
          </label>
          <label onClick={() => setStatus('Concluídas')} className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 text-sm font-medium transition-all active:scale-95 ${status === 'Concluídas' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-50' : 'text-slate-500 dark:text-slate-400'}`}>
            <span className="truncate">Concluídas</span>
          </label>
        </div>
      </div>

      <main className="flex-1 px-4 pt-2 space-y-4">
        {filteredGoals.length === 0 && (
          <p className="text-center text-slate-500 dark:text-slate-400 mt-10">Nenhuma meta encontrada.</p>
        )}
        {filteredGoals.map((goal) => {
          const theme = goal.color && colorMap[goal.color] ? colorMap[goal.color] : { bg: goal.iconBgClass, text: goal.iconColorClass, bar: 'bg-primary', border: 'border-slate-100 dark:border-white/5' };

          return (
            <div
              key={goal.id}
              onClick={() => handleCardClick(goal)}
              className={`flex flex-col items-stretch justify-start rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-lg active:scale-[0.99] transition-all border cursor-pointer ${theme.border}`}
            >
              <div
                className="relative w-full h-32 bg-center bg-no-repeat bg-cover group"
                style={{ backgroundImage: `url("${goal.image || 'https://via.placeholder.com/400x200'}")` }}
              >
                <div className="absolute inset-0 bg-black/20 dark:bg-black/40 transition-colors group-hover:bg-black/30"></div>
                {/* Visual feedback for tags on card cover */}
                <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap">
                  {goal.tags?.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-[10px] text-white font-medium border border-white/20">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Edit Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardClick(goal);
                  }}
                  className="absolute top-2 right-2 p-2 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white transition-all shadow-sm z-10 active:scale-90"
                  aria-label="Editar meta"
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
              </div>
              <div className="flex w-full grow flex-col items-stretch justify-center gap-3 p-4">
                <div className="flex items-start justify-between">
                  <p className="text-slate-900 dark:text-slate-50 text-lg font-bold">{goal.title}</p>
                  <div className={`flex items-center justify-center size-10 rounded-full ${theme.bg}`}>
                    <span className={`material-symbols-outlined ${theme.text}`}>{goal.icon}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-normal">R$ {goal.currentAmount.toLocaleString()} / R$ {goal.targetAmount.toLocaleString()}</p>
                    <p className="text-slate-800 dark:text-slate-200 text-sm font-semibold">{Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))}%</p>
                  </div>
                  <div className="w-full rounded-full bg-slate-200 dark:bg-slate-700 h-2">
                    <div
                      className={`h-2 rounded-full ${theme.bar}`}
                      style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-start pt-1">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-normal">{goal.deadline}</p>
                    {goal.notes && <span className="material-symbols-outlined text-slate-400 text-sm" title="Tem observações">description</span>}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </main>

      <div className="fixed bottom-28 right-6 z-20">
        <button onClick={() => navigate('/goals/add')} className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform duration-200 ease-in-out hover:scale-105 active:scale-95">
          <span className="material-symbols-outlined text-3xl">add</span>
        </button>
      </div>

      {/* Edit Goal Modal */}
      {isModalOpen && editingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col animate-slide-up">

            {/* Modal Header */}
            <div className="sticky top-0 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-sm p-4 border-b border-slate-100 dark:border-white/10 flex justify-between items-center z-10">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Editar Meta</h3>
              <button onClick={handleCloseModal} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-6">

              {/* Cover Image Editor */}
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase">Imagem de Capa (URL)</label>
                <div className="relative h-32 w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2 border border-slate-200 dark:border-white/5">
                  <img
                    src={editingGoal.image || 'https://via.placeholder.com/400x200'}
                    alt="Capa"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Sem+Imagem'; }}
                  />
                </div>
                <input
                  type="text"
                  value={editingGoal.image || ''}
                  onChange={(e) => setEditingGoal({ ...editingGoal, image: e.target.value })}
                  placeholder="Cole a URL da imagem aqui..."
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-slate-900 dark:text-white px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Title & Deadline */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase">Título da Meta</label>
                  <input
                    type="text"
                    value={editingGoal.title}
                    onChange={(e) => setEditingGoal({ ...editingGoal, title: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-slate-900 dark:text-white px-4 py-3 focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase">Prazo</label>
                  <input
                    type="text"
                    value={editingGoal.deadline}
                    onChange={(e) => setEditingGoal({ ...editingGoal, deadline: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-slate-900 dark:text-white px-4 py-3 focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Amounts */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-white/5">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Atual (R$)</label>
                  <input
                    type="number"
                    value={editingGoal.currentAmount}
                    onChange={(e) => setEditingGoal({ ...editingGoal, currentAmount: Number(e.target.value) })}
                    className="w-full rounded-lg bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Alvo (R$)</label>
                  <input
                    type="number"
                    value={editingGoal.targetAmount}
                    onChange={(e) => setEditingGoal({ ...editingGoal, targetAmount: Number(e.target.value) })}
                    className="w-full rounded-lg bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="col-span-2">
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-full mt-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${editingGoal.color ? colorMap[editingGoal.color]?.bar : 'bg-primary'}`}
                      style={{ width: `${Math.min(100, (editingGoal.currentAmount / editingGoal.targetAmount) * 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-right mt-1 text-slate-500 dark:text-slate-400">{Math.round((editingGoal.currentAmount / editingGoal.targetAmount) * 100)}% concluído</p>
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-3 uppercase">Cor do Card</label>
                <div className="flex gap-3 flex-wrap">
                  {Object.keys(colorMap).map((colorKey) => (
                    <button
                      key={colorKey}
                      onClick={() => setEditingGoal({ ...editingGoal, color: colorKey })}
                      className={`w-10 h-10 rounded-full ${colorMap[colorKey].bar} transition-all transform hover:scale-110 ${editingGoal.color === colorKey ? 'ring-4 ring-offset-2 ring-slate-400 dark:ring-slate-500 ring-offset-white dark:ring-offset-slate-900 scale-110' : 'opacity-70 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 uppercase">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editingGoal.tags?.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-500">
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    placeholder="Adicionar tag..."
                    className="flex-1 rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-slate-900 dark:text-white px-4 py-2 text-sm focus:ring-1 focus:ring-primary"
                  />
                  <button onClick={handleAddTag} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-white px-4 rounded-xl text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                    Adicionar
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase">Observações</label>
                <textarea
                  value={editingGoal.notes || ''}
                  onChange={(e) => setEditingGoal({ ...editingGoal, notes: e.target.value })}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-slate-900 dark:text-white px-4 py-3 focus:ring-2 focus:ring-primary min-h-[100px]"
                  placeholder="Detalhes sobre a meta..."
                />
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-white/10 flex gap-3 bg-white dark:bg-[#1e293b] rounded-b-2xl sticky bottom-0">
              <button onClick={handleCloseModal} className="flex-1 py-3 rounded-xl text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all transform active:scale-95">
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Goals;
