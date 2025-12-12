
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';
import { auth } from '../services/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { exportUserData, getUserPreferences, saveUserPreferences } from '../services/dataService';

interface SettingsItem {
  id: string;
  icon: string;
  label: string;
  type: 'link' | 'toggle' | 'value';
  subtitle?: string;
  value?: string;
}

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');

  // States for Toggles with Persistence
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    biometrics: true,
    notifications: true,
    emailDigest: false,
    dataSaver: false,
    autoSync: true,
  });

  // Load preferences from Cloud on mount
  React.useEffect(() => {
    const loadPreferences = async () => {
      if (currentUser?.uid) {
        const { data } = await getUserPreferences(currentUser.uid);
        if (data) {
          setToggles(prev => ({ ...prev, ...data }));
        }
      }
    };
    loadPreferences();
  }, [currentUser]);

  const handleToggle = async (key: string) => {
    if (key === 'darkMode') {
      toggleTheme();
    } else {
      const newState = { ...toggles, [key]: !toggles[key] };
      setToggles(newState); // Optimistic update

      // Save to Cloud
      if (currentUser?.uid) {
        saveUserPreferences(currentUser.uid, newState);
      }

      // Show feedback
      const stateName = newState[key] ? 'ativado' : 'desativado';
      const label = sections.flatMap(s => s.items).find(i => i.id === key)?.label || 'Recurso';
      showNotification(`${label} ${stateName}`, 'info');
    }
  };

  const handleExportData = async () => {
    showNotification("Gerando arquivo de exportação...", "info");
    const { data, error } = await exportUserData();

    if (error) {
      showNotification(error, 'error');
      return;
    }

    if (data) {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financeflow-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showNotification("Download iniciado!", 'success');
    }
  };

  const handlePasswordReset = async () => {
    if (!currentUser?.email) return;
    try {
      await sendPasswordResetEmail(auth, currentUser.email);
      showNotification(`E-mail de redefinição enviado para ${currentUser.email}`, 'success');
    } catch (error) {
      console.error(error);
      showNotification("Erro ao enviar e-mail. Tente novamente.", 'error');
    }
  };

  const handleItemClick = (item: SettingsItem) => {
    if (item.type === 'toggle') {
      handleToggle(item.id);
    } else if (item.id === 'export') {
      handleExportData();
    } else if (item.id === 'changePass') {
      handlePasswordReset();
    } else if (item.id === 'profile') {
      navigate('/profile');
    }
    // Add other links here if needed
  };

  const sections: { title: string; items: SettingsItem[] }[] = [
    {
      title: 'Geral',
      items: [
        { id: 'profile', icon: 'person', label: 'Editar Perfil', type: 'link', subtitle: 'Nome, foto e e-mail' },
        { id: 'currency', icon: 'attach_money', label: 'Moeda Principal', type: 'value', value: 'BRL (R$)' },
        { id: 'language', icon: 'language', label: 'Idioma', type: 'value', value: 'Português (BR)' },
      ]
    },
    {
      title: 'Aparência e Preferências',
      items: [
        { id: 'darkMode', icon: 'dark_mode', label: 'Modo Escuro', type: 'toggle', subtitle: 'Economiza bateria e relaxa a visão' },
        { id: 'dataSaver', icon: 'data_saver_on', label: 'Economia de Dados', type: 'toggle', subtitle: 'Reduz o uso de dados móveis' },
      ]
    },
    {
      title: 'Notificações',
      items: [
        { id: 'notifications', icon: 'notifications', label: 'Notificações Push', type: 'toggle', subtitle: 'Contas a pagar e alertas de metas' },
        { id: 'emailDigest', icon: 'mail', label: 'Resumo Semanal', type: 'toggle', subtitle: 'Receba relatórios por e-mail' },
      ]
    },
    {
      title: 'Segurança',
      items: [
        { id: 'biometrics', icon: 'fingerprint', label: 'Biometria / FaceID', type: 'toggle', subtitle: 'Exigir para abrir o app' },
        { id: 'changePass', icon: 'lock', label: 'Alterar Senha', type: 'link' },
        { id: 'devices', icon: 'devices', label: 'Dispositivos Conectados', type: 'link' },
      ]
    },
    {
      title: 'Dados e Privacidade',
      items: [
        { id: 'autoSync', icon: 'cloud_sync', label: 'Sincronização Automática', type: 'toggle' },
        { id: 'export', icon: 'download', label: 'Exportar Dados', type: 'link', subtitle: 'CSV ou PDF' },
        { id: 'privacy', icon: 'security', label: 'Política de Privacidade', type: 'link' },
      ]
    }
  ];

  const filteredSections = sections.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  })).filter(section => section.items.length > 0);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display pb-10 transition-colors duration-300">
      {/* Header */}
      <PageHeader
        title="Configurações"
        backPath="/dashboard"
      />

      {/* Search Bar */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-text-secondary-dark">
            <span className="material-symbols-outlined text-xl">search</span>
          </span>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl bg-white dark:bg-card-dark border border-slate-200 dark:border-none py-3 pl-10 pr-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-text-secondary-dark focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm"
            placeholder="Buscar configurações..."
            type="text"
          />
        </div>
      </div>

      <main className="flex-1 px-4 space-y-6 pt-4">
        {filteredSections.map((section, idx) => (
          <section key={idx} className="space-y-3">
            <h3 className="text-sm font-bold text-primary uppercase tracking-wider ml-1">{section.title}</h3>
            <div className="bg-white dark:bg-card-dark rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-white/5 transition-colors duration-300">
              {section.items.map((item, itemIdx) => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`
                    flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors
                    ${itemIdx !== section.items.length - 1 ? 'border-b border-slate-100 dark:border-white/5' : ''}
                  `}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center size-10 rounded-full bg-slate-100 dark:bg-background-dark text-slate-600 dark:text-text-secondary-dark transition-colors duration-300">
                      <span className="material-symbols-outlined">{item.icon}</span>
                    </div>
                    <div>
                      <p className="text-base font-medium text-slate-900 dark:text-white">{item.label}</p>
                      {item.subtitle && <p className="text-xs text-slate-500 dark:text-text-secondary-dark mt-0.5">{item.subtitle}</p>}
                    </div>
                  </div>

                  {item.type === 'toggle' && (
                    <div className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${item.id === 'darkMode' ? (theme === 'dark' ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700') : (toggles[item.id] ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700')}`}>
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${item.id === 'darkMode' ? (theme === 'dark' ? 'translate-x-5' : 'translate-x-0') : (toggles[item.id] ? 'translate-x-5' : 'translate-x-0')}`} />
                    </div>
                  )}

                  {item.type === 'link' && (
                    <span className="material-symbols-outlined text-slate-400 dark:text-text-secondary-dark text-xl">chevron_right</span>
                  )}

                  {item.type === 'value' && (
                    <div className="flex items-center gap-1 text-slate-500 dark:text-text-secondary-dark">
                      <span className="text-sm font-medium">{item.value}</span>
                      <span className="material-symbols-outlined text-xl">chevron_right</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {filteredSections.length === 0 && (
          <div className="text-center py-10">
            <span className="material-symbols-outlined text-4xl text-slate-400 dark:text-slate-600 mb-2">search_off</span>
            <p className="text-slate-500 dark:text-text-secondary-dark">Nenhuma configuração encontrada para "{searchTerm}"</p>
          </div>
        )}

        <div className="pt-4 pb-8">
          <button
            onClick={() => {
              auth.signOut();
              navigate('/');
              showNotification('Você saiu do aplicativo.', 'info');
            }}
            className="w-full rounded-xl bg-red-50 dark:bg-red-500/10 py-3.5 text-base font-semibold text-red-600 dark:text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">logout</span>
            Sair do Aplicativo
          </button>
          <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-4">FinanceFlow v2.4.1 (Build 303)</p>
        </div>
      </main>
    </div>
  );
};

export default Settings;
