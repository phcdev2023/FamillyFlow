
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle } from '../types';
import { getVehicles } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';

const Vehicles: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [view, setView] = useState<'Meus Veículos' | 'Próximas Manutenções'>('Meus Veículos');

  useEffect(() => {
    const fetchVehicles = async () => {
      const { data, error } = await getVehicles();
      if (error) {
        showNotification(error, 'error');
      } else {
        setVehicles(data || []);
      }
    };
    fetchVehicles();
  }, []);

  const displayedVehicles = view === 'Meus Veículos'
    ? vehicles
    : vehicles.filter(v => v.nextMaintenance);

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <div className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/5 transition-colors">
        <div onClick={() => navigate('/dashboard')} className="flex size-12 shrink-0 items-center justify-start cursor-pointer active:scale-90 transition-transform">
          <span className="material-symbols-outlined text-slate-900 dark:text-white text-2xl">arrow_back_ios_new</span>
        </div>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Manutenção de Veículos</h2>
        <div className="text-slate-900 dark:text-white flex size-12 shrink-0 items-center justify-end">
          <span className="material-symbols-outlined text-2xl">settings</span>
        </div>
      </div>

      <div className="sticky top-16 z-20 flex px-4 py-3 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-slate-200 dark:border-white/5 transition-colors">
        <div className="flex h-10 flex-1 items-center justify-center rounded-lg bg-slate-200 dark:bg-card-dark p-1 transition-colors">
          <label onClick={() => setView('Meus Veículos')} className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium transition-all active:scale-95 ${view === 'Meus Veículos' ? 'bg-white dark:bg-background-dark shadow-sm text-slate-900 dark:text-white border border-slate-100 dark:border-white/5' : 'text-slate-500 dark:text-text-secondary-dark'}`}>
            <span className="truncate">Meus Veículos</span>
          </label>
          <label onClick={() => setView('Próximas Manutenções')} className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium transition-all active:scale-95 ${view === 'Próximas Manutenções' ? 'bg-white dark:bg-background-dark shadow-sm text-slate-900 dark:text-white border border-slate-100 dark:border-white/5' : 'text-slate-500 dark:text-text-secondary-dark'}`}>
            <span className="truncate">Próximas Manutenções</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col flex-1 px-4 pb-24 space-y-4 pt-2">
        {displayedVehicles.length === 0 && (
          <p className="text-center text-slate-500 dark:text-text-secondary-dark mt-10">Nenhum item encontrado.</p>
        )}
        {displayedVehicles.map((car) => (
          <div key={car.id} className="flex items-stretch justify-between gap-4 rounded-xl bg-white dark:bg-card-dark p-4 shadow-lg active:scale-[0.99] transition-transform border border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-input-dark group">
            <div className="flex flex-[2_2_0px] flex-col justify-between">
              <div className="flex flex-col gap-1">
                {car.nextMaintenance && <p className="text-emerald-500 dark:text-emerald-400 text-sm font-medium">{car.nextMaintenance}</p>}
                <p className="text-slate-900 dark:text-white text-base font-bold leading-tight group-hover:text-primary transition-colors">{car.name}</p>
                <p className="text-slate-500 dark:text-text-secondary-dark text-sm font-normal">{car.details}</p>
              </div>
              <button onClick={() => setSelectedVehicle(car)} className="flex items-center justify-center rounded-lg h-8 px-4 bg-slate-100 dark:bg-input-dark text-slate-700 dark:text-white gap-1 text-sm font-medium w-fit mt-2 active:bg-slate-200 dark:active:bg-background-dark transition-colors border border-slate-200 dark:border-white/5">
                <span>Ver Detalhes</span>
                <span className="material-symbols-outlined text-base">arrow_forward_ios</span>
              </button>
            </div>
            <div
              className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-lg flex-1 shadow-md border border-slate-100 dark:border-white/5"
              style={{ backgroundImage: `url("${car.image || 'https://via.placeholder.com/150'}")` }}
            ></div>
          </div>
        ))}
      </div>

      {/* Details Modal */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-white/10">
            <div className="h-48 w-full bg-cover bg-center" style={{ backgroundImage: `url("${selectedVehicle.image || 'https://via.placeholder.com/150'}")` }}>
              <div className="h-full w-full bg-gradient-to-t from-black/80 to-transparent flex items-start justify-end p-4">
                <button onClick={() => setSelectedVehicle(null)} className="rounded-full bg-white/20 p-1 text-white backdrop-blur-md hover:bg-white/30 transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedVehicle.name}</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{selectedVehicle.details}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="material-symbols-outlined text-slate-400">calendar_month</span>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Próxima Manutenção</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{selectedVehicle.nextMaintenance || 'Não agendada'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className="material-symbols-outlined text-slate-400">sticky_note_2</span>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Observações</p>
                    <p className="font-medium text-slate-900 dark:text-white text-sm">Sem observações.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-40">
        <button onClick={() => navigate('/vehicles/add')} className="flex items-center justify-center overflow-hidden rounded-full h-14 w-14 bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-transform hover:bg-blue-500">
          <span className="material-symbols-outlined text-3xl">add</span>
        </button>
      </div>
    </div>
  );
};

export default Vehicles;
