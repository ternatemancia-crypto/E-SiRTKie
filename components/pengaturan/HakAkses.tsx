
import React from 'react';
import { UserRole } from '../../types';

interface RolePermissions {
    role: string;
    description: string;
    permissions: {
        [key: string]: string;
    }
}

const permissionsData: RolePermissions[] = [
    {
        role: 'RT (Admin)',
        description: 'Akses penuh ke semua fitur dan data dalam sistem.',
        permissions: {
            'Profil Pengurus': 'CRUD Penuh',
            'Kelola Warga': 'CRUD Penuh',
            'Informasi': 'CRUD Penuh',
            'Laporan Keuangan RT': 'CRUD Penuh',
            'Statistik Warga': 'Lihat & Export',
            'Pengaturan': 'CRUD Penuh',
        }
    },
    {
        role: 'RW',
        description: 'Akses terbatas untuk melihat data dan mengelola usulan/pengaduan.',
        permissions: {
            'Profil Pengurus': 'Read Only',
            'Kelola Warga': 'Read Only (Data warganya)',
            'Informasi': 'Kegiatan (Read Only), Usulan & Pengaduan (CRUD data sendiri)',
            'Laporan Keuangan RT': 'Read Only',
            'Statistik Warga': 'Read Only',
            'Pengaturan': 'Ganti Password Sendiri',
        }
    },
    {
        role: 'Warga',
        description: 'Akses terbatas untuk melihat informasi dan mengelola data pribadi.',
        permissions: {
            'Profil Pengurus': 'Read Only',
            'Kelola Warga': 'CRUD data keluarga sendiri',
            'Informasi': 'Kegiatan (Read Only), Usulan & Pengaduan (CRUD data sendiri)',
            'Laporan Keuangan RT': 'Read Only',
            'Statistik Warga': 'Read Only',
            'Pengaturan': 'Ganti Password Sendiri',
        }
    }
];

const HakAkses: React.FC = () => {
  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
        <h3 className="text-lg font-semibold text-white mb-4">Detail Hak Akses Pengguna</h3>
        <p className="text-sm text-slate-400 mb-6">Berikut adalah rincian hak akses untuk setiap peran pengguna di aplikasi SiRTKie.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {permissionsData.map(roleData => (
                <div key={roleData.role} className="bg-slate-700/50 p-5 rounded-lg border border-slate-600/80 flex flex-col">
                    <h4 className="text-md font-bold text-orange-400">{roleData.role}</h4>
                    <p className="text-xs text-slate-400 mt-1 mb-4 flex-grow">{roleData.description}</p>
                    <ul className="space-y-2 text-sm">
                        {Object.entries(roleData.permissions).map(([menu, access]) => (
                            <li key={menu} className="flex justify-between items-center border-b border-slate-600/50 py-1.5">
                                <span className="text-slate-300">{menu}</span>
                                <span className="font-medium text-right text-slate-200">{access}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    </div>
  );
};

export default HakAkses;
