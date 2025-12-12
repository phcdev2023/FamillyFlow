
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { 
      path: '/dashboard', 
      icon: 'dashboard', 
      label: 'Início', 
      activeClass: 'text-blue-600 dark:text-blue-400 bg-blue-100/50 dark:bg-blue-500/20',
    },
    { 
      path: '/expenses', 
      icon: 'receipt_long', 
      label: 'Despesas', 
      activeClass: 'text-rose-600 dark:text-rose-400 bg-rose-100/50 dark:bg-rose-500/20',
    },
    { 
      path: '/goals', 
      icon: 'flag', 
      label: 'Metas', 
      activeClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-500/20',
    },
    { 
      path: '/profile', 
      icon: 'person', 
      label: 'Perfil', 
      activeClass: 'text-violet-600 dark:text-violet-400 bg-violet-100/50 dark:bg-violet-500/20',
    }
  ];

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <nav className="pointer-events-auto mx-4 w-full max-w-md bg-white/90 dark:bg-[#1e293b]/90 backdrop-blur-xl rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-white/20 dark:border-white/10 ring-1 ring-black/5 dark:ring-white/5 p-1.5">
        <ul className="flex justify-between items-center relative">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <li key={item.path} className="flex-1">
                <NavLink 
                  to={item.path} 
                  className={`
                    group flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-all duration-300 ease-out
                    active:scale-95 touch-manipulation min-h-[64px]
                  `}
                >
                  <div className={`
                    relative flex items-center justify-center w-12 h-8 rounded-full transition-all duration-300
                    ${isActive ? item.activeClass : 'bg-transparent text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}
                  `}>
                    <span className={`
                      material-symbols-outlined text-[24px] transition-all duration-300
                      ${isActive ? 'fill' : ''}
                    `}>
                      {item.icon}
                    </span>
                  </div>
                  
                  <span className={`
                    text-[10px] font-medium tracking-wide transition-all duration-300
                    ${isActive 
                      ? 'text-slate-800 dark:text-white translate-y-0 opacity-100' 
                      : 'text-slate-400 dark:text-slate-500 translate-y-1 opacity-70 group-hover:opacity-100'}
                  `}>
                    {item.label}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default BottomNav;
