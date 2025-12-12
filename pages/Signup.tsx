import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../services/firebase';

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Update display name
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: name });
      }
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      let errorMessage = 'Erro ao criar conta.';
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'Este e-mail já está em uso.';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'E-mail inválido.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col items-center justify-between overflow-x-hidden p-4 bg-background-light dark:bg-background-dark text-slate-900 dark:text-white transition-colors duration-300">
      <div className="flex flex-col items-center w-full max-w-md mt-8">
        <div className="flex items-center justify-center w-16 h-16 bg-primary/10 dark:bg-primary/20 rounded-xl mb-6">
          <span className="material-symbols-outlined text-primary text-4xl">
            person_add
          </span>
        </div>
        <h1 className="text-slate-900 dark:text-gray-100 tracking-tight text-[32px] font-bold leading-tight px-4 text-center pb-3 pt-2">
          Crie sua conta
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-base font-normal leading-normal text-center mb-10">
          Comece a organizar suas finanças hoje.
        </p>

        <div className="w-full flex flex-col gap-4">
          {error && <p className="text-red-500 text-center text-sm">{error}</p>}
          <label className="flex flex-col w-full flex-1">
            <p className="text-slate-700 dark:text-gray-200 text-base font-medium leading-normal pb-2">Nome completo</p>
            <div className="flex w-full flex-1 items-stretch rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-slate-200 dark:border-transparent">
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border-none bg-transparent h-14 placeholder:text-slate-400 p-4 text-base font-normal leading-normal"
                placeholder="Seu nome"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </label>
          <label className="flex flex-col w-full flex-1">
            <p className="text-slate-700 dark:text-gray-200 text-base font-medium leading-normal pb-2">E-mail</p>
            <div className="flex w-full flex-1 items-stretch rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-slate-200 dark:border-transparent">
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border-none bg-transparent h-14 placeholder:text-slate-400 p-4 text-base font-normal leading-normal"
                placeholder="Seu melhor e-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>
          <label className="flex flex-col w-full flex-1">
            <p className="text-slate-700 dark:text-gray-200 text-base font-medium leading-normal pb-2">Senha</p>
            <div className="flex w-full flex-1 items-stretch rounded-lg bg-white dark:bg-gray-800 relative shadow-sm border border-slate-200 dark:border-transparent">
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border-none bg-transparent h-14 placeholder:text-slate-400 p-4 text-base font-normal leading-normal"
                placeholder="Crie uma senha segura"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="text-slate-400 flex items-center justify-center absolute right-4 top-0 bottom-0">
                <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">visibility</span>
              </div>
            </div>
          </label>
        </div>

        <div className="flex px-0 py-3 w-full mt-6">
          <button
            onClick={handleSignup}
            disabled={loading}
            className="flex min-w-[84px] max-w-md cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 flex-1 bg-primary text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/30 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="truncate">{loading ? 'Cadastrando...' : 'Cadastrar'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center w-full max-w-md pb-8">
        <div className="flex items-center gap-2">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-normal">Já tem uma conta?</p>
          <button onClick={() => navigate('/')} className="text-primary text-sm font-bold underline hover:opacity-80 transition-opacity">Entrar</button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
