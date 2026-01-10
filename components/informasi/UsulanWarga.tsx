
import React, { useState, useEffect, useMemo } from 'react';
import { PencilIcon, PlusIcon, TrashIcon, UploadIcon, PrinterIcon } from '../icons';
import { Usulan, User, UserRole } from '../../types';
import { postData } from '../../services/googleSheetService';

const initialFormState = {
    judul: '', nama: '', jk: '', noHp: '', tanggal: '', lokasi: '', keterangan: '', status: 'Diproses', foto: null as File | null,
};

type FormData = Omit<Usulan, 'id' | 'foto'> & { foto: File | null };
type FormErrors = Partial<Record<keyof Omit<FormData, 'id' | 'foto'>, string>>;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

interface UsulanWargaProps {
  data: Usulan[];
  setData: React.Dispatch<React.SetStateAction<Usulan[]>>;
  user: User;
}

const UsulanWarga: React.FC<UsulanWargaProps> = ({ data: usulanData, setData: setUsulanData, user }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Usulan | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [fileError, setFileError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isAdmin = user.role === UserRole.RT;

    const dataToShow = useMemo(() => {
        if (isAdmin) return usulanData;
        return usulanData.filter(u => u.nama === user.name);
    }, [usulanData, isAdmin, user.name]);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, foto, ...rest } = editData;
                setFormData({ ...rest, foto: null });
                setImagePreview(foto);
            } else {
                setFormData({...initialFormState, nama: user.name});
                setImagePreview(null);
            }
            setErrors({});
            setFileError(null);
        }
    }, [showForm, editData, user.name]);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setFileError(null);
        if (file) {
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { setFileError('Format file tidak valid.'); return; }
            if (file.size > MAX_FILE_SIZE) { setFileError(`Ukuran file maks ${MAX_FILE_SIZE / 1024 / 1024}MB.`); return; }
            setImagePreview(URL.createObjectURL(file));
        }
    }
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    const handleEdit = (item: Usulan) => { setEditData(item); setShowForm(true); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); }
    const handleDelete = async (id: string) => { 
        if (window.confirm('Hapus data?')) {
            const result = await postData({ action: 'deleteData', sheet: 'Usulan', rowId: id });
            if (result.success) {
                setUsulanData(prev => prev.filter(i => i.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        }
    }
    const handleCancel = () => { setShowForm(false); setEditData(null); }
    
    const handlePrint = (item: Usulan) => {
        const printContent = `<html><head><title>Cetak Usulan Warga - ${item.judul}</title><script src="https://cdn.tailwindcss.com"></script><style>body { font-family: 'Inter', sans-serif; padding: 2rem; } .header { text-align: center; border-bottom: 2px solid #e5e7eb; padding-bottom: 1rem; margin-bottom: 2rem; } .content-grid { display: grid; grid-template-columns: 120px 1fr; gap: 0.5rem; margin-top: 1.5rem; } img { max-width: 100%; border-radius: 0.5rem; margin-top: 1.5rem; } .footer { text-align: center; margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #e5e7eb; font-size: 0.8rem; color: #6b7280; }</style></head><body><div class="header"><h1 class="text-2xl font-bold">SiRTKie - Laporan Usulan Warga</h1><p class="text-gray-600">Sistem Informasi RT Kieraha</p></div><h2 class="text-xl font-semibold">${item.judul}</h2><div class="content-grid"><dt>Tanggal</dt><dd>: ${new Date(item.tanggal).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</dd><dt>Pengusul</dt><dd>: ${item.nama} (${item.jk})</dd><dt>No. HP</dt><dd>: ${item.noHp}</dd><dt>Lokasi</dt><dd>: ${item.lokasi}</dd><dt>Status</dt><dd>: <strong>${item.status}</strong></dd><dt>Keterangan</dt><dd style="white-space: pre-wrap;">: ${item.keterangan}</dd></div>${item.foto ? `<img src="${item.foto}" alt="Foto Usulan" />` : ''}<div class="footer">Dicetak pada: ${new Date().toLocaleString('id-ID')}</div></body></html>`;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(printContent);
            printWindow.document.close();
            printWindow.onload = () => { printWindow.focus(); printWindow.print(); printWindow.close(); };
        }
    };

    const validate = () => {
        const newErrors: FormErrors = {};
        const required: (keyof FormErrors)[] = ['judul', 'nama', 'jk', 'noHp', 'tanggal', 'lokasi', 'keterangan'];
        required.forEach(field => { if (!String(formData[field] || '').trim()) newErrors[field] = 'Field ini wajib diisi.'; });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            setIsSubmitting(true);
            const { foto, ...restOfData } = formData;
            const dataToSubmit = { ...restOfData, foto: imagePreview || editData?.foto || '' };

            try {
                if (editData) {
                    const result = await postData({ action: 'updateData', sheet: 'Usulan', rowId: editData.id, data: dataToSubmit });
                    if (result.success) {
                        setUsulanData(usulanData.map(d => d.id === editData.id ? result.data : d));
                        handleCancel();
                    } else {
                        alert(`Gagal menyimpan: ${result.message}`);
                    }
                } else {
                    const result = await postData({ action: 'addData', sheet: 'Usulan', data: dataToSubmit });
                    if (result.success) {
                        setUsulanData([...usulanData, result.data]);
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
    }

  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Usulan Warga</h3>
        <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Tutup Form' : 'Tambah Usulan'}</button>
      </div>
      {showForm && (
         <div className="mb-6 p-4 bg-slate-700/50 rounded-lg">
            <h4 className="text-md font-semibold text-white mb-4">{editData ? 'Edit Usulan' : 'Tambah Usulan Baru'}</h4>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div><input name="judul" value={formData.judul} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.judul ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Judul Usulan" />{errors.judul && <p className="text-red-400 text-xs mt-1">{errors.judul}</p>}</div>
                <div><input name="nama" value={formData.nama} onChange={handleChange} disabled={!isAdmin} className={`w-full bg-slate-700 border ${errors.nama ? 'border-red-500' : 'border-slate-600'} rounded p-2 disabled:bg-slate-800`} placeholder="Nama Pengusul" />{errors.nama && <p className="text-red-400 text-xs mt-1">{errors.nama}</p>}</div>
                <div><select name="jk" value={formData.jk} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.jk ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`}><option value="">Pilih Jenis Kelamin</option> <option value="L">Laki-laki</option> <option value="P">Perempuan</option></select>{errors.jk && <p className="text-red-400 text-xs mt-1">{errors.jk}</p>}</div>
                <div><input name="noHp" value={formData.noHp} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.noHp ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="No HP" />{errors.noHp && <p className="text-red-400 text-xs mt-1">{errors.noHp}</p>}</div>
                <div><input name="tanggal" value={formData.tanggal} onChange={handleChange} type="date" className={`w-full bg-slate-700 border ${errors.tanggal ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`} />{errors.tanggal && <p className="text-red-400 text-xs mt-1">{errors.tanggal}</p>}</div>
                <div><input name="lokasi" value={formData.lokasi} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.lokasi ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Lokasi" />{errors.lokasi && <p className="text-red-400 text-xs mt-1">{errors.lokasi}</p>}</div>
                <div className="md:col-span-2"><textarea name="keterangan" value={formData.keterangan} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.keterangan ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Keterangan Usulan" rows={3}></textarea>{errors.keterangan && <p className="text-red-400 text-xs mt-1">{errors.keterangan}</p>}</div>
                <div><select name="status" value={formData.status} onChange={handleChange} disabled={!isAdmin} className="w-full bg-slate-700 border border-slate-600 rounded p-2 text-slate-400 disabled:bg-slate-800"><option value="Ditolak">Ditolak</option> <option value="Diproses">Diproses</option> <option value="Selesai">Selesai</option></select></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-300 mb-2">Foto Usulan</label><div className="flex items-center space-x-4"><div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${fileError ? 'border-red-500' : 'border-slate-600'} border-dashed rounded-md flex-grow`}><div className="space-y-1 text-center"><UploadIcon className="mx-auto h-12 w-12 text-slate-500" /><div className="flex text-sm text-slate-400 justify-center"><label htmlFor="file-upload-usulan" className="relative cursor-pointer bg-slate-700 rounded-md font-medium text-orange-400 hover:text-orange-500 p-1 px-2"><span>Unggah file</span><input id="file-upload-usulan" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/gif" /></label><p className="pl-1 self-center">atau tarik dan lepas</p></div><p className="text-xs text-slate-500">PNG, JPG, GIF hingga 5MB</p></div></div>{imagePreview && <img src={imagePreview} alt="Preview" className="w-32 h-24 object-cover rounded-md" />}</div>{fileError && <p className="text-red-400 text-xs mt-1">{fileError}</p>}</div>
                <div className="md:col-span-2 flex justify-end space-x-2"><button type="button" onClick={handleCancel} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Batal</button><button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-blue-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button></div>
            </form>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400 whitespace-nowrap">
          <thead className="text-xs text-slate-300 uppercase bg-slate-700/50"><tr><th className="px-4 py-3">No</th><th className="px-4 py-3">Foto</th><th className="px-4 py-3">Judul</th><th className="px-4 py-3">Pengusul</th><th className="px-4 py-3">JK</th><th className="px-4 py-3">No HP</th><th className="px-4 py-3">Tanggal</th><th className="px-4 py-3">Lokasi</th><th className="px-4 py-3">Keterangan</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Aksi</th></tr></thead>
          <tbody>
            {dataToShow.map((item, index) => (
              <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-800">
                <td className="px-4 py-4 align-top">{index + 1}</td><td className="px-4 py-4"><img src={item.foto} alt={item.judul} className="w-24 h-16 object-cover rounded-md" /></td>
                <td className="px-4 py-4 align-top font-medium text-white">{item.judul}</td><td className="px-4 py-4 align-top">{item.nama}</td><td className="px-4 py-4 align-top">{item.jk}</td>
                <td className="px-4 py-4 align-top">{item.noHp}</td><td className="px-4 py-4 align-top">{new Date(item.tanggal).toLocaleDateString('id-ID')}</td><td className="px-4 py-4 align-top">{item.lokasi}</td>
                <td className="px-4 py-4 align-top whitespace-normal max-w-xs">{item.keterangan}</td>
                <td className="px-4 py-4 align-top"><span className={`px-2 py-1 text-xs font-medium rounded-full ${item.status === 'Selesai' ? 'bg-green-900 text-green-300' : item.status === 'Diproses' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'}`}>{item.status}</span></td>
                <td className="px-4 py-4 align-top"><div className="flex space-x-2"><button onClick={() => handlePrint(item)} className="p-1 text-green-400 hover:text-green-300"><PrinterIcon className="w-4 h-4" /></button>
                {(isAdmin || user.name === item.nama) && <>
                    <button onClick={() => handleEdit(item)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-1 text-red-400 hover:text-red-300"><TrashIcon className="w-4 h-4" /></button>
                </>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsulanWarga;
