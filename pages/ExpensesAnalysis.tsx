
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const ExpensesAnalysis: React.FC = () => {
  const navigate = useNavigate();
  
  // State for Date Selection
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(new Date().getFullYear());

  // Mock Data Generator based on month (to simulate changing data)
  const data = useMemo(() => {
    const monthFactor = selectedDate.getMonth() + 1;
    // Generate slightly different values based on the month to show interactivity
    return [
      { name: 'Moradia', value: 450 + (monthFactor * 10), color: '#F59E0B', icon: 'home' }, // Amber
      { name: 'Alimentação', value: 330 + (monthFactor * 20), color: '#10B981', icon: 'restaurant' }, // Emerald
      { name: 'Transporte', value: 150 + (monthFactor * 5), color: '#6366F1', icon: 'directions_car' }, // Indigo
      { name: 'Lazer', value: 100 + (monthFactor * 15), color: '#EC4899', icon: 'sports_esports' }, // Pink
      { name: 'Outros', value: 50 + (monthFactor * 2), color: '#3B82F6', icon: 'receipt_long' }, // Blue
    ];
  }, [selectedDate]);

  const totalSpent = data.reduce((acc, item) => acc + item.value, 0);
  const budget = 1500 + ((selectedDate.getMonth() + 1) * 50); // Dynamic budget simulation

  const handleMonthSelect = (monthIndex: number) => {
    const newDate = new Date(pickerYear, monthIndex, 1);
    setSelectedDate(newDate);
    setIsDatePickerOpen(false);
  };

  const handleYearChange = (increment: number) => {
    setPickerYear(prev => prev + increment);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white pb-24 transition-colors duration-300">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-background-light/80 dark:bg-background-dark/80 p-4 pb-2 backdrop-blur-md border-b border-slate-200 dark:border-white/5 transition-colors">
        <button onClick={() => navigate(-1)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full active:bg-slate-200 dark:active:bg-white/10 transition-colors">
          <span className="material-symbols-outlined text-slate-900 dark:text-white">arrow_back_ios_new</span>
        </button>
        <h1 className="flex-1 text-center text-lg font-bold leading-tight">
          Despesas de {monthNames[selectedDate.getMonth()]}
        </h1>
        <button 
          onClick={() => {
            setPickerYear(selectedDate.getFullYear());
            setIsDatePickerOpen(true);
          }} 
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-slate-900 dark:text-white active:bg-slate-200 dark:active:bg-white/10 transition-colors"
        >
          <span className="material-symbols-outlined fill">calendar_month</span>
        </button>
      </header>

      <main className="flex-1 px-4 animate-fade-in">
        {/* Budget Summary Card */}
        <section className="mt-4 rounded-xl bg-white dark:bg-card-dark p-4 border border-slate-100 dark:border-white/5 shadow-lg transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-base font-medium text-slate-900 dark:text-white">Resumo do Mês</p>
            <p className="text-sm font-normal text-slate-500 dark:text-text-secondary-dark">R$ {totalSpent.toLocaleString('pt-BR', {minimumFractionDigits: 2})} de R$ {budget.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
          </div>
          <div className="mt-3 h-2 rounded bg-slate-100 dark:bg-input-dark overflow-hidden">
            <div 
              className={`h-2 rounded transition-all duration-1000 ease-out ${totalSpent > budget ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-primary shadow-[0_0_10px_rgba(124,58,237,0.5)]'}`} 
              style={{ width: `${Math.min((totalSpent / budget) * 100, 100)}%` }}
            ></div>
          </div>
          <p className={`mt-2 text-sm font-medium ${totalSpent > budget ? 'text-red-500' : 'text-emerald-500 dark:text-emerald-400'}`}>
            {totalSpent > budget ? 'Acima do Orçamento' : 'Dentro do Orçamento'}
          </p>
        </section>

        {/* Chart Section */}
        <section className="mt-6">
          <h2 className="text-lg font-bold leading-tight mb-4 text-slate-900 dark:text-white">Distribuição de Gastos</h2>
          <div className="flex flex-col items-center justify-center rounded-xl bg-white dark:bg-card-dark p-6 border border-slate-100 dark:border-white/5 shadow-lg transition-colors">
            <div className="relative flex h-56 w-full items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    cornerRadius={8}
                    animationDuration={1000}
                    animationBegin={0}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <p className="text-sm font-medium text-slate-500 dark:text-text-secondary-dark">Total Gasto</p>
                <p className="text-xl font-bold leading-tight text-slate-900 dark:text-white">R$ {Math.floor(totalSpent)}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Expense Categories List */}
        <section className="mt-6 mb-8">
          <h2 className="text-lg font-bold leading-tight mb-4 text-slate-900 dark:text-white">Gastos por Categoria</h2>
          <div className="flex flex-col gap-3">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-4 rounded-xl bg-white dark:bg-card-dark p-4 border border-slate-100 dark:border-white/5 shadow-sm active:scale-[0.99] transition-all hover:bg-slate-50 dark:hover:bg-input-dark cursor-pointer">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{backgroundColor: `${item.color}25`}}>
                  <span className="material-symbols-outlined" style={{color: item.color}}>{item.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-slate-900 dark:text-white">{item.name}</p>
                    <p className="font-medium text-slate-900 dark:text-white">R$ {item.value.toFixed(2)}</p>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-input-dark overflow-hidden">
                    <div className="h-1.5 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(item.value / totalSpent) * 100}%`, backgroundColor: item.color }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      
      <div className="fixed bottom-6 right-6 z-20">
        <button onClick={() => navigate('/expenses/add')} className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-transform hover:bg-primary/90">
          <span className="material-symbols-outlined text-3xl">add</span>
        </button>
      </div>

      {/* Date Picker Modal */}
      {isDatePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-slide-up border border-white/10">
            <div className="p-4 bg-primary text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">Selecionar Período</h3>
              <button onClick={() => setIsDatePickerOpen(false)} className="opacity-80 hover:opacity-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-4">
              {/* Year Selector */}
              <div className="flex items-center justify-between mb-6 px-4">
                <button onClick={() => handleYearChange(-1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <span className="material-symbols-outlined text-xl">chevron_left</span>
                </button>
                <span className="text-xl font-bold text-slate-800 dark:text-white">{pickerYear}</span>
                <button onClick={() => handleYearChange(1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <span className="material-symbols-outlined text-xl">chevron_right</span>
                </button>
              </div>

              {/* Month Grid */}
              <div className="grid grid-cols-3 gap-3">
                {monthNames.map((month, index) => {
                  const isSelected = selectedDate.getMonth() === index && selectedDate.getFullYear() === pickerYear;
                  return (
                    <button
                      key={month}
                      onClick={() => handleMonthSelect(index)}
                      className={`
                        py-3 rounded-xl text-sm font-medium transition-all active:scale-95
                        ${isSelected 
                          ? 'bg-primary text-white shadow-lg shadow-primary/30' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}
                      `}
                    >
                      {month.substring(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesAnalysis;
