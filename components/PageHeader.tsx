import React from 'react';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
    title: string;
    showBack?: boolean;
    backPath?: string;
    rightAction?: React.ReactNode;
    className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    showBack = true,
    backPath,
    rightAction,
    className = ''
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (backPath) {
            navigate(backPath);
        } else {
            navigate(-1);
        }
    };

    return (
        <header className={`sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/5 transition-colors ${className}`}>
            <div className="flex size-12 shrink-0 items-center justify-start">
                {showBack && (
                    <button
                        onClick={handleBack}
                        className="flex items-center justify-center cursor-pointer active:scale-90 transition-transform text-slate-900 dark:text-white"
                    >
                        <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
                    </button>
                )}
            </div>

            <h1 className="text-lg font-bold leading-tight flex-1 text-center text-slate-900 dark:text-white truncate px-2">
                {title}
            </h1>

            <div className="flex size-12 shrink-0 items-center justify-end">
                {rightAction}
            </div>
        </header>
    );
};

export default PageHeader;
