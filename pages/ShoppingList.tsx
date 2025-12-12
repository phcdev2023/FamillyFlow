
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingItem } from '../types';
import { getShoppingList, addShoppingItem, updateShoppingItem } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';

const ShoppingList: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [filter, setFilter] = useState('Todos');

  useEffect(() => {
    const fetchItems = async () => {
      const { data, error } = await getShoppingList();
      if (error) {
        showNotification(error, 'error');
      } else {
        setItems(data || []);
      }
    };
    fetchItems();
  }, []);

  const toggleCheck = async (id: string, currentChecked: boolean) => {
    // Optimistic update
    setItems(items.map(i => i.id === id ? { ...i, checked: !currentChecked } : i));

    // Find the item
    const item = items.find(i => i.id === id);
    if (item) {
      try {
        await updateShoppingItem({ ...item, checked: !currentChecked });
      } catch (error) {
        console.error("Failed to update item", error);
        showNotification("Erro ao atualizar item", "error");
        // Revert on error
        setItems(items.map(i => i.id === id ? { ...i, checked: currentChecked } : i));
      }
    }
  };

  const handleAddItem = async () => {
    if (!newItemName.trim()) return;
    const { data, error } = await addShoppingItem({
      name: newItemName,
      details: '1 unidade',
      checked: false,
      category: filter === 'Todos' ? 'Geral' : filter
    });

    if (error) {
      showNotification(error, 'error');
      return;
    }

    if (data) setItems([...items, data]);
    setNewItemName('');
  };

  const filteredItems = items.filter(i => filter === 'Todos' ? true : i.category === filter);
  const completedCount = filteredItems.filter(i => i.checked).length;
  const progress = filteredItems.length > 0 ? (completedCount / filteredItems.length) * 100 : 0;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display overflow-x-hidden transition-colors duration-300">
      <div className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="flex w-12 items-center justify-start">
          <button onClick={() => navigate('/dashboard')} className="flex size-10 items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-white/10 active:scale-90 transition-all">
            <span className="material-symbols-outlined text-2xl text-slate-900 dark:text-white">arrow_back_ios_new</span>
          </button>
        </div>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Lista de Compras</h1>
        <div className="flex w-12 items-center justify-end">
          <button onClick={() => showNotification("Funcionalidade de compartilhar em breve!", "info")} className="flex size-10 items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-white/10 active:scale-90 transition-all">
            <span className="material-symbols-outlined text-2xl text-slate-900 dark:text-white">person_add</span>
          </button>
        </div>
      </div>

      <div className="p-4 pb-24">
        <div className="flex max-w-[480px] flex-wrap items-end gap-4 sticky top-16 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm -mx-4 px-4 py-2 border-b border-slate-200 dark:border-white/5 pb-4 transition-colors">
          <label className="flex flex-col min-w-40 flex-1">
            <div className="flex w-full flex-1 items-stretch rounded-lg shadow-sm">
              <input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border border-slate-200 dark:border-none bg-white dark:bg-card-dark h-14 placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark p-4 text-base transition-all focus:bg-slate-50 dark:focus:bg-input-dark"
                placeholder="O que você precisa comprar?"
              />
            </div>
          </label>
          <button onClick={handleAddItem} className="flex items-center justify-center rounded-lg h-14 w-14 bg-primary text-white hover:bg-blue-500 active:scale-95 transition-all shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-2xl">add</span>
          </button>
        </div>

        <div className="flex gap-3 py-4 overflow-x-auto no-scrollbar">
          {['Todos', 'Supermercado', 'Farmácia', 'Casa'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg pl-4 pr-4 transition-all active:scale-95 border ${filter === cat ? 'bg-primary shadow-lg shadow-primary/20 border-transparent text-white' : 'bg-white dark:bg-card-dark border-slate-200 dark:border-white/5 text-slate-600 dark:text-white hover:bg-slate-50 dark:hover:bg-input-dark'}`}
            >
              <p className="text-sm font-medium">{cat}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-2 pb-4">
          <div className="flex gap-6 justify-between"><p className="text-slate-900 dark:text-white text-base font-medium">Progresso</p></div>
          <div className="rounded-full bg-slate-200 dark:bg-input-dark overflow-hidden h-2"><div className="h-2 rounded-full bg-emerald-500 transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${progress}%` }}></div></div>
          <p className="text-slate-500 dark:text-text-secondary-dark text-sm font-normal text-right">{completedCount}/{filteredItems.length} itens comprados</p>
        </div>

        <div className="flex flex-col gap-2">
          {filteredItems.length === 0 && (
            <p className="text-center text-slate-500 dark:text-text-secondary-dark mt-4">Nenhum item nesta lista.</p>
          )}
          {filteredItems.map((item) => (
            <label key={item.id} className={`flex items-start gap-x-4 p-4 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-input-dark active:scale-[0.99] transition-all border border-slate-200 dark:border-white/5 ${item.checked ? 'bg-slate-100 dark:bg-background-dark opacity-75' : 'bg-white dark:bg-card-dark'}`}>
              <input
                checked={item.checked}
                onChange={() => toggleCheck(item.id, item.checked)}
                className="mt-1 h-6 w-6 shrink-0 rounded border-slate-300 dark:border-input-dark border-2 bg-transparent text-primary focus:ring-0 focus:ring-offset-0 focus:border-slate-400 dark:focus:border-input-dark focus:outline-none transition-all cursor-pointer"
                type="checkbox"
              />
              <div className="flex-1">
                <p className={`text-base font-medium transition-all ${item.checked ? 'line-through text-slate-400 dark:text-text-secondary-dark' : 'text-slate-900 dark:text-white'}`}>{item.name}</p>
                <p className={`text-sm text-slate-500 dark:text-text-secondary-dark transition-all ${item.checked ? 'line-through opacity-60' : ''}`}>{item.details}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShoppingList;
