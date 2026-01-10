
import React, { useState, useEffect } from 'react';
import { PencilIcon } from '../icons';
import { VisiMisi as VisiMisiType } from '../../types';
import { postData } from '../../services/googleSheetService';

interface VisiMisiProps {
    isAdmin: boolean;
    data: VisiMisiType;
    setData: React.Dispatch<React.SetStateAction<VisiMisiType>>;
}

const VisiMisi: React.FC<VisiMisiProps> = ({ isAdmin, data, setData }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempVisi, setTempVisi] = useState(data.visi);
    const [tempMisi, setTempMisi] = useState(data.misi);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setTempVisi(data.visi);
        setTempMisi(data.misi);
    }, [data]);

    const handleEdit = () => { setIsEditing(true); };
    const handleCancel = () => { setIsEditing(false); setTempVisi(data.visi); setTempMisi(data.misi); };

    const handleSave = async () => {
        setIsSubmitting(true);
        try {
            // We assume IDs 'PROFIL1' for visi and 'PROFIL2' for misi are set up in the sheet
            await Promise.all([
                postData({ action: 'updateData', sheet: 'Profil', rowId: 'PROFIL1', data: { nilai: tempVisi } }),
                postData({ action: 'updateData', sheet: 'Profil', rowId: 'PROFIL2', data: { nilai: tempMisi } })
            ]);
            setData({ visi: tempVisi, misi: tempMisi });
            setIsEditing(false);
        } catch (error) {
            alert('Gagal menyimpan Visi & Misi. Pastikan sheet Profil sudah dibuat dengan benar.');
        } finally {
            setIsSubmitting(false);
        }
    };

  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Visi & Misi RT</h3>
            {isAdmin && !isEditing && (
                <button onClick={handleEdit} className="flex items-center bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"><PencilIcon className="w-4 h-4 mr-2" />Edit</button>
            )}
        </div>
        
        {isAdmin && isEditing ? (
            <div className="space-y-6">
                <div>
                    <label htmlFor="visi" className="block text-sm font-medium text-gray-300 mb-2">Visi</label>
                    <textarea id="visi" rows={3} className="appearance-none block w-full px-3 py-2 border border-slate-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm bg-slate-700 text-white" value={tempVisi} onChange={(e) => setTempVisi(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="misi" className="block text-sm font-medium text-gray-300 mb-2">Misi</label>
                    <textarea id="misi" rows={5} className="appearance-none block w-full px-3 py-2 border border-slate-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm bg-slate-700 text-white" value={tempMisi} onChange={(e) => setTempMisi(e.target.value)} />
                </div>
                <div className="flex justify-end space-x-2">
                    <button onClick={handleCancel} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">Batal</button>
                    <button onClick={handleSave} disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-orange-400">{isSubmitting ? 'Menyimpan...' : 'Simpan'}</button>
                </div>
            </div>
        ) : (
             <div className="space-y-6 text-slate-300 text-sm">
                <div>
                    <h4 className="block font-medium text-slate-200 mb-2">Visi</h4>
                    <p className="whitespace-pre-wrap p-3 bg-slate-900/50 rounded-md border border-slate-700">{data.visi}</p>
                </div>
                <div>
                    <h4 className="block font-medium text-slate-200 mb-2">Misi</h4>
                    <p className="whitespace-pre-wrap p-3 bg-slate-900/50 rounded-md border border-slate-700">{data.misi}</p>
                </div>
            </div>
        )}
    </div>
  );
};

export default VisiMisi;
