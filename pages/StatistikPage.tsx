
import React, { useMemo } from 'react';
import * as XLSX from 'xlsx';
import StatCard from '../components/StatCard';
import { UsersIcon, HomeIcon, InfoIcon } from '../components/icons';
import { Warga, Umkm, Kegiatan, Usulan, Pengaduan } from '../types';

interface StatistikPageProps {
  wargaData: Warga[];
  umkmData: Umkm[];
  kegiatanData: Kegiatan[];
  usulanData: Usulan[];
  pengaduanData: Pengaduan[];
  isAdmin: boolean;
}

const calculateAge = (tglLahir: string) => {
    if (!tglLahir) return 0;
    const birthDate = new Date(tglLahir);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};

const StatistikPage: React.FC<StatistikPageProps> = ({ wargaData, umkmData, kegiatanData, usulanData, pengaduanData, isAdmin }) => {

    const stats = useMemo(() => {
        const pendudukAktifLahirDatang = wargaData.filter(w => ['Aktif', 'Lahir', 'Datang'].includes(w.keterangan));
        const pendudukAktifDatang = wargaData.filter(w => ['Aktif', 'Datang'].includes(w.keterangan));

        const totalWarga = { L: wargaData.filter(w => w.jenisKelamin === 'L').length, P: wargaData.filter(w => w.jenisKelamin === 'P').length };
        const totalKK = new Set(wargaData.map(w => w.kk)).size;
        const pindah = { L: wargaData.filter(w => w.keterangan === 'Pindah' && w.jenisKelamin === 'L').length, P: wargaData.filter(w => w.keterangan === 'Pindah' && w.jenisKelamin === 'P').length };
        const meninggal = { L: wargaData.filter(w => w.keterangan === 'Meninggal' && w.jenisKelamin === 'L').length, P: wargaData.filter(w => w.keterangan === 'Meninggal' && w.jenisKelamin === 'P').length };
        const lahir = { L: wargaData.filter(w => w.keterangan === 'Lahir' && w.jenisKelamin === 'L').length, P: wargaData.filter(w => w.keterangan === 'Lahir' && w.jenisKelamin === 'P').length };
        const datang = { L: wargaData.filter(w => w.keterangan === 'Datang' && w.jenisKelamin === 'L').length, P: wargaData.filter(w => w.keterangan === 'Datang' && w.jenisKelamin === 'P').length };
        
        const countReducer = <T extends Record<string, any>>(key: keyof T) => (acc: Record<string, number>, curr: T) => {
            const group = curr[key] as string;
            const finalGroup = group ? group.trim() : 'Tidak Terdefinisi';
            acc[finalGroup] = (acc[finalGroup] || 0) + 1;
            return acc;
        };
        
        const rekapHunian = wargaData.filter(w => w.statusHubunganKeluarga === 'Kepala Keluarga').reduce(countReducer('jenisHunian'), {});
        const rekapBantuan = pendudukAktifLahirDatang.reduce(countReducer('jenisBantuan'), {});
        const rekapAgama = pendudukAktifLahirDatang.reduce(countReducer('agama'), {});
        const rekapPendidikan = pendudukAktifLahirDatang.reduce(countReducer('pendidikan'), {});
        const usiaProduktif = pendudukAktifDatang.filter(w => calculateAge(w.tanggalLahir) >= 13);
        const rekapPekerjaan = usiaProduktif.reduce(countReducer('pekerjaan'), {});
        const nikPendudukAktifDatang = new Set(pendudukAktifDatang.map(w => w.nik));
        const umkmAktif = umkmData.filter(u => nikPendudukAktifDatang.has(u.nik));
        const rekapUmkm = umkmAktif.reduce(countReducer('jenisUsaha'), {});
        
        const totalInformasi = kegiatanData.length + usulanData.length + pengaduanData.length;
        const rekapInformasi = {
            'Kegiatan': kegiatanData.length,
            'Usulan': usulanData.length,
            'Pengaduan': pengaduanData.length,
        };

        return {
            mainStats: [
              { title: "WARGA", value: totalWarga.L + totalWarga.P, details: `L:${totalWarga.L} P:${totalWarga.P}`, icon: UsersIcon },
              { title: "KK", value: totalKK, details: "Data KK", icon: HomeIcon },
              { title: "PINDAH", value: pindah.L + pindah.P, details: `L:${pindah.L} P:${pindah.P}`, icon: UsersIcon },
              { title: "WAFAT", value: meninggal.L + meninggal.P, details: `L:${meninggal.L} P:${meninggal.P}`, icon: UsersIcon },
              { title: "LAHIR", value: lahir.L + lahir.P, details: `L:${lahir.L} P:${lahir.P}`, icon: UsersIcon },
              { title: "DATANG", value: datang.L + datang.P, details: `L:${datang.L} P:${datang.P}`, icon: UsersIcon },
              { title: "UMKM", value: umkmAktif.length, details: "Aktif", icon: InfoIcon },
              { title: "INFO", value: totalInformasi, details: "Total Laporan", icon: InfoIcon },
            ],
            groupStats: [
                { title: 'HUNIAN', data: rekapHunian, note: 'Data KK' },
                { title: 'BANTUAN', data: rekapBantuan, note: 'Aktif/Datang/Lahir' },
                { title: 'AGAMA', data: rekapAgama, note: 'Aktif/Datang/Lahir' },
                { title: 'PENDIDIKAN', data: rekapPendidikan, note: 'Aktif/Datang/Lahir' },
                { title: 'PEKERJAAN', data: rekapPekerjaan, note: 'Usia >= 13 th' },
                { title: 'UMKM', data: rekapUmkm, note: 'Pemilik Aktif' },
                { title: 'INFORMASI', data: rekapInformasi, note: 'Total Database' },
            ]
        };
    }, [wargaData, umkmData, kegiatanData, usulanData, pengaduanData]);

    const handleExport = () => {
        const workbook = XLSX.utils.book_new();
        
        const mainStatsSheetData = stats.mainStats.map(s => ({ 
            'Kategori Statistik': s.title, 
            'Total Jumlah': s.value, 
            'Rincian / Detail': s.details || '-' 
        }));
        const mainWorksheet = XLSX.utils.json_to_sheet(mainStatsSheetData);
        XLSX.utils.book_append_sheet(workbook, mainWorksheet, "RINGKASAN");

        stats.groupStats.forEach(group => {
            const groupSheetData = Object.entries(group.data).map(([kategori, jumlah]) => {
                const totalWargaRef = wargaData.length || 1;
                return {
                    'Klasifikasi/Kategori': kategori,
                    'Jumlah (Jiwa/Unit)': jumlah,
                    'Persentase': ((Number(jumlah) / totalWargaRef) * 100).toFixed(2) + '%',
                    'Keterangan': group.note
                };
            });
            
            const sheetName = group.title.substring(0, 31);
            const groupWorksheet = XLSX.utils.json_to_sheet(groupSheetData);
            XLSX.utils.book_append_sheet(workbook, groupWorksheet, sheetName);
        });

        const rawWargaSheetData = wargaData.map((w, idx) => ({
            'No': idx + 1,
            'Nama Lengkap': w.namaLengkap,
            'NIK': w.nik,
            'KK': w.kk,
            'Gender': w.jenisKelamin,
            'Agama': w.agama,
            'Pendidikan': w.pendidikan,
            'Pekerjaan': w.pekerjaan,
            'Hunian': w.jenisHunian,
            'Bantuan': w.jenisBantuan,
            'Status': w.keterangan
        }));
        const rawWargaWorksheet = XLSX.utils.json_to_sheet(rawWargaSheetData);
        XLSX.utils.book_append_sheet(workbook, rawWargaWorksheet, "DATABASE_WARGA");

        const timestamp = new Date().toISOString().split('T')[0];
        const fileName = `Laporan_Statistik_SiRTKie_${timestamp}.xlsx`;
        XLSX.writeFile(workbook, fileName);
    };

  return (
    <div className="bg-[#1e40af] -mx-4 md:-mx-8 lg:-mx-10 -mt-10 px-4 md:px-8 lg:px-10 py-10 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header Statistik */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
            <div>
                <h2 className="text-[10px] font-black text-blue-200 uppercase tracking-[0.3em] mb-1">Monitoring Dashboard</h2>
                <h3 className="text-2xl font-black text-white tracking-tighter">Statistik Kependudukan RT</h3>
            </div>
            {isAdmin && (
                <button 
                    onClick={handleExport}
                    className="flex items-center bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 font-black py-2.5 px-6 rounded-2xl transition-all active:scale-95 text-[10px] uppercase tracking-widest">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Unduh Laporan Excel
                </button>
            )}
        </div>

        {/* Grid Statistik Utama */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {stats.mainStats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
            ))}
        </div>
        
        {/* Grid Statistik Kategori */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {stats.groupStats.map(group => (
                <div key={group.title} className="bg-white/95 backdrop-blur-sm p-5 sm:p-6 rounded-3xl shadow-xl shadow-blue-900/40 border border-white/20 transition-all hover:scale-[1.01]">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-[10px] font-black text-blue-800 uppercase tracking-[0.2em] mb-0.5">{group.title}</h3>
                            {group.note && <p className="text-[9px] text-orange-600 font-black uppercase tracking-tight">{group.note}</p>}
                        </div>
                    </div>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 no-scrollbar text-[11px] sm:text-xs">
                        {Object.keys(group.data).length > 0 ? (
                            Object.entries(group.data).sort((a, b) => (b[1] as number) - (a[1] as number)).map(([key, value]) => (
                                <div key={key} className="flex justify-between items-center py-2 border-b border-blue-50 last:border-0 group/item">
                                    <span className="text-slate-700 font-bold truncate mr-2">{key}</span>
                                    <span className="font-black text-blue-900 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 min-w-[35px] text-center tracking-tighter">
                                        {value as any}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10 text-slate-400 text-[9px] font-black uppercase tracking-widest italic">Belum Ada Data</div>
                        )}
                    </div>
                </div>
            ))}
        </div>

        <div className="pt-8 text-center">
            <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest opacity-60">Pembaruan data dilakukan secara real-time dari database pusat</p>
        </div>
      </div>
    </div>
  );
};

export default StatistikPage;
