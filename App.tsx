
import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import MainLayout from './pages/MainLayout';
import RegisterPage from './pages/RegisterPage';

const App: React.FC = () => {
  const { user } = useAuth();
  const [view, setView] = useState<'login' | 'register'>('login');

  if (user) {
    return <MainLayout />;
  }

  return (
    <div className="relative min-h-screen w-full bg-[#020617]">
      {view === 'login' ? (
        <LoginPage onNavigateToRegister={() => setView('register')} />
      ) : (
        <RegisterPage onNavigateToLogin={() => setView('login')} />
      )}
    </div>
  );
};

export default App;
