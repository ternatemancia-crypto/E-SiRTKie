
import React, { useState, useEffect, useMemo } from 'react';
import { PencilIcon, PlusIcon, TrashIcon } from '../icons';
import * as XLSX from 'xlsx';
import { Warga, User, UserRole } from '../../types';
import { postData } from '../../services/googleSheetService';

const initialFormState: Omit<Warga, 'id'> = {
    kk: '', nik: '', namaLengkap: '', jenisKelamin: '', noHp: '', tempatLahir: '', tanggalLahir: '', agama: '', pendidikan: '', pekerjaan: '',
    statusPerkawinan: '', statusHubunganKeluarga: '', alamat: '', rt: '', rw: '', namaAyah: '', namaIbu: '', statusDisabilitas: 'Tidak',
    keterangan: 'Aktif', jenisHunian: '', jenisBantuan: 'Non-Bantuan',
};

type FormData = Omit<Warga, 'id'> & { foto: File | null };
type FormErrors = Partial<Record<keyof Omit<FormData, 'foto' | 'id'>, string>>;

// Options for dropdowns
const PENDIDIKAN_OPTIONS = ["Belum/Tidak Sekolah", "Tidak Tamat", "PAUD", "SD/Sederajat", "SLTP/Sederajat", "SLTA/Sederajat", "Diploma", "Diploma II/III", "S1", "S2", "S3"];
const PEKERJAAN_OPTIONS = ["Belum/Tidak Bekerja", "Pelajar/Mahasiswa", "Wiraswasta", "Honorer", "PNS", "POLRI", "TNI", "Karyawan Swasta", "Pensiunan", "Ibu Rumah Tangga", "Pedagang", "Petani", "Nelayan", "Buruh", "Kuli Bangunan", "Dosen", "Guru", "Lainnya"];
const PERKAWINAN_OPTIONS = ["Belum Kawin", "Kawin", "Cerai Hidup", "Cerai Mati"];
const HUBUNGAN_KELUARGA_OPTIONS = ["Kepala Keluarga", "Istri", "Anak", "Orang Tua", "Mertua", "Menantu", "Cucu", "Famili lain"];
const DISABILITAS_OPTIONS = ["Tidak", "Netra", "Rungu", "Daksa", "Mental", "Autis", "Grahita"];
const HUNIAN_OPTIONS = ["Rumah Sendiri", "Ruko", "Menumpang", "Rumah Orang Tua", "Kontrakan", "Kos"];
const BANTUAN_OPTIONS = ["Non-Bantuan", "BLT", "PKH", "PBI", "BPNT"];

interface DataWargaProps {
  data: Warga[];
  setData: React.Dispatch<React.SetStateAction<Warga[]>>;
  user: User;
}

const DataWarga: React.FC<DataWargaProps> = ({ data: wargaData, setData: setWargaData, user }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Warga | null>(null);
    const [formData, setFormData] = useState<Omit<Warga, 'id'>>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const isAdmin = user.role === UserRole.RT;

    const dataToShow = useMemo(() => {
        const baseData = isAdmin ? wargaData : wargaData.filter(w => w.kk === user.kk);
        if (!searchTerm) return baseData;
        const lowercasedTerm = searchTerm.toLowerCase();
        return baseData.filter(warga => 
            warga.nik.includes(lowercasedTerm) ||
            warga.kk.includes(lowercasedTerm) ||
            warga.namaLengkap.toLowerCase().includes(lowercasedTerm)
        );
    }, [wargaData, searchTerm, isAdmin, user.kk]);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, ...dataToEdit } = editData;
                setFormData({ ...initialFormState, ...dataToEdit });
            } else {
                setFormData({
                    ...initialFormState,
                    kk: isAdmin ? '' : user.kk || '',
                });
            }
        }
    }, [showForm, editData, isAdmin, user.kk]);

    const handleCancel = () => { setShowForm(false); setEditData(null); setFormData(initialFormState); setErrors({}); }
    const handleAddNew = () => { setEditData(null); setShowForm(true); setErrors({}); }
    const handleEdit = (warga: Warga) => { setEditData(warga); setShowForm(true); setErrors({}); }
    
    const handleDelete = async (id: string) => { 
        if (window.confirm('Hapus data?')) {
            const result = await postData({ action: 'deleteData', sheet: 'DataWarga', rowId: id });
            if (result.success) {
                setWargaData(prev => prev.filter(w => w.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        } 
    }
    
    const handleExport = () => {
        const dataToExport = dataToShow.map(w => ({
            'Nama Lengkap': w.namaLengkap, 'Jenis Kelamin': w.jenisKelamin, 'Nomor KK': w.kk, 'NIK': w.nik,
            'Tempat Lahir': w.tempatLahir, 'Tanggal Lahir': w.tanggalLahir, 'RT/RW': `${w.rt}/${w.rw}`,
            'Alamat': w.alamat, 'Agama': w.agama, 'Pendidikan': w.pendidikan, 'Pekerjaan': w.pekerjaan,
            'Status Perkawinan': w.statusPerkawinan, 'Hubungan Keluarga': w.statusHubunganKeluarga,
            'Nama Ayah': w.namaAyah, 'Nama Ibu': w.namaIbu, 'Disabilitas': w.statusDisabilitas,
            'Jenis Hunian': w.jenisHunian, 'Jenis Bantuan': w.jenisBantuan, 'Status Kependudukan': w.keterangan,
        }));
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data Warga");
        XLSX.writeFile(workbook, "DataWarga_SiRTKie.xlsx");
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target as { name: keyof FormData; value: string };
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
    };
    
    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        const digitRegex16 = /^\d{16}$/;
        if (!formData.kk.trim() || !digitRegex16.test(formData.kk)) newErrors.kk = 'Nomor KK harus 16 digit angka.';
        if (!formData.nik.trim() || !digitRegex16.test(formData.nik)) {
            newErrors.nik = 'NIK harus 16 digit angka.';
        } else if (wargaData.some(w => w.nik === formData.nik && w.id !== editData?.id)) {
            newErrors.nik = 'NIK sudah terdaftar.';
        }
        if (!formData.namaLengkap.trim()) newErrors.namaLengkap = "Nama lengkap wajib diisi.";
        if (!formData.jenisKelamin) newErrors.jenisKelamin = "Pilih jenis kelamin.";
        if (!isAdmin && formData.kk !== user.kk) {
            newErrors.kk = 'Anda hanya dapat menambahkan anggota ke KK Anda sendiri.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        
        setIsSubmitting(true);
        try {
            if (editData) {
                const result = await postData({ action: 'updateData', sheet: 'DataWarga', rowId: editData.id, data: formData });
                if (result.success) {
                    setWargaData(wargaData.map(w => w.id === editData.id ? result.data : w));
                    handleCancel();
                } else {
                    alert(`Gagal menyimpan: ${result.message}`);
                }
            } else {
                const result = await postData({ action: 'addData', sheet: 'DataWarga', data: formData });
                if (result.success) {
                    setWargaData([...wargaData, result.data]);
                    handleCancel();
                } else {
                    alert(`Gagal menambah: ${result.message}`);
                }
            }
        } catch (error) {
            alert('Terjadi kesalahan koneksi.');
        } finally {
            setIsSubmitting(false);
        }
    }
    
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <h3 className="text-lg font-semibold text-slate-800">Data Warga</h3>
        <div className="flex items-center gap-2 w-full md:w-auto">
           <input type="text" placeholder="Cari NIK, KK, atau Nama..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-gray-100 border border-gray-300 rounded-lg p-2 text-sm w-full md:w-64 focus:ring-orange-500 focus:border-orange-500" />
           {isAdmin && <button onClick={handleExport} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm flex-shrink-0">Excel</button>}
           <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Batal' : 'Tambah'}</button>
        </div>
      </div>

      {showForm && (
         <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <h4 className="text-md font-semibold text-slate-800 mb-4">{editData ? 'Edit Data Warga' : 'Tambah Data Warga Baru'}</h4>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-4 text-sm">
                <input name="kk" value={formData.kk} onChange={handleChange} disabled={!isAdmin} className={`w-full bg-white border ${errors.kk ? 'border-red-500' : 'border-gray-300'} rounded p-2 disabled:bg-gray-200 disabled:cursor-not-allowed focus:ring-orange-500 focus:border-orange-500`} placeholder="Nomor KK (16 digit)" />
                <input name="nik" value={formData.nik} onChange={handleChange} className={`w-full bg-white border ${errors.nik ? 'border-red-500' : 'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="NIK (16 digit, unik)" />
                <input name="namaLengkap" value={formData.namaLengkap} onChange={handleChange} className={`w-full bg-white border ${errors.namaLengkap ? 'border-red-500' : 'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Nama Lengkap" />
                <select name="jenisKelamin" value={formData.jenisKelamin} onChange={handleChange} className={`w-full bg-white border ${errors.jenisKelamin ? 'border-red-500' : 'border-gray-300'} rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500`}><option value="">Pilih Jenis Kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
                <input name="noHp" value={formData.noHp} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="No. HP" />
                <input name="tempatLahir" value={formData.tempatLahir} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="Tempat Lahir" />
                <input name="tanggalLahir" value={formData.tanggalLahir} onChange={handleChange} type="date" className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500" />
                <select name="agama" value={formData.agama} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Agama</option><option>Islam</option><option>Kristen</option><option>Katholik</option><option>Budha</option><option>Hindu</option><option>Konghuchu</option></select>
                <select name="pendidikan" value={formData.pendidikan} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Pendidikan</option>{PENDIDIKAN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <select name="pekerjaan" value={formData.pekerjaan} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Pekerjaan</option>{PEKERJAAN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <select name="statusPerkawinan" value={formData.statusPerkawinan} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Status Perkawinan</option>{PERKAWINAN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <select name="statusHubunganKeluarga" value={formData.statusHubunganKeluarga} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Hubungan Keluarga</option>{HUBUNGAN_KELUARGA_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <input name="namaAyah" value={formData.namaAyah} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="Nama Ayah" />
                <input name="namaIbu" value={formData.namaIbu} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="Nama Ibu" />
                <div className="lg:col-span-3"><textarea name="alamat" value={formData.alamat} onChange={e => handleChange(e as any)} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="Alamat Lengkap" rows={2}></textarea></div>
                <input name="rt" value={formData.rt} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="RT" />
                <input name="rw" value={formData.rw} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 focus:ring-orange-500 focus:border-orange-500" placeholder="RW" />
                <select name="statusDisabilitas" value={formData.statusDisabilitas} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Status Disabilitas</option>{DISABILITAS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <select name="keterangan" value={formData.keterangan} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Keterangan</option><option>Aktif</option><option>Pindah</option><option>Meninggal</option><option>Lahir</option><option>Datang</option></select>
                <select name="jenisHunian" value={formData.jenisHunian} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Jenis Hunian</option>{HUNIAN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <select name="jenisBantuan" value={formData.jenisBantuan} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded p-2 text-gray-500 focus:ring-orange-500 focus:border-orange-500"><option value="">Pilih Jenis Bantuan</option>{BANTUAN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}</select>
                <div className="lg:col-span-3"><label className="block text-sm font-medium text-gray-700 mb-1">Foto KK/KTP (Opsional)</label><input type="file" className="w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200" /></div>
                <div className="lg:col-span-3 flex justify-end space-x-2 mt-4"><button type="button" onClick={handleCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg">Batal</button><button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-orange-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button></div>
            </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600 whitespace-nowrap">
            <thead className="text-xs text-gray-700 uppercase bg-orange-50">
                <tr>
                    <th className="px-3 py-3">No</th><th className="px-3 py-3">Nama</th><th className="px-3 py-3">JK</th><th className="px-3 py-3">KK</th><th className="px-3 py-3">NIK</th><th className="px-3 py-3">Tempat Lahir</th><th className="px-3 py-3">Tgl Lahir</th>
                    <th className="px-3 py-3">RT/RW</th><th className="px-3 py-3">Alamat</th><th className="px-3 py-3">Agama</th><th className="px-3 py-3">Pendidikan</th><th className="px-3 py-3">Pekerjaan</th><th className="px-3 py-3">Perkawinan</th>
                    <th className="px-3 py-3">Hub. Keluarga</th><th className="px-3 py-3">Nama Ayah</th><th className="px-3 py-3">Nama Ibu</th><th className="px-3 py-3">Disabilitas</th><th className="px-3 py-3">Hunian</th><th className="px-3 py-3">Bantuan</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Aksi</th>
                </tr>
            </thead>
            <tbody>
                {dataToShow.map((warga, index) => (
                <tr key={warga.id} className="border-b hover:bg-orange-50">
                    <td className="px-3 py-4">{index + 1}</td><td className="px-3 py-4 font-medium text-slate-900">{warga.namaLengkap}</td><td className="px-3 py-4">{warga.jenisKelamin}</td>
                    <td className="px-3 py-4">{warga.kk}</td><td className="px-3 py-4">{warga.nik}</td><td className="px-3 py-4">{warga.tempatLahir}</td><td className="px-3 py-4">{new Date(warga.tanggalLahir).toLocaleDateString('id-ID')}</td>
                    <td className="px-3 py-4">{warga.rt}/{warga.rw}</td><td className="px-3 py-4">{warga.alamat}</td><td className="px-3 py-4">{warga.agama}</td><td className="px-3 py-4">{warga.pendidikan}</td><td className="px-3 py-4">{warga.pekerjaan}</td>
                    <td className="px-3 py-4">{warga.statusPerkawinan}</td><td className="px-3 py-4">{warga.statusHubunganKeluarga}</td><td className="px-3 py-4">{warga.namaAyah}</td><td className="px-3 py-4">{warga.namaIbu}</td><td className="px-3 py-4">{warga.statusDisabilitas}</td>
                    <td className="px-3 py-4">{warga.jenisHunian}</td><td className="px-3 py-4">{warga.jenisBantuan}</td>
                    <td className="px-3 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${warga.keterangan === 'Aktif' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{warga.keterangan}</span></td>
                    <td className="px-3 py-4"><div className="flex space-x-2"><button onClick={() => handleEdit(warga)} className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="w-4 h-4" /></button><button onClick={() => handleDelete(warga.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="w-4 h-4" /></button></div></td>
                </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataWarga;