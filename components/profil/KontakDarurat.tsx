
import React, { useState, useEffect } from 'react';
import { PencilIcon, PlusIcon, TrashIcon } from '../icons';
import { KontakDarurat as KontakDaruratType } from '../../types';
import { postData } from '../../services/googleSheetService';

interface KontakDaruratProps {
    isAdmin: boolean;
    data: KontakDaruratType[];
    setData: React.Dispatch<React.SetStateAction<KontakDaruratType[]>>;
}

const initialFormState: Omit<KontakDaruratType, 'id'> = {
    nama: '',
    noHp: '',
};

type FormData = typeof initialFormState;
type FormErrors = Partial<Record<keyof FormData, string>>;

const KontakDarurat: React.FC<KontakDaruratProps> = ({ isAdmin, data: kontakData, setData: setKontakData }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<KontakDaruratType | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (showForm) {
            setFormData(editData ? { nama: editData.nama, noHp: editData.noHp } : initialFormState);
        }
    }, [showForm, editData]);

    const handleEdit = (item: KontakDaruratType) => { setEditData(item); setShowForm(true); setErrors({}); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); setErrors({}); }
    const handleCancel = () => { setShowForm(false); setEditData(null); setErrors({}); }

    const handleDelete = async (id: string) => {
        if (window.confirm('Hapus kontak ini?')) {
            const result = await postData({ action: 'deleteData', sheet: 'KontakDarurat', rowId: id });
            if (result.success) {
                setKontakData(prev => prev.filter(item => item.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        }
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    
    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        if (!formData.nama.trim()) newErrors.nama = 'Field ini wajib diisi';
        if (!formData.noHp.trim()) newErrors.noHp = 'Field ini wajib diisi';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            setIsSubmitting(true);
            try {
                if (editData) {
                    const result = await postData({ action: 'updateData', sheet: 'KontakDarurat', rowId: editData.id, data: formData });
                    if (result.success) {
                        setKontakData(kontakData.map(k => k.id === editData.id ? result.data : k));
                        handleCancel();
                    } else {
                        alert(`Gagal menyimpan: ${result.message}`);
                    }
                } else {
                    const result = await postData({ action: 'addData', sheet: 'KontakDarurat', data: formData });
                    if (result.success) {
                        setKontakData([...kontakData, result.data]);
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
        <h3 className="text-lg font-semibold text-white">Kontak Darurat</h3>
        {isAdmin && (
            <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Tutup Form' : 'Tambah Kontak'}</button>
        )}
      </div>

      {isAdmin && showForm && (
         <div className="mb-6 p-4 bg-slate-700/50 rounded-lg">
            <h4 className="text-md font-semibold text-white mb-4">{editData ? 'Edit Kontak' : 'Tambah Kontak Baru'}</h4>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <input name="nama" value={formData.nama} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.nama ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Nama Kontak" />
                <input name="noHp" value={formData.noHp} onChange={handleChange} className={`w-full bg-slate-700 border ${errors.noHp ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Nomor HP / Telepon" />
                <div className="flex justify-end space-x-2 pt-2">
                    <button type="button" onClick={handleCancel} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Batal</button>
                    <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-blue-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button>
                </div>
            </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-400 uppercase bg-slate-700/50"><tr><th className="px-6 py-3">Nama Kontak</th><th className="px-6 py-3">Nomor</th>{isAdmin && <th className="px-6 py-3">Aksi</th>}</tr></thead>
          <tbody>
            {kontakData.map((item) => (
              <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-800">
                <td className="px-6 py-4 font-medium text-white">{item.nama}</td><td className="px-6 py-4">{item.noHp}</td>
                {isAdmin && (<td className="px-6 py-4"><div className="flex space-x-2"><button onClick={() => handleEdit(item)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button><button onClick={() => handleDelete(item.id)} className="p-1 text-red-400 hover:text-red-300"><TrashIcon className="w-4 h-4" /></button></div></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default KontakDarurat;
