
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StatistikPage from './StatistikPage';
import ProfilPengurusPage from './ProfilPengurusPage';
import KelolaWargaPage from './KelolaWargaPage';
import InformasiPage from './InformasiPage';
import LaporanKeuanganRTPage from './LaporanKeuanganRTPage';
import PengaturanPage from './PengaturanPage';
import { NAV_ITEMS } from '../constants';
import { Warga, Umkm, Kegiatan, Usulan, Pengaduan, UserRole, Wilayah, Pengurus, KontakDarurat, Peta, VisiMisi, Transaksi } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getData } from '../services/googleSheetService';

const MainLayout: React.FC = () => {
  const { user, changePassword, addUser, updateUser, deleteUser } = useAuth();
  const [activeItem, setActiveItem] = useState<string>(NAV_ITEMS[0].name);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // States
  const [wargaData, setWargaData] = useState<Warga[]>([]);
  const [umkmData, setUmkmData] = useState<Umkm[]>([]);
  const [kegiatanData, setKegiatanData] = useState<Kegiatan[]>([]);
  const [usulanData, setUsulanData] = useState<Usulan[]>([]);
  const [pengaduanData, setPengaduanData] = useState<Pengaduan[]>([]);
  const [wilayahData, setWilayahData] = useState<Wilayah[]>([]);
  const [visiMisiData, setVisiMisiData] = useState<VisiMisi>({ visi: '', misi: '' });
  const [pengurusData, setPengurusData] = useState<Pengurus[]>([]);
  const [kontakDaruratData, setKontakDaruratData] = useState<KontakDarurat[]>([]);
  const [petaData, setPetaData] = useState<Peta[]>([]);
  const [transaksiData, setTransaksiData] = useState<Transaksi[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [warga, umkm, kegiatan, usulan, pengaduan, wilayah, profil, pengurus, kontak, peta, keuangan] = await Promise.all([
        getData('DataWarga'), getData('UMKM'), getData('Kegiatan'), getData('Usulan'), getData('Pengaduan'),
        getData('Wilayah'), getData('Profil'), getData('Pengurus'), getData('KontakDarurat'), getData('Peta'), getData('Keuangan'),
      ]);

      setWargaData(warga || []); 
      setUmkmData(umkm || []); 
      setKegiatanData(kegiatan || []); 
      setUsulanData(usulan || []); 
      setPengaduanData(pengaduan || []);
      setWilayahData(wilayah || []); 
      setPengurusData(pengurus || []); 
      setKontakDaruratData(kontak || []); 
      setPetaData(peta || []); 
      setTransaksiData(keuangan || []);
      
      const visi = profil?.find((p: any) => p.kunci === 'visi')?.nilai || 'Visi belum diatur.';
      const misi = profil?.find((p: any) => p.kunci === 'misi')?.nilai || 'Misi belum diatur.';
      setVisiMisiData({ visi, misi });
    } catch (err) {
      setError('Koneksi internet tidak stabil atau server sedang sibuk.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleNavItemClick = (item: string) => {
    setActiveItem(item);
    setSidebarOpen(false);
  };

  const isAdmin = user?.role === UserRole.RT;

  const renderContent = () => {
    if (isLoading) return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-orange-600 mb-4"></div>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px]">Menyelaraskan Data...</p>
      </div>
    );

    if (error) return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="bg-red-50 p-6 rounded-3xl border border-red-100 max-w-sm">
          <p className="text-red-600 font-bold text-xs uppercase mb-4">{error}</p>
          <button 
            onClick={() => fetchAllData()} 
            className="bg-orange-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
          >
            Coba Muat Ulang
          </button>
        </div>
      </div>
    );

    switch (activeItem) {
      case 'Statistik Warga': return <StatistikPage wargaData={wargaData} umkmData={umkmData} kegiatanData={kegiatanData} usulanData={usulanData} pengaduanData={pengaduanData} isAdmin={isAdmin} />;
      case 'Profil Pengurus': return <ProfilPengurusPage isAdmin={isAdmin} wilayahData={wilayahData} setWilayahData={setWilayahData} visiMisiData={visiMisiData} setVisiMisiData={setVisiMisiData} pengurusData={pengurusData} setPengurusData={setPengurusData} kontakDaruratData={kontakDaruratData} setKontakDaruratData={setKontakDaruratData} petaData={petaData} setPetaData={setPetaData} />;
      case 'Kelola Warga': return <KelolaWargaPage wargaData={wargaData} setWargaData={setWargaData} umkmData={umkmData} setUmkmData={setUmkmData} user={user!} />;
      case 'Informasi': return <InformasiPage kegiatanData={kegiatanData} setKegiatanData={setKegiatanData} usulanData={usulanData} setUsulanData={setUsulanData} pengaduanData={pengaduanData} setPengaduanData={setPengaduanData} user={user!} />;
      case 'Laporan Keuangan RT': return <LaporanKeuanganRTPage isAdmin={isAdmin} data={transaksiData} setData={setTransaksiData} />;
      case 'Pengaturan': return <PengaturanPage currentUser={user!} changePassword={changePassword} addUser={addUser} updateUser={updateUser} deleteUser={deleteUser} />;
      default: return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] overflow-x-hidden">
      <Sidebar activeItem={activeItem} setActiveItem={handleNavItemClick} isSidebarOpen={isSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-72">
        {isSidebarOpen && (
             <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-30 lg:hidden"></div>
        )}
        
        <Header pageTitle={activeItem} onMenuClick={() => setSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 p-4 md:p-8 lg:p-10">
          <div className="max-w-7xl mx-auto space-y-8">
            {user && !isLoading && !error && (
                <div className="mb-2">
                    <h2 className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] mb-1">Halo 👋</h2>
                    <p className="text-3xl font-black text-slate-900 tracking-tighter">{user.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Status: {user.role}</p>
                </div>
            )}
            {user && renderContent()}
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
