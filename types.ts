
// FIX: Import React to use React types.
import React from 'react';

export enum UserRole {
  RT = 'RT',
  RW = 'RW',
  WARGA = 'WARGA',
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  nik?: string; // NIK of the logged-in user
  kk?: string;  // KK number of the logged-in user
  email?: string; // Email for RT admin user
}

export interface NavItemType {
  name: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  subMenus?: NavItemType[];
}

// Data Structure Types
export interface Wilayah {
  id: string;
  no: string;
  luas: string;
  alamat: string;
  kel: string;
  kec: string;
  kab: string;
  prov: string;
  batasan: string;
}

export interface VisiMisi {
  visi: string;
  misi: string;
}

export interface Pengurus {
  id: string;
  nama: string;
  jk: string;
  jabatan: string;
  masaJabatan: string;
  noHp: string;
  tempatLahir: string;
  tglLahir: string;
  alamat: string;
  foto: string;
}

export interface KontakDarurat {
  id: string;
  nama: string;
  noHp: string;
}

export interface Peta {
    id: string;
    url: string;
}

export interface Warga {
  id: string;
  kk: string;
  nik: string;
  namaLengkap: string;
  jenisKelamin: string;
  noHp: string;
  tempatLahir: string;
  tanggalLahir: string;
  agama: string;
  pendidikan: string;
  pekerjaan: string;
  statusPerkawinan: string;
  statusHubunganKeluarga: string;
  alamat: string;
  rt: string;
  rw: string;
  namaAyah: string;
  namaIbu: string;
  statusDisabilitas: string;
  keterangan: string;
  jenisHunian: string;
  jenisBantuan: string;
}

export interface Umkm {
    id: string;
    pemilik: string;
    nik: string;
    jk: string;
    noHp: string;
    namaUmkm: string;
    jenisUsaha: string;
    alamatUsaha: string;
    jumlahUmkm: number;
    tanggalMulai: string;
    foto: string;
}

export interface Kegiatan {
    id: string;
    judul: string;
    tanggal: string;
    lokasi: string;
    kegiatan: string;
    foto: string;
}

export interface Usulan {
    id: string;
    judul: string;
    nama: string;
    jk: string;
    noHp: string;
    tanggal: string;
    lokasi: string;
    keterangan: string;
    foto: string;
    status: string;
}

export interface Pengaduan {
    id: string;
    jenis: string;
    nama: string;
    noHp: string;
    tanggal: string;
    detail: string;
    lokasi: string;
    foto: string;
    status: string;
}

export interface Transaksi {
  id: string;
  tanggal: string;
  jenis: 'Pemasukan' | 'Pengeluaran';
  jumlah: number;
  namaWarga: string;
  kategori: string;
  statusPembayaran: string;
  keterangan: string;
  fotoBukti: string;
}
