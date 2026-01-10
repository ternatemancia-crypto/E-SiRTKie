
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ChartBarIcon } from '../components/icons';
import { LOGO_URL } from '../constants';

interface LoginPageProps {
    onNavigateToRegister: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToRegister }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setIdentifierError(null);

    if (!identifier.trim()) {
        setIdentifierError('Email atau NIK tidak boleh kosong.');
        return;
    }
    
    const isEmailAttempt = identifier.includes('@');

    if (isEmailAttempt) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(identifier)) {
            setIdentifierError('Format email tidak valid.');
            return;
        }
    } else {
        const nikRegex = /^\d{16}$/;
        if (!nikRegex.test(identifier)) {
            setIdentifierError('NIK harus terdiri dari 16 digit angka.');
            return;
        }
    }

    try {
        await login(identifier, password);
    } catch (err) {
        console.error("Login crash prevented:", err);
    }
  };

  const handleIdentifierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIdentifier(e.target.value);
    if (identifierError) {
      setIdentifierError(null);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-[#020617]">
      {/* Dekorasi Cahaya Latar - Disederhanakan untuk stabilitas */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[5%] -left-[5%] w-[30%] h-[30%] bg-orange-600/5 rounded-full blur-[80px]"></div>
          <div className="absolute -bottom-[5%] -right-[5%] w-[30%] h-[30%] bg-blue-600/5 rounded-full blur-[80px]"></div>
      </div>

      <div className="w-full max-w-md p-8 sm:p-10 space-y-8 bg-slate-900/60 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-slate-800/50 relative z-10 transition-all duration-500">
        <div className="text-center">
          <div className="flex flex-col justify-center items-center mb-6">
              <div className="w-20 h-20 mb-4 flex items-center justify-center overflow-hidden">
                {LOGO_URL && !imgError ? (
                    <img 
                    src={LOGO_URL} 
                    alt="Logo SiRTKie" 
                    className="w-full h-full object-contain filter drop-shadow-xl"
                    onError={() => setImgError(true)}
                    />
                ) : (
                    <ChartBarIcon className="h-12 w-12 text-orange-600" />
                )}
              </div>
              
              <h1 className="text-3xl font-black text-white tracking-tighter mb-1">SiRTKie</h1>
              
              <div className="max-w-[280px] mx-auto">
                <p className="text-[9px] font-bold text-orange-500 uppercase tracking-[0.3em] leading-relaxed opacity-80">
                  Sistem Informasi <br/> Rukun Tetangga Kieraha
                </p>
              </div>
          </div>
        </div>

        <form className="space-y-5" onSubmit={validateAndSubmit}>
          <div>
            <label htmlFor="identifier" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
              Email / NIK Warga
            </label>
            <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                required
                disabled={loading}
                value={identifier}
                onChange={handleIdentifierChange}
                className={`appearance-none block w-full px-5 py-4 border ${identifierError ? 'border-red-500' : 'border-slate-800'} rounded-2xl placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-slate-950/50 text-white transition-all disabled:opacity-50`}
                placeholder="Contoh: 3201..."
              />
            {identifierError && <p className="text-[9px] font-bold text-red-500 mt-2 ml-1 uppercase">{identifierError}</p>}
          </div>

          <div>
            <label htmlFor="password"className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
              Kata Sandi
            </label>
            <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-5 py-4 border border-slate-800 rounded-2xl placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm bg-slate-950/50 text-white transition-all disabled:opacity-50"
                placeholder="********"
              />
          </div>
          
          {error && (
            <div className="bg-red-950/30 p-3 rounded-xl border border-red-900/50 animate-pulse">
                <p className="text-[9px] font-bold text-red-400 text-center uppercase tracking-tight">{error}</p>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-950/40 transition-all active:scale-95 disabled:bg-slate-800 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full mr-3"></div>
                    Memverifikasi...
                  </div>
              ) : 'Masuk Aplikasi'}
            </button>
          </div>
        </form>

         <div className="pt-4 text-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                Belum aktivasi akun?{' '}
                <button 
                  type="button"
                  disabled={loading}
                  onClick={onNavigateToRegister} 
                  className="text-orange-500 hover:text-orange-400 ml-1 transition-colors disabled:opacity-50"
                >
                    Klik di sini
                </button>
            </p>
         </div>
      </div>
    </div>
  );
};

export default LoginPage;
