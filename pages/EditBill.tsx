import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getBill, updateBill, addTransaction } from '../services/dataService';
import { useNotification } from '../context/NotificationContext';
import { Timestamp } from 'firebase/firestore';

const EditBill: React.FC = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const { id } = useParams<{ id: string }>();
    const [loading, setLoading] = useState(true);
    const [initialStatus, setInitialStatus] = useState<string>('');
    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        dueDate: '',
        category: '',
        status: 'Pendente',
        notes: ''
    });

    useEffect(() => {
        if (id) {
            const fetchBill = async () => {
                const { data, error } = await getBill(id);
                if (error) {
                    showNotification(error, 'error');
                    navigate('/bills'); // Redirect on error
                } else if (data) {
                    setFormData({
                        name: data.name,
                        amount: data.amount.toString(),
                        dueDate: '',
                        category: '',
                        status: data.status,
                        notes: ''
                    });
                    setInitialStatus(data.status);
                }
                setLoading(false);
            };
            fetchBill();
        }
    }, [id]);

    const handleSubmit = async () => {
        if (!id || !formData.name || !formData.amount) {
            showNotification("Preencha nome e valor!", 'warning');
            return;
        }

        try {
            const { error } = await updateBill({
                id: id,
                name: formData.name,
                amount: parseFloat(formData.amount),
                dueDate: formData.dueDate ? `Vence em ${Math.floor(Math.random() * 10) + 1} dias (Editado)` : 'Data mantida',
                status: formData.status as 'Pendente' | 'Pago' | 'Vencido',
                icon: 'receipt_long',
                bgIconClass: 'bg-orange-100 dark:bg-orange-500/20',
                iconColorClass: 'text-orange-500 dark:text-orange-400'
            });

            if (error) throw new Error(error);

            // Automate Transaction Creation if status changed to 'Paid'
            if (initialStatus !== 'Pago' && formData.status === 'Pago') {
                const { error: transactionError } = await addTransaction({
                    description: `Pagamento: ${formData.name}`,
                    amount: parseFloat(formData.amount),
                    type: 'Saída',
                    category: 'Contas',
                    date: Timestamp.now(),
                    userId: 'FAMILY_USER' // Or get current user ID if available
                });

                if (!transactionError) {
                    showNotification('Pagamento registrado no extrato!', 'success');
                }
            }

            showNotification('Conta atualizada com sucesso!', 'success');
            navigate('/bills');
        } catch (error) {
            console.error("Erro ao atualizar conta:", error);
            showNotification('Erro ao atualizar conta.', 'error');
        }
    };

    if (loading) return <div className="p-4 text-center">Carregando...</div>;

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
            <header className="sticky top-0 z-30 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-slate-200 dark:border-white/10 transition-colors">
                <div className="flex size-12 shrink-0 items-center justify-start"></div>
                <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight flex-1 text-center">Editar Conta</h1>
                <div className="flex w-12 items-center justify-end"></div>
            </header>

            <main className="flex-1 p-4 pb-24">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Nome da Conta</label>
                        <input
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white h-12 px-4 shadow-sm dark:shadow-none"
                            type="text"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Valor</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 dark:text-text-secondary-dark">R$</span>
                            <input
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="form-input w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark pl-10 text-slate-900 dark:text-white h-12 px-4 shadow-sm dark:shadow-none"
                                type="number"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-text-secondary-dark">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="form-select w-full rounded-xl border border-slate-200 dark:border-none bg-white dark:bg-card-dark text-slate-900 dark:text-white h-12 px-4 shadow-sm dark:shadow-none"
                        >
                            <option value="Pendente">Pendente</option>
                            <option value="Pago">Pago</option>
                            <option value="Vencido">Vencido</option>
                        </select>
                    </div>

                </div>
            </main>

            <footer className="sticky bottom-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 py-4 border-t border-slate-200 dark:border-white/10 transition-colors">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="flex-1 rounded-xl bg-white dark:bg-card-dark py-3 text-center text-base font-bold text-slate-700 dark:text-white border border-slate-200 dark:border-none">Cancelar</button>
                    <button onClick={handleSubmit} className="flex-1 rounded-xl bg-primary py-3 text-center text-base font-bold text-white shadow-lg shadow-primary/30">Atualizar</button>
                </div>
            </footer>
        </div>
    );
};

export default EditBill;
