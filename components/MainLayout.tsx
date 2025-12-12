import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

const MainLayout: React.FC = () => {
    return (
        <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-gray-100 transition-colors duration-300">
            <div className="flex-1 pb-28">
                <Outlet />
            </div>
            <BottomNav />
        </div>
    );
};

export default MainLayout;
