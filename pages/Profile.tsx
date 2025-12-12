import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/firebase';
import { getFamilyMembers, addFamilyMember, deleteFamilyMember, getUserPreferences, saveUserPreferences } from '../services/dataService';
import { FamilyMember } from '../types';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [loading, setLoading] = useState(false);

  // New State
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [income, setIncome] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Membro');

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setPhotoURL(currentUser.photoURL || '');
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch Family
      const { data: familyData } = await getFamilyMembers();
      if (familyData) setFamilyMembers(familyData);

      // Fetch Income (User Preferences)
      if (currentUser) {
        const { data: prefData } = await getUserPreferences(currentUser.uid);
        if (prefData && prefData.monthlyIncome) {
          setIncome(prefData.monthlyIncome.toString());
        }
      }
    };
    fetchData();
  }, [currentUser]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0] && currentUser) {
      const file = event.target.files[0];
      setLoading(true);
      showNotification('Enviando imagem...', 'info');

      try {
        const storageRef = ref(storage, `profile_photos/${currentUser.uid}`);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        setPhotoURL(downloadURL);
        showNotification('Imagem carregada! Não esqueça de salvar.', 'success');
      } catch (error) {
        console.error("Error uploading image:", error);
        showNotification('Erro ao enviar imagem.', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddMember = async () => {
    if (!newMemberName) return;
    setLoading(true);
    const newMember = {
      name: newMemberName,
      role: newMemberRole,
      img: 'https://ui-avatars.com/api/?name=' + newMemberName.replace(' ', '+') + '&background=random'
    };
    const { data, error } = await addFamilyMember(newMember);
    if (data) {
      setFamilyMembers([...familyMembers, data]);
      setShowAddMember(false);
      setNewMemberName('');
      showNotification('Membro adicionado!', 'success');
    } else {
      showNotification('Erro ao adicionar membro.', 'error');
    }
    setLoading(false);
  };

  const handleDeleteMember = async (id: string) => {
    if (confirm('Remover este membro?')) {
      setLoading(true);
      const { error } = await deleteFamilyMember(id);
      if (!error) {
        setFamilyMembers(familyMembers.filter(m => m.id !== id));
        showNotification('Membro removido.', 'success');
      } else {
        showNotification('Erro ao remover.', 'error');
      }
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      await updateProfile(currentUser, {
        displayName: displayName,
        photoURL: photoURL
      });

      // Save Income
      await saveUserPreferences(currentUser.uid, {
        monthlyIncome: parseFloat(income.replace(/\./g, '').replace(',', '.')) || 0
      });

      showNotification('Perfil atualizado com sucesso!', 'success');
    } catch (error) {
      console.error("Error updating profile:", error);
      showNotification('Erro ao atualizar perfil.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Perfil"
        backPath="/dashboard"
        rightAction={
          <button onClick={() => navigate('/settings')} className="flex size-10 items-center justify-center text-slate-900 dark:text-slate-200 cursor-pointer active:scale-90 transition-transform">
            <span className="material-symbols-outlined">settings</span>
          </button>
        }
      />

      <div className="px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="h-20 w-20 flex-shrink-0 rounded-full bg-cover bg-center bg-no-repeat border-2 border-white/50 dark:border-white/10 shadow-lg" style={{ backgroundImage: `url("${photoURL || 'https://via.placeholder.com/150'}")` }}></div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-primary text-white p-1 rounded-full shadow-sm hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-sm">edit</span>
            </button>
          </div>
          <div className="flex flex-col justify-center gap-2 flex-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nome de Exibição</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-white dark:bg-card-dark border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none font-bold text-lg"
              placeholder="Seu Nome"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-4 py-4">
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-slate-600 dark:text-slate-300">Membros da Família</h2>
          <div className="flex flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-white/5 transition-colors">
            {familyMembers.length === 0 && <div className="p-4 text-center text-slate-500 text-sm">Nenhum membro adicionado.</div>}

            {familyMembers.map((member) => (
              <div key={member.id} className="flex min-h-[72px] items-center gap-4 px-4 py-2 justify-between border-b border-slate-100 dark:border-slate-700/50 last:border-none">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 flex-shrink-0 rounded-full bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url("${member.img}")` }}></div>
                  <div className="flex flex-col justify-center">
                    <p className="text-base font-medium text-slate-900 dark:text-slate-50">{member.name}</p>
                    <p className="text-sm font-normal text-slate-500 dark:text-slate-400">{member.role}</p>
                  </div>
                </div>
                <button onClick={() => handleDeleteMember(member.id)} className="flex items-center justify-center text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 active:scale-90 transition-all">
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            ))}

            {showAddMember && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 flex flex-col gap-3 border-t border-slate-100 dark:border-slate-700">
                <input
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Nome do Membro"
                  className="form-input w-full rounded-lg" // Global CSS should handle this, simplified class
                />
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value)}
                  className="form-select w-full rounded-lg"
                >
                  <option>Membro</option>
                  <option>Criança</option>
                  <option>Pai/Mãe</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={handleAddMember} className="flex-1 bg-primary text-white rounded-lg py-2 font-bold text-sm">Salvar</button>
                  <button onClick={() => setShowAddMember(false)} className="flex-1 bg-slate-200 text-slate-700 rounded-lg py-2 font-bold text-sm">Cancelar</button>
                </div>
              </div>
            )}
          </div>

          {!showAddMember && (
            <button onClick={() => setShowAddMember(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary/10 dark:bg-primary/20 p-3 text-base font-medium text-primary dark:text-sky-300 hover:bg-primary/20 dark:hover:bg-primary/30 active:scale-[0.99] transition-all">
              <span className="material-symbols-outlined text-xl">add</span>
              <span>Adicionar Membro</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-slate-600 dark:text-slate-300">Renda Familiar</h2>
          <div className="flex flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-white/5 transition-colors">
            <div className="flex min-h-[64px] items-center justify-between gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
              <label className="text-base text-slate-700 dark:text-slate-200" htmlFor="monthly-income">Renda Fixa Mensal</label>
              <div className="flex items-center">
                <span className="text-base text-slate-500 dark:text-slate-400 mr-1">R$</span>
                <input
                  className="w-28 border-0 bg-transparent p-0 text-right text-base font-medium text-slate-900 dark:text-slate-50 focus:ring-0"
                  id="monthly-income"
                  type="number"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Atalho para configurações completas */}
            <div onClick={() => navigate('/settings')} className="flex min-h-[64px] items-center justify-between gap-4 px-4 py-3 cursor-pointer active:bg-slate-50 dark:active:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-slate-400">tune</span>
                <span className="text-base text-slate-700 dark:text-slate-200">Configurações Avançadas</span>
              </div>
              <span className="material-symbols-outlined text-slate-400 dark:text-slate-500">chevron_right</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-background-light dark:bg-background-dark pb-32 transition-colors">
        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full rounded-xl bg-primary py-3.5 text-base font-semibold text-white shadow-md hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? <span className="material-symbols-outlined animate-spin">refresh</span> : 'Salvar Alterações'}
        </button>
      </div>

    </>
  );
};

export default Profile;
