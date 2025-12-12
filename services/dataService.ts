import { Bill, Goal, Investment, ShoppingItem, Transaction, Vehicle, FamilyMember } from "../types";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
  doc,
  updateDoc,
  where,
  setDoc,
  getDoc,
  deleteDoc
} from "firebase/firestore";

// Helper type for standardized service response
export type ServiceResponse<T> = {
  data: T | null;
  error: string | null;
};

// --- Transactions ---
export const getTransactions = async (): Promise<ServiceResponse<Transaction[]>> => {
  try {
    const q = query(collection(db, "transactions"), orderBy("date", "desc"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return { data: null, error: "Erro ao carregar transações. Tente novamente." };
  }
};

export const addTransaction = async (transaction: Omit<Transaction, 'id'>): Promise<ServiceResponse<Transaction>> => {
  try {
    const docRef = await addDoc(collection(db, "transactions"), transaction);
    return { data: { id: docRef.id, ...transaction }, error: null };
  } catch (error) {
    console.error("Error adding transaction:", error);
    return { data: null, error: "Erro ao adicionar transação." };
  }
};

// --- Bills ---
export const getBills = async (): Promise<ServiceResponse<Bill[]>> => {
  try {
    const q = query(collection(db, "bills"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bill));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching bills:", error);
    return { data: null, error: "Erro ao carregar contas." };
  }
};

export const addBill = async (bill: Omit<Bill, 'id'>): Promise<ServiceResponse<Bill>> => {
  try {
    const docRef = await addDoc(collection(db, "bills"), bill);
    return { data: { id: docRef.id, ...bill }, error: null };
  } catch (error) {
    console.error("Error adding bill:", error);
    return { data: null, error: "Erro ao adicionar conta." };
  }
};

export const getBill = async (id: string): Promise<ServiceResponse<Bill>> => {
  try {
    const docSnap = await getDocs(query(collection(db, "bills"), where("__name__", "==", id)));
    if (docSnap.empty) return { data: null, error: "Conta não encontrada." };
    const data = { id: docSnap.docs[0].id, ...docSnap.docs[0].data() } as Bill;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching bill:", error);
    return { data: null, error: "Erro ao buscar detalhes da conta." };
  }
};

export const updateBill = async (bill: Bill): Promise<ServiceResponse<Bill>> => {
  try {
    const docRef = doc(db, "bills", bill.id);
    const { id, ...data } = bill;
    await updateDoc(docRef, data);
    return { data: bill, error: null };
  } catch (error) {
    console.error("Error updating bill:", error);
    return { data: null, error: "Erro ao atualizar conta." };
  }
};

// --- Goals ---
export const getGoals = async (): Promise<ServiceResponse<Goal[]>> => {
  try {
    const q = query(collection(db, "goals"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching goals:", error);
    return { data: null, error: "Erro ao carregar metas." };
  }
};

export const addGoal = async (goal: Omit<Goal, 'id'>): Promise<ServiceResponse<Goal>> => {
  try {
    const docRef = await addDoc(collection(db, "goals"), goal);
    return { data: { id: docRef.id, ...goal }, error: null };
  } catch (error) {
    console.error("Error adding goal:", error);
    return { data: null, error: "Erro ao adicionar meta." };
  }
};

export const updateGoal = async (updatedGoal: Goal): Promise<ServiceResponse<Goal>> => {
  try {
    const docRef = doc(db, "goals", updatedGoal.id);
    const { id, ...data } = updatedGoal;
    await updateDoc(docRef, data);
    return { data: updatedGoal, error: null };
  } catch (error) {
    console.error("Error updating goal:", error);
    return { data: null, error: "Erro ao atualizar meta." };
  }
};

// --- Investments ---
export const getInvestments = async (): Promise<ServiceResponse<Investment[]>> => {
  try {
    const q = query(collection(db, "investments"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Investment));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching investments:", error);
    return { data: null, error: "Erro ao carregar investimentos." };
  }
};

export const addInvestment = async (investment: Omit<Investment, 'id'>): Promise<ServiceResponse<Investment>> => {
  try {
    const docRef = await addDoc(collection(db, "investments"), investment);
    return { data: { id: docRef.id, ...investment }, error: null };
  } catch (error) {
    console.error("Error adding investment:", error);
    return { data: null, error: "Erro ao adicionar investimento." };
  }
};

// --- Shopping List ---
export const getShoppingList = async (): Promise<ServiceResponse<ShoppingItem[]>> => {
  try {
    const q = query(collection(db, "shoppingList"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ShoppingItem));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching shopping list:", error);
    return { data: null, error: "Erro ao carregar lista de compras." };
  }
};

export const addShoppingItem = async (item: Omit<ShoppingItem, 'id'>): Promise<ServiceResponse<ShoppingItem>> => {
  try {
    const docRef = await addDoc(collection(db, "shoppingList"), item);
    return { data: { id: docRef.id, ...item }, error: null };
  } catch (error) {
    console.error("Error adding shopping item:", error);
    return { data: null, error: "Erro ao adicionar item à lista." };
  }
};

export const updateShoppingItem = async (item: ShoppingItem): Promise<ServiceResponse<ShoppingItem>> => {
  try {
    const docRef = doc(db, "shoppingList", item.id);
    const { id, ...data } = item;
    await updateDoc(docRef, data);
    return { data: item, error: null };
  } catch (error) {
    console.error("Error updating shopping item:", error);
    return { data: null, error: "Erro ao atualizar item." };
  }
};

// --- Vehicles ---
export const getVehicles = async (): Promise<ServiceResponse<Vehicle[]>> => {
  try {
    const q = query(collection(db, "vehicles"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    return { data: null, error: "Erro ao carregar veículos." };
  }
};

export const addVehicle = async (vehicle: Omit<Vehicle, 'id'>): Promise<ServiceResponse<Vehicle>> => {
  try {
    const docRef = await addDoc(collection(db, "vehicles"), vehicle);
    return { data: { id: docRef.id, ...vehicle }, error: null };
  } catch (error) {
    console.error("Error adding vehicle:", error);
    return { data: null, error: "Erro ao adicionar veículo." };
  }
};

// --- User Data & Preferences ---

export const exportUserData = async (): Promise<ServiceResponse<any>> => {
  try {
    const [transactions, bills, goals, investments, shoppingList, vehicles] = await Promise.all([
      getTransactions(),
      getBills(),
      getGoals(),
      getInvestments(),
      getShoppingList(),
      getVehicles()
    ]);

    const exportData = {
      transactions: transactions.data || [],
      bills: bills.data || [],
      goals: goals.data || [],
      investments: investments.data || [],
      shoppingList: shoppingList.data || [],
      vehicles: vehicles.data || [],
      timestamp: new Date().toISOString()
    };

    return { data: exportData, error: null };
  } catch (error) {
    console.error("Error exporting data:", error);
    return { data: null, error: "Erro ao exportar dados." };
  }
};

export const saveUserPreferences = async (userId: string, preferences: any): Promise<ServiceResponse<void>> => {
  try {
    const prefRef = doc(db, "user_preferences", userId);
    await setDoc(prefRef, preferences, { merge: true });
    return { data: null, error: null };
  } catch (error) {
    console.error("Error saving preferences:", error);
    return { data: null, error: "Erro ao salvar preferências." };
  }
};

export const getUserPreferences = async (userId: string): Promise<ServiceResponse<any>> => {
  try {
    const prefRef = doc(db, "user_preferences", userId);
    const docSnap = await getDoc(prefRef);
    if (docSnap.exists()) {
      return { data: docSnap.data(), error: null };
    } else {
      return { data: null, error: null }; // No preferences saved yet
    }
  } catch (error) {
    return { data: null, error: "Erro ao carregar preferências." };
  }
};

// --- Family Members ---
export const getFamilyMembers = async (): Promise<ServiceResponse<FamilyMember[]>> => {
  try {
    const q = query(collection(db, "family_members"));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FamilyMember));
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching family members:", error);
    return { data: null, error: "Erro ao carregar membros da família." };
  }
};

export const addFamilyMember = async (member: Omit<FamilyMember, 'id'>): Promise<ServiceResponse<FamilyMember>> => {
  try {
    const docRef = await addDoc(collection(db, "family_members"), member);
    return { data: { id: docRef.id, ...member }, error: null };
  } catch (error) {
    console.error("Error adding family member:", error);
    return { data: null, error: "Erro ao adicionar membro." };
  }
};

export const deleteFamilyMember = async (id: string): Promise<ServiceResponse<void>> => {
  try {
    await deleteDoc(doc(db, "family_members", id));
    return { data: null, error: null };
  } catch (error) {
    console.error("Error deleting family member:", error);
    return { data: null, error: "Erro ao remover membro." };
  }
};