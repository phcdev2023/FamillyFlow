
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bill } from '../types';
import { getBills } from '../services/dataService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../context/NotificationContext';

const Bills: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [bills, setBills] = useState<Bill[]>([]);
  const [filter, setFilter] = useState<'Pendentes' | 'Vencidas' | 'Pagas' | 'Todas'>('Pendentes');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [search, setSearch] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    const fetchBills = async () => {
      const { data, error } = await getBills();
      if (error) {
        showNotification(error, 'error');
      } else {
        setBills(data || []);
      }
    };
    fetchBills();
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text('Relatório de Contas a Pagar', 14, 22);

    // Date
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 14, 28);

    // Summary Headers
    const totalPending = bills.filter(b => b.status === 'Pendente' || b.status === 'Vencido').reduce((acc, b) => acc + b.amount, 0);
    const totalPaid = bills.filter(b => b.status === 'Pago').reduce((acc, b) => acc + b.amount, 0);

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Pendente: R$ ${totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 14, 38);
    doc.text(`Total Pago: R$ ${totalPaid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 14, 44);

    // Table Data
    const tableData = bills.map(bill => [
      bill.name,
      bill.dueDate,
      bill.status,
      `R$ ${bill.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    ]);

    // Table
    autoTable(doc, {
      startY: 50,
      head: [['Conta', 'Vencimento', 'Status', 'Valor']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }, // Primary color roughly
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 'auto' },
        3: { halign: 'right' }
      },
      didParseCell: (data) => {
        // Color status rows
        if (data.section === 'body' && data.column.index === 2) {
          if (data.cell.raw === 'Pago') {
            data.cell.styles.textColor = [34, 197, 94]; // Green
          } else if (data.cell.raw === 'Vencido') {
            data.cell.styles.textColor = [239, 68, 68]; // Red
          }
        }
      }
    });

    // Save
    doc.save(`financeflow-contas-${new Date().toISOString().split('T')[0]}.pdf`);
    setShowMenu(false);
  };

  const getDaysFromDueDate = (desc: string): number => {
    const lowerDesc = desc.toLowerCase();
    if (lowerDesc.includes('vencido')) return -1;
    if (lowerDesc.includes('pago')) return 999;
    const match = lowerDesc.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
  };

  const filteredBills = bills
    .filter(b => {
      const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;

      if (filter === 'Todas') return true;
      if (filter === 'Pagas') return b.status === 'Pago';
      if (filter === 'Vencidas') return b.status === 'Vencido';
      if (filter === 'Pendentes') return b.status === 'Pendente';

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'amount') {
        return b.amount - a.amount;
      } else {
        const valA = getDaysFromDueDate(a.dueDate);
        const valB = getDaysFromDueDate(b.dueDate);
        return valA - valB;
      }
    });

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display transition-colors duration-300">
      <PageHeader
        title="Contas a Pagar"
        backPath="/dashboard"
        rightAction={
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex h-10 w-10 items-center justify-center rounded-full active:bg-slate-200 dark:active:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-slate-900 dark:text-white">more_vert</span>
          </button>
        }
      />

      <main className="flex-1 pb-28">
        <div className="p-4 space-y-4 sticky top-16 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm -mx-0 border-b border-slate-200 dark:border-white/5 pb-4 transition-colors">

          {/* Search Bar */}
          <label className="flex flex-col min-w-40 h-12 w-full">
            <div className="flex w-full flex-1 items-stretch rounded-xl h-full shadow-sm bg-white dark:bg-card-dark transition-colors">
              <div className="text-slate-400 dark:text-text-secondary-dark flex border-none items-center justify-center pl-4 rounded-l-xl border-r-0">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-transparent h-full placeholder:text-slate-400 dark:placeholder:text-text-secondary-dark px-4 rounded-l-none border-l-0 pl-2 text-base"
                placeholder="Buscar conta..."
              />
            </div>
          </label>

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {['Pendentes', 'Vencidas', 'Pagas', 'Todas'].map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt as any)}
                className={`
                    flex shrink-0 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-95
                    ${filter === opt
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'bg-white dark:bg-card-dark text-slate-500 dark:text-text-secondary-dark hover:bg-slate-50 dark:hover:bg-input-dark'}
                  `}
              >
                {opt}
              </button>
            ))}
          </div>

          {/* Sorting Options */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 dark:text-text-secondary-dark font-medium uppercase tracking-wider">Ordenar por</span>
            <div className="flex gap-2 bg-white dark:bg-card-dark rounded-lg p-1 border border-slate-200 dark:border-white/5 transition-colors">
              <button
                onClick={() => setSortBy('date')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${sortBy === 'date' ? 'bg-slate-100 dark:bg-input-dark text-slate-900 dark:text-white' : 'text-slate-500 dark:text-text-secondary-dark'}`}
              >
                Data
              </button>
              <button
                onClick={() => setSortBy('amount')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${sortBy === 'amount' ? 'bg-slate-100 dark:bg-input-dark text-slate-900 dark:text-white' : 'text-slate-500 dark:text-text-secondary-dark'}`}
              >
                Valor
              </button>
            </div>
          </div>
        </div>

        {/* Bills List */}
        <div className="flex flex-col gap-3 px-4 pt-2">
          {filteredBills.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-text-secondary-dark">
              <span className="material-symbols-outlined text-4xl mb-2 opacity-50">receipt_long</span>
              <p>Nenhuma conta encontrada.</p>
            </div>
          )}
          {filteredBills.map((bill) => (
            <div
              key={bill.id}
              onClick={() => navigate(`/bills/edit/${bill.id}`)}
              className="flex items-center gap-4 bg-white dark:bg-card-dark rounded-xl px-4 min-h-[72px] py-3 justify-between active:scale-[0.99] transition-transform hover:bg-slate-50 dark:hover:bg-input-dark cursor-pointer border border-slate-100 dark:border-white/5 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={`text-slate-700 dark:text-white flex items-center justify-center rounded-full shrink-0 size-12 ${bill.bgIconClass}`}>
                  <span className={`material-symbols-outlined ${bill.iconColorClass}`}>{bill.icon}</span>
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-slate-900 dark:text-white text-base font-medium line-clamp-1">{bill.name}</p>
                  <p className={`${bill.status === 'Vencido' ? 'text-red-500 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-text-secondary-dark'} text-sm font-normal line-clamp-2`}>
                    {bill.dueDate}
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex flex-col items-end">
                <p className="text-slate-900 dark:text-white text-base font-semibold">R$ {bill.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                {bill.status === 'Vencido' && <span className="text-[10px] bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">Vencido</span>}
                {bill.status === 'Pago' && <span className="text-[10px] bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">Pago</span>}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Header Menu Dropdown / Action Sheet */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity" onClick={() => setShowMenu(false)}></div>
          <div className="fixed right-4 top-16 z-50 w-64 origin-top-right rounded-2xl bg-white dark:bg-slate-800 p-2 shadow-xl ring-1 ring-black/5 focus:outline-none animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => { setShowMenu(false); setShowSummary(true); }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
            >
              <div className="flex size-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                <span className="material-symbols-outlined text-lg">summarize</span>
              </div>
              Resumo para WhatsApp
            </button>
            <button
              onClick={exportPDF}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
            >
              <div className="flex size-8 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400">
                <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
              </div>
              Exportar PDF
            </button>
          </div>
        </>
      )}

      {/* Smart Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSummary(false)}></div>
          <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white dark:bg-slate-900 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="bg-primary px-6 py-6 text-white">
              <h3 className="text-xl font-bold">Resumo Financeiro</h3>
              <p className="opacity-90">Contas do Mês</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-4">
                <span className="text-slate-600 dark:text-slate-400">Pendente</span>
                <span className="text-xl font-bold text-red-500">
                  R$ {bills.filter(b => b.status === 'Pendente' || b.status === 'Vencido').reduce((acc, b) => acc + b.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-4">
                <span className="text-slate-600 dark:text-slate-400">Pago</span>
                <span className="text-xl font-bold text-green-500">
                  R$ {bills.filter(b => b.status === 'Pago').reduce((acc, b) => acc + b.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-sm text-slate-600 dark:text-slate-300 font-mono">
                <p>Resumo FinanceFlow:</p>
                <p>------------------</p>
                {bills.slice(0, 5).map(b => (
                  <p key={b.id} className="flex justify-between">
                    <span>{b.name.substring(0, 15)}</span>
                    <span>{b.amount.toLocaleString('pt-BR')}</span>
                  </p>
                ))}
                {bills.length > 5 && <p>... e mais {bills.length - 5}</p>}
                <p>------------------</p>
                <p>Total: R$ {bills.reduce((acc, b) => acc + b.amount, 0).toLocaleString('pt-BR')}</p>
              </div>

              <button
                onClick={() => {
                  const text = `*Resumo Financeiro*\n\n` +
                    bills.map(b => `${b.status === 'Pago' ? '✅' : '❌'} ${b.name}: R$ ${b.amount.toLocaleString('pt-BR')}`).join('\n') +
                    `\n\n*Total Pendente:* R$ ${bills.filter(b => b.status !== 'Pago').reduce((a, b) => a + b.amount, 0).toLocaleString('pt-BR')}`;
                  navigator.clipboard.writeText(text);
                  showNotification('Resumo copiado para a área de transferência!', 'success');
                  setShowSummary(false);
                }}
                className="w-full rounded-xl bg-green-500 py-3.5 text-base font-bold text-white shadow-lg shadow-green-500/30 hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">share</span>
                Copiar para WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-28 right-6 z-40">
        <button onClick={() => navigate('/bills/add')} className="flex items-center justify-center size-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-transform hover:bg-blue-500">
          <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>add</span>
        </button>
      </div>
    </div>
  );
};

export default Bills;
