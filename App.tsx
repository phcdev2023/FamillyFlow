
import React from 'react';

import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import PrivateRoute from './components/PrivateRoute';
import MainLayout from './components/MainLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import ExpensesAnalysis from './pages/ExpensesAnalysis';
import AddTransaction from './pages/AddTransaction';
import Goals from './pages/Goals';
import SavingsGoals from './pages/SavingsGoals';
import Statement from './pages/Statement';
import AddGoal from './pages/AddGoal';
import Bills from './pages/Bills';
import AddBill from './pages/AddBill';
import EditBill from './pages/EditBill';
import Investments from './pages/Investments';
import AddInvestment from './pages/AddInvestment';
import ShoppingList from './pages/ShoppingList';
import Vehicles from './pages/Vehicles';
import AddVehicle from './pages/AddVehicle';
import Profile from './pages/Profile';
import Settings from './pages/Settings';


const App: React.FC = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <HashRouter>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route element={<PrivateRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/expenses" element={<Expenses />} />
                  <Route path="/expenses/add" element={<AddTransaction />} />
                  <Route path="/expenses/analysis" element={<ExpensesAnalysis />} />
                  <Route path="/goals" element={<Goals />} />
                  <Route path="/goals/add" element={<AddGoal />} />
                  <Route path="/goals/savings" element={<SavingsGoals />} />
                  <Route path="/statement" element={<Statement />} />
                  <Route path="/bills" element={<Bills />} />
                  <Route path="/bills/add" element={<AddBill />} />
                  <Route path="/bills/edit/:id" element={<EditBill />} />
                  <Route path="/investments" element={<Investments />} />
                  <Route path="/investments/add" element={<AddInvestment />} />
                  <Route path="/shopping" element={<ShoppingList />} />
                  <Route path="/vehicles" element={<Vehicles />} />
                  <Route path="/vehicles/add" element={<AddVehicle />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </HashRouter>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
