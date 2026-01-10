
import React, { useState, useEffect } from 'react';
import { PencilIcon, PlusIcon, TrashIcon } from '../icons';
import { Wilayah } from '../../types';
import { postData } from '../../services/googleSheetService';

interface WilayahRTProps {
  isAdmin: boolean;
  data: Wilayah[];
  setData: React.Dispatch<React.SetStateAction<Wilayah[]>>;
}

const initialFormState: Omit<Wilayah, 'id'> = {
    no: '', luas: '', alamat: '', kel: '', kec: '', kab: '', prov: '', batasan: '',
};

type FormData = Omit<Wilayah, 'id'>;
type FormErrors = Partial<Record<keyof FormData, string>>;

const WilayahRT: React.FC<WilayahRTProps> = ({ isAdmin, data: wilayahData, setData: setWilayahData }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Wilayah | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, ...rest } = editData;
                setFormData(rest);
            } else {
                setFormData(initialFormState);
            }
        }
    }, [showForm, editData]);

    const handleEdit = (item: Wilayah) => { setEditData(item); setShowForm(true); setErrors({}); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); setErrors({}); }
    const handleCancel = () => { setShowForm(false); setEditData(null); setErrors({}); }

    const handleDelete = async (id: string) => {
        if (window.confirm('Hapus data wilayah ini?')) {
            const result = await postData({ action: 'deleteData', sheet: 'Wilayah', rowId: id });
            if (result.success) {
                setWilayahData(prev => prev.filter(item => item.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target as { name: keyof FormData; value: string };
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
    }

    const validate = (): boolean => {
        const newErrors: FormErrors = {};
        (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
            if (!formData[key]?.trim()) newErrors[key] = 'Field ini wajib diisi';
        });
        if (!newErrors.no && !/^RT \d{3}$/.test(formData.no)) {
            newErrors.no = 'Format salah. Contoh: RT 001';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            setIsSubmitting(true);
            try {
                if (editData) {
                    const result = await postData({ action: 'updateData', sheet: 'Wilayah', rowId: editData.id, data: formData });
                    if (result.success) {
                        setWilayahData(wilayahData.map(d => d.id === editData.id ? result.data : d));
                        handleCancel();
                    } else {
                        alert(`Gagal menyimpan: ${result.message}`);
                    }
                } else {
                    const result = await postData({ action: 'addData', sheet: 'Wilayah', data: formData });
                    if (result.success) {
                        setWilayahData([...wilayahData, result.data]);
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
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-slate-800">Data Wilayah RT</h3>
        {isAdmin && (
            <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"><PlusIcon className="w-4 h-4 mr-2" />{showForm ? 'Tutup Form' : 'Tambah Data'}</button>
        )}
      </div>

      {isAdmin && showForm && (
         <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <h4 className="text-md font-semibold text-slate-700 mb-4">{editData ? 'Edit Data Wilayah' : 'Tambah Data Wilayah'}</h4>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <input name="no" value={formData.no} onChange={handleChange} className={`w-full bg-white border ${errors.no ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Nomor RT (contoh: RT 001)" />
                <input name="luas" value={formData.luas} onChange={handleChange} className={`w-full bg-white border ${errors.luas ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Luas RT" />
                <input name="kel" value={formData.kel} onChange={handleChange} className={`w-full bg-white border ${errors.kel ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Kelurahan" />
                <input name="kec" value={formData.kec} onChange={handleChange} className={`w-full bg-white border ${errors.kec ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Kecamatan" />
                <input name="kab" value={formData.kab} onChange={handleChange} className={`w-full bg-white border ${errors.kab ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Kab/Kota" />
                <input name="prov" value={formData.prov} onChange={handleChange} className={`w-full bg-white border ${errors.prov ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Provinsi" />
                <div className="md:col-span-2"><textarea name="alamat" value={formData.alamat} onChange={handleChange} className={`w-full bg-white border ${errors.alamat ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Alamat RT" rows={2}></textarea></div>
                <div className="md:col-span-2"><textarea name="batasan" value={formData.batasan} onChange={handleChange} className={`w-full bg-white border ${errors.batasan ? 'border-red-500':'border-gray-300'} rounded p-2 focus:ring-orange-500 focus:border-orange-500`} placeholder="Batasan RT" rows={2}></textarea></div>
                <div className="md:col-span-2 flex justify-end space-x-2 mt-2">
                    <button type="button" onClick={handleCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg">Batal</button>
                    <button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-orange-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button>
                </div>
            </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {wilayahData.map((item) => (
          <div key={item.id} className="bg-white p-5 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-bold text-orange-600">{item.no}</h4>
              {isAdmin && (
                  <div className="flex space-x-2">
                    <button onClick={() => handleEdit(item)} className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="w-4 h-4" /></button>
                  </div>
              )}
            </div>
            <div className="text-sm space-y-2 text-gray-600">
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Alamat</strong>: {item.alamat}</p>
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Luas RT</strong>: {item.luas}</p>
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Kel/Kec</strong>: {`${item.kel}, ${item.kec}`}</p>
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Kab/Kota</strong>: {item.kab}</p>
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Provinsi</strong>: {item.prov}</p>
                <p><strong className="font-medium text-gray-500 w-24 inline-block">Batasan</strong>: {item.batasan}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WilayahRT;
