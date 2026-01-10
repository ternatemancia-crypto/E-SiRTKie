
import { ChartBarIcon, CogIcon, CurrencyDollarIcon, HomeIcon, InfoIcon, UsersIcon } from './components/icons';
import { NavItemType } from './types';

// =================================================================
// PENTING: PENGATURAN LOGO & KONEKSI DATABASE
// =================================================================

// 1. Ganti URL di bawah ini dengan link logo Anda sendiri.
//    Bisa menggunakan link dari ImgBB, PostImages, atau link langsung lainnya.
//    Jika dikosongkan (''), aplikasi akan menggunakan icon standar.
export const LOGO_URL = 'https://i.ibb.co.com/rKj7GJ2f/logo-sirtkie.png'; 

// 2. Ganti dengan ID Google Sheet Anda
export const SPREADSHEET_ID = '1CatraDjD5ECM7ZjV80m3qMiTJ7exBhlsa7-kOiLrSlA'; 

// 3. Ganti dengan URL Web App dari Google Apps Script Anda
export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxyx7tPp_GlDUhtuUOXgBJDZzqMKR-17JdoS0Jyr4_XfiBzjvMssfYTZEvZqa1YZucmdA/exec';

// =================================================================

export const NAV_ITEMS: NavItemType[] = [
  { name: 'Statistik Warga', icon: ChartBarIcon },
  { name: 'Profil Pengurus', icon: HomeIcon },
  { name: 'Kelola Warga', icon: UsersIcon },
  { name: 'Informasi', icon: InfoIcon },
  { name: 'Laporan Keuangan RT', icon: CurrencyDollarIcon },
  { name: 'Pengaturan', icon: CogIcon },
];
