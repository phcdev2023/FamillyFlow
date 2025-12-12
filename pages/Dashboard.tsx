
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getTransactions, getBills, getGoals, getInvestments } from '../services/dataService';
import PageHeader from '../components/PageHeader';
import FinancialChart from '../components/FinancialChart';
import { useNotification } from '../context/NotificationContext';


const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [balance, setBalance] = React.useState(0);
  const [monthlyIncome, setMonthlyIncome] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  // Dashboard Summaries
  const [pendingBillsAmount, setPendingBillsAmount] = React.useState(0);
  const [monthExpenses, setMonthExpenses] = React.useState(0);
  const [totalSaved, setTotalSaved] = React.useState(0);
  const [investedAmount, setInvestedAmount] = React.useState(0);
  const [showBalance, setShowBalance] = React.useState(true);
  const [chartData, setChartData] = React.useState<{ month: string, income: number, expense: number }[]>([]);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [transRes, billsRes, goalsRes, investRes] = await Promise.all([
          getTransactions(),
          getBills(),
          getGoals(),
          getInvestments()
        ]);

        // Handler helper could be better, but manual for now
        let transactionsData = [];
        let billsData = [];
        let investmentsData = [];
        let goalsData = [];

        if (transRes.error) showNotification(transRes.error, 'error');
        else transactionsData = transRes.data || [];

        if (billsRes.error) showNotification(billsRes.error, 'error');
        else billsData = billsRes.data || [];

        if (goalsRes.error) showNotification(goalsRes.error, 'error');
        else goalsData = goalsRes.data || [];

        if (investRes.error) showNotification(investRes.error, 'error');
        else investmentsData = investRes.data || [];

        // 1. Calculate Total Realized Income (Transactions type=income)
        const totalIncome = transactionsData
          .filter(t => t.type === 'income')
          .reduce((acc, t) => acc + t.amount, 0);

        // 2. Calculate Total Realized Expenses (Transactions type=expense)
        const totalExpenses = transactionsData
          .filter(t => t.type === 'expense')
          .reduce((acc, t) => acc + t.amount, 0);

        // 3. Calculate Paid Bills (Bills status=Pago)
        const paidBills = billsData
          .filter(b => b.status === 'Pago')
          .reduce((acc, b) => acc + b.amount, 0);

        // 4. Calculate Pending Bills (Display for quick link)
        const pendingBills = billsData
          .filter(b => b.status === 'Pendente' || b.status === 'Vencido')
          .reduce((acc, b) => acc + b.amount, 0);

        // 5. Calculate Investments (Investments use 'value' property)
        const totalInvested = investmentsData.reduce((acc, i) => acc + i.value, 0);

        // 6. Calculate Goals Savings
        const totalGoalsSaved = goalsData.reduce((acc, g) => acc + g.currentAmount, 0);

        // Final Available Balance formula
        const availableBalance = totalIncome - totalExpenses - paidBills - totalInvested;

        // Monthly Income & Expenses just for display
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthIncome = transactionsData
          .filter(t => t.type === 'income' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
          .reduce((acc, t) => acc + t.amount, 0);

        const monthExp = transactionsData
          .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
          .reduce((acc, t) => acc + t.amount, 0);

        setBalance(availableBalance);
        setMonthlyIncome(monthIncome);
        setPendingBillsAmount(pendingBills);
        setMonthExpenses(monthExp);
        setTotalSaved(totalGoalsSaved);
        setInvestedAmount(totalInvested);

        // Calculate Data for Chart (Last 5 months)
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        const last5MonthsData = [];
        for (let i = 4; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const m = d.getMonth();
          const y = d.getFullYear();

          const inc = transactionsData
            .filter(t => t.type === 'income' && new Date(t.date).getMonth() === m && new Date(t.date).getFullYear() === y)
            .reduce((acc, t) => acc + t.amount, 0);

          const exp = transactionsData
            .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === m && new Date(t.date).getFullYear() === y)
            .reduce((acc, t) => acc + t.amount, 0);

          last5MonthsData.push({
            month: months[m],
            income: inc,
            expense: exp
          });
        }
        setChartData(last5MonthsData);
      } catch (err) {
        console.error(err);
        showNotification("Erro ao carregar dashboard.", 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (

    <>

      {/* Header - PageHeader */}
      <PageHeader
        title="Visão Geral"
        showBack={false}
        rightAction={
          <button onClick={() => navigate('/profile')} className="flex size-12 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-transparent p-0 text-slate-800 dark:text-white active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-2xl">account_circle</span>
          </button>
        }
      />

      <div className="flex flex-col gap-4 p-4 pt-1">

        {/* Balance Card - Minimalist (White) */}
        {/* Balance Card - Minimalist (White) */}
        <div className="flex flex-col items-center justify-center py-6 gap-2 transition-transform">
          <div onClick={() => setShowBalance(!showBalance)} className="flex items-center gap-2 cursor-pointer group p-2">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">Saldo Atual</span>
            <span className="material-symbols-outlined text-slate-400 text-lg group-hover:text-slate-600 transition-colors">
              {showBalance ? 'visibility' : 'visibility_off'}
            </span>
          </div>

          {loading ? (
            <div className="h-14 w-48 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></div>
          ) : (
            <div className="flex flex-col items-center">
              <h1 className={`text-5xl font-bold tracking-tight mb-2 ${showBalance ? (balance < 0 ? 'text-red-600 dark:text-red-500' : 'text-slate-900 dark:text-white') : 'text-slate-900 dark:text-white'}`}>
                {showBalance ? balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••••'}
              </h1>
            </div>
          )}

          <div className="flex items-center gap-3 mt-2">
            {/* Income Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100/50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-emerald-500/20">
              <div className="size-4 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-[10px] font-bold">arrow_upward</span>
              </div>
              <span className="text-xs font-bold">{showBalance ? monthlyIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '•••'}</span>
            </div>

            {/* Expense Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100/50 dark:bg-red-500/10 text-red-700 dark:text-red-400 shadow-sm border border-red-100 dark:border-red-500/20">
              <div className="size-4 rounded-full bg-red-500 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-[10px] font-bold">arrow_downward</span>
              </div>
              <span className="text-xs font-bold">{showBalance ? monthExpenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '•••'}</span>
            </div>
          </div>
        </div>

        {/* Chart Section - Income vs Expense */}
        <div className="flex flex-col gap-3">
          <FinancialChart data={chartData} />
        </div>

        {/* Quick Links - Standard List/Grid */}
        <div className="flex flex-col gap-2">
          <h3 className="font-bold text-slate-800 dark:text-white px-1 text-sm">Ações</h3>
          <div className="grid grid-cols-2 gap-3">
            <div onClick={() => navigate('/bills')} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[110px] justify-between">
              <div className="flex justify-between items-start">
                <div className="size-10 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400">
                  <span className="material-symbols-outlined text-xl">receipt_long</span>
                </div>
                <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-full">
                  {pendingBillsAmount > 0 ? pendingBillsAmount.toLocaleString('pt-BR', { notation: "compact", style: 'currency', currency: 'BRL' }) : 'OK'}
                </span>
              </div>
              <div>
                <span className="block font-bold text-slate-900 dark:text-white">Contas</span>
                <span className="text-xs text-slate-500 font-medium">Pagar ou agendar</span>
              </div>
            </div>

            <div onClick={() => navigate('/expenses')} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[110px] justify-between">
              <div className="flex justify-between items-start">
                <div className="size-10 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <span className="material-symbols-outlined text-xl">shopping_bag</span>
                </div>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                  {monthExpenses.toLocaleString('pt-BR', { notation: "compact", style: 'currency', currency: 'BRL' })}
                </span>
              </div>
              <div>
                <span className="block font-bold text-slate-900 dark:text-white">Despesas</span>
                <span className="text-xs text-slate-500 font-medium">Registrar gasto</span>
              </div>
            </div>

            <div onClick={() => navigate('/goals/savings')} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[110px] justify-between">
              <div className="flex justify-between items-start">
                <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <span className="material-symbols-outlined text-xl">savings</span>
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">
                  {totalSaved.toLocaleString('pt-BR', { notation: "compact", style: 'currency', currency: 'BRL' })}
                </span>
              </div>
              <div>
                <span className="block font-bold text-slate-900 dark:text-white">Metas</span>
                <span className="text-xs text-slate-500 font-medium">Ver progresso</span>
              </div>
            </div>

            <div onClick={() => navigate('/investments')} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors min-h-[110px] justify-between">
              <div className="flex justify-between items-start">
                <div className="size-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <span className="material-symbols-outlined text-xl">trending_up</span>
                </div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-full">
                  {investedAmount.toLocaleString('pt-BR', { notation: "compact", style: 'currency', currency: 'BRL' })}
                </span>
              </div>
              <div>
                <span className="block font-bold text-slate-900 dark:text-white">Investir</span>
                <span className="text-xs text-slate-500 font-medium">Carteira</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="fixed bottom-24 right-4 z-40">
        <button onClick={() => navigate('/bills/add')} className="flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg hover:scale-105 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-2xl">add</span>
        </button>
      </div>

    </>
  );
};

export default Dashboard;
