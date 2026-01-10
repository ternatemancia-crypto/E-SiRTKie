
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ChartBarIcon } from '../components/icons';

interface RegisterPageProps {
  onNavigateToLogin: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateToLogin }) => {
  const [nik, setNik] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { register, loading } = useAuth();
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiMessage, setApiMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const nikRegex = /^\d{16}$/;
    if (!nik.trim()) newErrors.nik = 'NIK tidak boleh kosong.';
    else if (!nikRegex.test(nik)) newErrors.nik = 'NIK harus 16 digit angka.';
    
    if (!tanggalLahir.trim()) newErrors.tanggalLahir = 'Tanggal lahir tidak boleh kosong.';
    
    if (!password) newErrors.password = 'Password tidak boleh kosong.';
    else if (password.length < 8) newErrors.password = 'Password minimal 8 karakter.';
    
    if (password !== confirmPassword) newErrors.confirmPassword = 'Konfirmasi password tidak cocok.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiMessage(null);
    if (validate()) {
      const result = await register(nik, tanggalLahir, password);
      if (result.success) {
        setApiMessage({ type: 'success', text: result.message });
        setNik('');
        setTanggalLahir('');
        setPassword('');
        setConfirmPassword('');
      } else {
        setApiMessage({ type: 'error', text: result.message });
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-[#020617]">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-600/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md p-8 space-y-8 bg-slate-900/40 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-slate-800/50 relative z-10">
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <ChartBarIcon className="h-10 w-10 text-orange-600" />
            <h1 className="text-3xl font-black text-white ml-2 tracking-tighter">SiRTKie</h1>
          </div>
          <h2 className="text-xl font-black text-slate-100 uppercase tracking-tight">Aktivasi Akun</h2>
          <p className="text-slate-400 mt-1 text-xs font-bold uppercase tracking-widest">Verifikasi Data Warga</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="nik" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">NIK (16 Digit)</label>
            <input id="nik" name="nik" type="text" value={nik} onChange={e => setNik(e.target.value)} required className={`appearance-none block w-full px-4 py-3 border ${errors.nik ? 'border-red-500' : 'border-slate-800'} rounded-2xl bg-slate-950/50 text-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm`} placeholder="Masukkan NIK Anda" />
            {errors.nik && <p className="text-[10px] font-bold text-red-500 mt-1 ml-1 uppercase">{errors.nik}</p>}
          </div>

          <div>
            <label htmlFor="tanggalLahir" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Tanggal Lahir</label>
            <input id="tanggalLahir" name="tanggalLahir" type="date" value={tanggalLahir} onChange={e => setTanggalLahir(e.target.value)} required className={`appearance-none block w-full px-4 py-3 border ${errors.tanggalLahir ? 'border-red-500' : 'border-slate-800'} rounded-2xl bg-slate-950/50 text-slate-400 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm`} />
            {errors.tanggalLahir && <p className="text-[10px] font-bold text-red-500 mt-1 ml-1 uppercase">{errors.tanggalLahir}</p>}
          </div>
          
           <div>
            <label htmlFor="password-reg" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password Baru</label>
            <input id="password-reg" name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className={`appearance-none block w-full px-4 py-3 border ${errors.password ? 'border-red-500' : 'border-slate-800'} rounded-2xl bg-slate-950/50 text-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm`} placeholder="Min. 8 Karakter" />
            {errors.password && <p className="text-[10px] font-bold text-red-500 mt-1 ml-1 uppercase">{errors.password}</p>}
          </div>
          
           <div>
            <label htmlFor="confirmPassword" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Ulangi Password</label>
            <input id="confirmPassword" name="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className={`appearance-none block w-full px-4 py-3 border ${errors.confirmPassword ? 'border-red-500' : 'border-slate-800'} rounded-2xl bg-slate-950/50 text-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm`} placeholder="Konfirmasi Password" />
            {errors.confirmPassword && <p className="text-[10px] font-bold text-red-500 mt-1 ml-1 uppercase">{errors.confirmPassword}</p>}
          </div>

          {apiMessage && (
            <p className={`text-[10px] font-black text-center uppercase tracking-tight ${apiMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
              {apiMessage.text}
            </p>
          )}

          <div className="pt-2">
            <button type="submit" disabled={loading} className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl text-xs font-black uppercase tracking-[0.2em] text-white bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-950 transition-all active:scale-95 disabled:bg-slate-800 disabled:cursor-not-allowed">
              {loading ? 'Memproses...' : 'Aktifkan Sekarang'}
            </button>
          </div>
        </form>
        <p className="text-center text-[11px] font-bold text-slate-500 uppercase tracking-tight">
          Sudah punya akun?{' '}
          <button onClick={onNavigateToLogin} className="text-orange-500 hover:text-orange-400 ml-1 transition-colors">
            Masuk di sini
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
