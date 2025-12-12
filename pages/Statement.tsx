import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTransactions, getBills, getInvestments } from '../services/dataService';
import { Transaction, Bill, Investment } from '../types';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

interface StatementItem {
    id: string;
    type: 'income' | 'expense' | 'bill' | 'investment';
    title: string;
    amount: number;
    date: Date;
    icon: string;
    formattedDate: string;
    moneyColor: string;
    iconBg: string;
    iconColor: string;
    userName?: string;
    userColor?: string;
}

const Statement: React.FC = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [items, setItems] = useState<StatementItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [transRes, billsRes, investRes] = await Promise.all([
                    getTransactions(),
                    getBills(),
                    getInvestments()
                ]);

                if (transRes.error) showNotification(transRes.error, 'error');
                if (billsRes.error) showNotification(billsRes.error, 'error');
                if (investRes.error) showNotification(investRes.error, 'error');

                const transactions = transRes.data || [];
                const bills = billsRes.data || [];
                const investments = investRes.data || [];

                const combined: StatementItem[] = [];

                // Process Transactions
                transactions.forEach((t: Transaction) => {
                    combined.push({
                        id: t.id,
                        type: t.type,
                        title: t.title,
                        amount: t.amount,
                        date: new Date(t.date),
                        icon: t.icon,
                        formattedDate: new Date(t.date).toLocaleDateString('pt-BR'),
                        moneyColor: t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                        iconBg: t.type === 'income' ? 'bg-green-100 dark:bg-green-500/20' : 'bg-red-100 dark:bg-red-500/20',
                        iconColor: t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                        userName: t.userName || t.subtitle || 'Eu',
                        userColor: t.userColor || 'bg-slate-100 text-slate-600'
                    });
                });

                // Process Paid Bills
                bills.filter((b: Bill) => b.status === 'Pago').forEach((b: Bill) => {
                    combined.push({
                        id: b.id,
                        type: 'bill',
                        title: b.name,
                        amount: b.amount,
                        date: new Date(),
                        icon: 'receipt_long',
                        formattedDate: 'Pago',
                        moneyColor: 'text-red-600 dark:text-red-400',
                        iconBg: 'bg-red-100 dark:bg-red-500/20',
                        iconColor: 'text-red-600 dark:text-red-400'
                    });
                });

                // Process Investments
                investments.forEach((i: Investment) => {
                    combined.push({
                        id: i.id,
                        type: 'investment',
                        title: i.name,
                        amount: i.value,
                        date: new Date(),
                        icon: i.icon || 'trending_up',
                        formattedDate: 'Investido',
                        moneyColor: 'text-indigo-600 dark:text-indigo-400',
                        iconBg: 'bg-indigo-100 dark:bg-indigo-500/20',
                        iconColor: 'text-indigo-600 dark:text-indigo-400'
                    });
                });

                // Sort by Date Descending
                combined.sort((a, b) => b.date.getTime() - a.date.getTime());

                setItems(combined);
            } catch (err) {
                console.error(err);
                showNotification("Erro ao carregar extrato.", 'error');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <>
            <PageHeader
                title="Extrato"
            />

            <main className="p-4 flex flex-col gap-4">
                {loading ? (
                    <div className="text-center p-10 text-slate-500">Carregando movimentações...</div>
                ) : items.length === 0 ? (
                    <div className="text-center p-10 text-slate-500">Nenhuma movimentação encontrada.</div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {items.map((item, idx) => (
                            <div key={`${item.type}-${item.id}-${idx}`} className="flex items-center justify-between p-4 bg-white dark:bg-card-dark rounded-xl shadow-sm border border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-4">
                                    <div className={`flex items-center justify-center size-12 rounded-full ${item.iconBg} ${item.iconColor}`}>
                                        <span className="material-symbols-outlined">{item.icon}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                                            {item.userName && (
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${item.userColor || 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300'}`}>
                                                    {item.userName}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-text-secondary-dark uppercase">{item.type === 'bill' ? 'Conta Paga' : item.type === 'investment' ? 'Investimento' : item.type === 'income' ? 'Receita' : 'Despesa'} • {item.formattedDate}</span>
                                    </div>
                                </div>
                                <span className={`font-bold ${item.moneyColor}`}>
                                    {item.type === 'income' ? '+' : ''} {item.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </main>

        </>
    );
};

export default Statement;
