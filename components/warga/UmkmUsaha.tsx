
import React, { useState, useEffect, useMemo } from 'react';
import { PencilIcon, PlusIcon, TrashIcon, UploadIcon } from '../icons';
import * as XLSX from 'xlsx';
import { Umkm, User, UserRole } from '../../types';
import { postData } from '../../services/googleSheetService';


const initialFormState: Omit<Umkm, 'id' | 'foto'> = {
    pemilik: '', nik: '', jk: '', noHp: '', namaUmkm: '', jenisUsaha: '',
    alamatUsaha: '', jumlahUmkm: 1, tanggalMulai: '',
};

type FormData = Omit<Umkm, 'id' | 'foto'> & { foto: File | null };
type FormErrors = Partial<Record<keyof Omit<FormData, 'foto' | 'id'>, string>>;

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

interface UmkmUsahaProps {
  data: Umkm[];
  setData: React.Dispatch<React.SetStateAction<Umkm[]>>;
  user: User;
}

const UmkmUsaha: React.FC<UmkmUsahaProps> = ({ data: umkmData, setData: setUmkmData, user }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Umkm | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<Umkm, 'id' | 'foto'>>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [fileError, setFileError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isAdmin = user.role === UserRole.RT;

    const dataToShow = useMemo(() => {
        const baseData = isAdmin ? umkmData : umkmData.filter(u => u.nik === user.nik);
        if (!searchTerm) return baseData;
        const lowercasedTerm = searchTerm.toLowerCase();
        return baseData.filter(umkm => 
            umkm.nik.includes(lowercasedTerm) ||
            umkm.pemilik.toLowerCase().includes(lowercasedTerm) ||
            umkm.namaUmkm.toLowerCase().includes(lowercasedTerm)
        );
    }, [umkmData, searchTerm, isAdmin, user.nik]);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, foto, ...rest } = editData;
                setFormData({ ...rest });
                setImagePreview(foto);
            } else {
                setFormData({
                    ...initialFormState,
                    pemilik: isAdmin ? '' : user.name,
                    nik: isAdmin ? '' : user.nik || '',
                });
                setImagePreview(null);
            }
             setErrors({});
             setFileError(null);
        }
    }, [showForm, editData, isAdmin, user.name, user.nik]);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setFileError(null);
        if (file) {
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { setFileError('Format file tidak valid. Gunakan JPG, PNG, atau GIF.'); e.target.value = ''; return; }
            if (file.size > MAX_FILE_SIZE) { setFileError(`Ukuran file maksimal ${MAX_FILE_SIZE / 1024 / 1024}MB.`); e.target.value = ''; return; }
            setImagePreview(URL.createObjectURL(file));
            // Note: We don't store the file object in formData for now as we don't upload files yet
        }
    }
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const finalValue = type === 'number' ? parseInt(value, 10) || 0 : value;
        setFormData(prev => ({ ...prev, [name]: finalValue }));
        if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
    }

    const handleEdit = (item: Umkm) => { setEditData(item); setShowForm(true); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); }
    const handleDelete = async (id: string) => { 
        if (window.confirm('Hapus data?')) {
            const result = await postData({ action: 'deleteData', sheet: 'UMKM', rowId: id });
            if (result.success) {
                setUmkmData(prev => prev.filter(umkm => umkm.id !== result.deletedId));
            } else {
                 alert(`Gagal menghapus: ${result.message}`);
            }
        }
    }
    const handleCancel = () => { setShowForm(false); setEditData(null); }
    const handleExport = () => {
        const dataToExport = dataToShow.map(u => ({ 'Nama UMKM': u.namaUmkm, 'Nama Pemilik': u.pemilik, 'NIK Pemilik': u.nik, 'Jenis Kelamin': u.jk, 'No. HP': u.noHp, 'Jenis Usaha': u.jenisUsaha, 'Alamat Usaha': u.alamatUsaha, 'Jumlah UMKM': u.jumlahUmkm, 'Tanggal Mulai': u.tanggalMulai, }));
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data UMKM");
        XLSX.writeFile(workbook, "DataUMKM_SiRTKie.xlsx");
    };

    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        const requiredFields: Array<keyof FormErrors> = ['pemilik', 'nik', 'jk', 'noHp', 'namaUmkm', 'jenisUsaha', 'alamatUsaha', 'tanggalMulai'];
        requiredFields.forEach((key) => { if (!String(formData[key] || '').trim()) newErrors[key] = 'Field ini wajib diisi'; });
        if (formData.jumlahUmkm < 1) newErrors.jumlahUmkm = 'Jumlah UMKM minimal 1';
        const nikRegex = /^\d{16}$/;
        if (formData.nik && !nikRegex.test(formData.nik)) { newErrors.nik = 'NIK harus 16 digit angka.'; } 
        else if (umkmData.some(u => u.nik === formData.nik && u.id !== editData?.id)) { newErrors.nik = 'NIK ini sudah memiliki UMKM terdaftar.'; }
        if (!isAdmin && formData.nik !== user.nik) { newErrors.nik = 'Anda hanya dapat mendaftarkan UMKM dengan NIK Anda.'; }
        // File validation is tricky without uploads, so we'll skip for now
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        
        setIsSubmitting(true);
        // TODO: File upload logic needs to be implemented. For now, we'll pass the preview URL.
        const dataToSubmit = { ...formData, foto: imagePreview || editData?.foto || '' };

        try {
            if (editData) {
                const result = await postData({ action: 'updateData', sheet: 'UMKM', rowId: editData.id, data: dataToSubmit });
                 if (result.success) {
                    setUmkmData(umkmData.map(u => u.id === editData.id ? result.data : u));
                    handleCancel();
                } else {
                    alert(`Gagal menyimpan: ${result.message}`);
                }
            } else {
                const result = await postData({ action: 'addData', sheet: 'UMKM', data: dataToSubmit });
                if (result.success) {
                    setUmkmData([...umkmData, result.data]);
                    handleCancel();
                } else {
                    alert(`Gagal menambah: ${result.message}`);
                }
            }
        } catch(error) {
            alert('Terjadi kesalahan koneksi.');
        } finally {
            setIsSubmitting(false);
        }
    }

  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <h3 className="text-lg font-semibold text-white">Data UMKM / Usaha Warga</h3>
        <div className="flex items-center gap-2 w-full md:w-auto">
            <input type="text" placeholder="Cari NIK, Nama..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm w-full md:w-64" />
           {isAdmin && <button onClick={handleExport} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm flex-shrink-0">Excel</button>}
          <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Batal' : 'Tambah'}</button>
        </div>
      </div>

      {showForm && (
         <div className="mb-6 p-4 bg-slate-700/50 rounded-lg">
            <h4 className="text-md font-semibold text-white mb-4">{editData ? 'Edit Data UMKM' : 'Tambah Data UMKM'}</h4>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div><input name="pemilik" value={formData.pemilik} onChange={handleChange} disabled={!isAdmin} className={`w-full bg-slate-700 border ${errors.pemilik ? 'border-red-500' : 'border-slate-600'} rounded p-2 disabled:bg-slate-800 disabled:cursor-not-allowed`} placeholder="Pemilik UMKM" />{errors.pemilik && <p className="text-red-400 text-xs mt-1">{errors.pemilik}</p>}</div>
                <div><input name="nik" value={formData.nik} onChange={handleChange} disabled={!isAdmin} className={`w-full bg-slate-700 border ${errors.nik ? 'border-red-500' : 'border-slate-600'} rounded p-2 disabled:bg-slate-800 disabled:cursor-not-allowed`} placeholder="NIK (16 digit, unik)" />{errors.nik && <p className="text-red-400 text-xs mt-1">{errors.nik}</p>}</div>
                <div><select name="jk" value={formData.jk} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.jk ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`}><option value="">Pilih Jenis Kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>{errors.jk && <p className="text-red-400 text-xs mt-1">{errors.jk}</p>}</div>
                <div><input name="noHp" value={formData.noHp} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.noHp ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="No HP" />{errors.noHp && <p className="text-red-400 text-xs mt-1">{errors.noHp}</p>}</div>
                <div><input name="namaUmkm" value={formData.namaUmkm} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.namaUmkm ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Nama UMKM" />{errors.namaUmkm && <p className="text-red-400 text-xs mt-1">{errors.namaUmkm}</p>}</div>
                <div><input name="jenisUsaha" value={formData.jenisUsaha} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.jenisUsaha ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Jenis Usaha" />{errors.jenisUsaha && <p className="text-red-400 text-xs mt-1">{errors.jenisUsaha}</p>}</div>
                <div className="md:col-span-2"><textarea name="alamatUsaha" value={formData.alamatUsaha} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.alamatUsaha ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Alamat Usaha" rows={2}></textarea>{errors.alamatUsaha && <p className="text-red-400 text-xs mt-1">{errors.alamatUsaha}</p>}</div>
                <div><input name="jumlahUmkm" value={formData.jumlahUmkm} onChange={handleChange} type="number" min="1" className={`w-full bg-slate-700 border ${errors.jumlahUmkm ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Jumlah UMKM" />{errors.jumlahUmkm && <p className="text-red-400 text-xs mt-1">{errors.jumlahUmkm}</p>}</div>
                <div><input name="tanggalMulai" value={formData.tanggalMulai} onChange={handleChange} type="date" className={`w-full bg-slate-700 border ${errors.tanggalMulai ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`} />{errors.tanggalMulai && <p className="text-red-400 text-xs mt-1">{errors.tanggalMulai}</p>}</div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-300 mb-2">Foto UMKM</label><div className="flex items-center space-x-4"><div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${fileError ? 'border-red-500' : 'border-slate-600'} border-dashed rounded-md flex-grow`}><div className="space-y-1 text-center"><UploadIcon className="mx-auto h-12 w-12 text-slate-500" /><div className="flex text-sm text-slate-400 justify-center"><label htmlFor="file-upload-umkm" className="relative cursor-pointer bg-slate-700 rounded-md font-medium text-orange-400 hover:text-orange-500 focus-within:outline-none p-1 px-2"><span>Unggah file</span><input id="file-upload-umkm" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/gif" /></label><p className="pl-1 self-center">atau tarik dan lepas</p></div><p className="text-xs text-slate-500">PNG, JPG, GIF hingga 5MB</p></div></div>{imagePreview && (<div className="w-32 h-24 flex-shrink-0"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-md" /></div>)}</div>{fileError && <p className="text-red-400 text-xs mt-1">{fileError}</p>}</div>
                <div className="md:col-span-2 flex justify-end space-x-2"><button type="button" onClick={handleCancel} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Batal</button><button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-blue-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button></div>
            </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400 whitespace-nowrap">
          <thead className="text-xs text-slate-300 uppercase bg-slate-700/50"><tr><th className="px-6 py-3">No</th><th className="px-6 py-3">UMKM</th><th className="px-6 py-3">Pemilik</th><th className="px-6 py-3">NIK</th><th className="px-6 py-3">JK</th><th className="px-6 py-3">No HP</th><th className="px-6 py-3">Jenis Usaha</th><th className="px-6 py-3">Alamat Usaha</th><th className="px-6 py-3">Jumlah</th><th className="px-6 py-3">Tgl Mulai</th><th className="px-6 py-3">Aksi</th></tr></thead>
          <tbody>
            {dataToShow.map((item, index) => (
              <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-800">
                <td className="px-6 py-4">{index + 1}</td>
                <td className="px-6 py-4"><div className="flex items-center space-x-3"><img className="w-12 h-12 rounded-md object-cover" src={item.foto} alt={item.namaUmkm} /><span className="font-medium text-white">{item.namaUmkm}</span></div></td>
                <td className="px-6 py-4">{item.pemilik}</td><td className="px-6 py-4">{item.nik}</td><td className="px-6 py-4">{item.jk}</td><td className="px-6 py-4">{item.noHp}</td>
                <td className="px-6 py-4">{item.jenisUsaha}</td><td className="px-6 py-4">{item.alamatUsaha}</td><td className="px-6 py-4">{item.jumlahUmkm}</td>
                <td className="px-6 py-4">{new Date(item.tanggalMulai).toLocaleDateString('id-ID')}</td>
                <td className="px-6 py-4"><div className="flex space-x-2"><button onClick={() => handleEdit(item)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button><button onClick={() => handleDelete(item.id)} className="p-1 text-red-400 hover:text-red-300"><TrashIcon className="w-4 h-4" /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UmkmUsaha;