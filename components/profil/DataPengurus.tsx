
import React, { useState, useEffect } from 'react';
import { PencilIcon, PlusIcon, TrashIcon, UploadIcon } from '../icons';
import { Pengurus } from '../../types';
import { postData } from '../../services/googleSheetService';

interface DataPengurusProps {
    isAdmin: boolean;
    data: Pengurus[];
    setData: React.Dispatch<React.SetStateAction<Pengurus[]>>;
}

const initialFormState: Omit<Pengurus, 'id' | 'foto'> = {
    nama: '', jabatan: '', jk: '', masaJabatan: '', tempatLahir: '', tglLahir: '', noHp: '', alamat: '',
};

type FormData = Omit<Pengurus, 'id'> & { fotoFile: File | null };
type FormErrors = Partial<Record<keyof Omit<FormData, 'foto' | 'fotoFile'>, string>>;

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

const DataPengurus: React.FC<DataPengurusProps> = ({ isAdmin, data: pengurusData, setData: setPengurusData }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Pengurus | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<Pengurus, 'id' | 'foto'>> (initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [fileError, setFileError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, foto, ...rest } = editData;
                setFormData(rest);
                setImagePreview(foto);
            } else {
                setFormData(initialFormState);
                setImagePreview(null);
            }
        }
    }, [showForm, editData]);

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

    const handleEdit = (item: Pengurus) => { setEditData(item); setShowForm(true); setErrors({}); setFileError(null); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); setErrors({}); setFileError(null); }
    const handleCancel = () => { setShowForm(false); setEditData(null); setErrors({}); setFileError(null); }

    const handleDelete = async (id: string) => {
        if (window.confirm('Hapus data pengurus ini?')) {
            const result = await postData({ action: 'deleteData', sheet: 'Pengurus', rowId: id });
            if (result.success) {
                setPengurusData(prev => prev.filter(p => p.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        }
    };
    
    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        const fields: (keyof FormErrors)[] = ['nama', 'jabatan', 'jk', 'masaJabatan', 'tempatLahir', 'tglLahir', 'noHp', 'alamat'];
        fields.forEach(key => { if (!formData[key]) newErrors[key] = 'Field ini wajib diisi'; });
        if (formData.masaJabatan && !/^\d{4}-\d{4}$/.test(formData.masaJabatan)) {
            newErrors.masaJabatan = 'Format harus YYYY-YYYY';
        }
        if (!editData && !imagePreview) setFileError('Foto wajib diunggah.');
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0 && (!editData ? !!imagePreview : true);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            setIsSubmitting(true);
            // NOTE: File upload is not implemented, so we pass the preview URL.
            // In a real app, this would involve uploading the file and getting a URL back.
            const dataToSubmit = { ...formData, foto: imagePreview || editData?.foto || '' };

            try {
                if (editData) {
                    const result = await postData({ action: 'updateData', sheet: 'Pengurus', rowId: editData.id, data: dataToSubmit });
                    if (result.success) {
                        setPengurusData(pengurusData.map(p => p.id === editData.id ? result.data : p));
                        handleCancel();
                    } else {
                        alert(`Gagal menyimpan: ${result.message}`);
                    }
                } else {
                    const result = await postData({ action: 'addData', sheet: 'Pengurus', data: dataToSubmit });
                    if (result.success) {
                        setPengurusData([...pengurusData, result.data]);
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
        <h3 className="text-lg font-semibold text-white">Data Pengurus RT</h3>
        {isAdmin && (
            <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Tutup Form' : 'Tambah Pengurus'}</button>
        )}
      </div>

      {isAdmin && showForm && (
         <div className="mb-6 p-4 bg-slate-700/50 rounded-lg">
            <h4 className="text-md font-semibold text-white mb-4">{editData ? 'Edit Data Pengurus' : 'Tambah Data Pengurus'}</h4>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <input name="nama" value={formData.nama} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.nama ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Nama Lengkap" />
                <input name="jabatan" value={formData.jabatan} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.jabatan ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Jabatan" />
                <select name="jk" value={formData.jk} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.jk ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`}><option value="">Pilih Jenis Kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
                <input name="masaJabatan" value={formData.masaJabatan} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.masaJabatan ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Masa Jabatan (contoh: 2023-2026)" />
                <input name="tempatLahir" value={formData.tempatLahir} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.tempatLahir ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Tempat Lahir" />
                <input name="tglLahir" value={formData.tglLahir} onChange={handleChange} type="date" className={`w-full bg-slate-700 border ${errors.tglLahir ? 'border-red-500' : 'border-slate-600'} rounded p-2 text-slate-400`} />
                <div className="md:col-span-2"><input name="noHp" value={formData.noHp} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.noHp ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="No HP" /></div>
                <div className="md:col-span-2"><textarea name="alamat" value={formData.alamat} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.alamat ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Alamat" rows={2}></textarea></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-300 mb-2">Foto Pengurus</label><div className="flex items-center space-x-4"><div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${fileError ? 'border-red-500' : 'border-slate-600'} border-dashed rounded-md flex-grow`}><div className="space-y-1 text-center"><UploadIcon className="mx-auto h-12 w-12 text-slate-500" /><div className="flex text-sm text-slate-400 justify-center"><label htmlFor="file-upload-pengurus" className="relative cursor-pointer bg-slate-700 rounded-md font-medium text-orange-400 hover:text-orange-500 focus-within:outline-none p-1 px-2"><span>Unggah file</span><input id="file-upload-pengurus" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/gif" /></label><p className="pl-1 self-center">atau tarik dan lepas</p></div><p className="text-xs text-slate-500">PNG, JPG, GIF hingga 5MB</p></div></div>{imagePreview && <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-md" />}</div>{fileError && <p className="text-red-400 text-xs mt-1">{fileError}</p>}</div>
                <div className="md:col-span-2 flex justify-end space-x-2"><button type="button" onClick={handleCancel} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Batal</button><button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-blue-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button></div>
            </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-400 uppercase bg-slate-700/50"><tr><th className="px-6 py-3">Foto</th><th className="px-6 py-3">Nama</th><th className="px-6 py-3">Jabatan</th><th className="px-6 py-3">Tempat/Tgl Lahir</th><th className="px-6 py-3">Alamat</th><th className="px-6 py-3">No HP</th>{isAdmin && <th className="px-6 py-3">Aksi</th>}</tr></thead>
          <tbody>
            {pengurusData.map((item) => (
              <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-800">
                <td className="px-6 py-4"><img className="w-10 h-10 rounded-full object-cover" src={item.foto} alt={item.nama} /></td>
                <td className="px-6 py-4 font-medium text-white">{item.nama}</td><td className="px-6 py-4">{item.jabatan}</td>
                <td className="px-6 py-4">{`${item.tempatLahir}, ${new Date(item.tglLahir).toLocaleDateString('id-ID')}`}</td><td className="px-6 py-4">{item.alamat}</td>
                <td className="px-6 py-4">{item.noHp}</td>
                {isAdmin && (<td className="px-6 py-4"><div className="flex space-x-2"><button onClick={() => handleEdit(item)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button><button onClick={() => handleDelete(item.id)} className="p-1 text-red-400 hover:text-red-300"><TrashIcon className="w-4 h-4" /></button></div></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataPengurus;
