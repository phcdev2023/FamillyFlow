export interface Transaction {
  id: string;
  title: string;
  subtitle: string; // Used for "Eu" or User Name
  amount: number;
  date: string; // ISO string
  type: 'expense' | 'income';
  category: string;
  icon: string;
  color?: string; // For chart colors
  userName?: string;
  userColor?: string;
}

export interface Bill {
  id: string;
  name: string;
  status: 'Pendente' | 'Pago' | 'Vencido';
  dueDate: string;
  amount: number;
  icon: string;
  iconColorClass: string;
  bgIconClass: string;
  userName?: string;
}

export interface Goal {
  id: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
  deadline?: string; // e.g., "Faltam 8 meses"
  icon: string;
  iconBgClass: string;
  iconColorClass: string;
  image?: string;
  // New editable fields
  color?: string; // Hex or tailwind color key (e.g., 'blue', 'red')
  tags?: string[];
  notes?: string;
}

export interface Investment {
  id: string;
  name: string;
  type: string;
  value: number;
  profit: number;
  profitPercent: number;
  icon: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  details: string;
  checked: boolean;
  category: string;
}

export interface Vehicle {
  id: string;
  name: string;
  details: string;
  nextMaintenance: string;
  image: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  img: string;
}

export enum Period {
  Month = 'Mês',
  Year = 'Ano',
  Week = 'Semana'
}