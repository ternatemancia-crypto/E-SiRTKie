
import React, { useState, useEffect } from 'react';
import { Peta } from '../../types';
import { postData } from '../../services/googleSheetService';

interface PemetaanRumahProps {
    isAdmin: boolean;
    data: Peta[];
    setData: React.Dispatch<React.SetStateAction<Peta[]>>;
}

const PemetaanRumah: React.FC<PemetaanRumahProps> = ({ isAdmin, data, setData }) => {
    const defaultUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31919.49255653847!2d127.36725227910156!3d0.7960309999999958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x329cb1595ee32ebd%3A0xb5b643c34d85685b!2sGamalama%2C%2Kec.%20Ternate%20Tengah%2C%20Kota%20Ternate%2C%20Maluku%20Utara%2C%20Indonesia!5e0!3m2!1sen!2sid!4v1701180860334!5m2!1sen!2sid";
    
    const mapEntry = data.length > 0 ? data[0] : { id: 'PETA1', url: defaultUrl };
    
    const [mapUrl, setMapUrl] = useState(mapEntry.url);
    const [tempUrl, setTempUrl] = useState(mapUrl);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const urlFromData = data.length > 0 ? data[0].url : defaultUrl;
        setMapUrl(urlFromData);
        setTempUrl(urlFromData);
    }, [data]);

    const handleSaveUrl = async () => {
        setIsSubmitting(true);
        try {
            // Assumes a single entry in the 'Peta' sheet with id 'PETA1'
            const result = await postData({
                action: 'updateData',
                sheet: 'Peta',
                rowId: mapEntry.id,
                data: { url: tempUrl }
            });

            if (result.success) {
                setMapUrl(tempUrl);
                setData([{ id: mapEntry.id, url: tempUrl }]);
                alert('URL Peta berhasil diperbarui!');
            } else {
                alert(`Gagal menyimpan: ${result.message}. Pastikan sheet 'Peta' ada dan memiliki baris dengan id 'PETA1'.`);
            }
        } catch (error) {
            alert('Terjadi kesalahan koneksi.');
        } finally {
            setIsSubmitting(false);
        }
    };

  return (
    <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
        <h3 className="text-lg font-semibold text-white mb-4">Pemetaan Rumah Warga</h3>
        <div className="space-y-4">
            {isAdmin && (
                <div>
                    <label htmlFor="mapUrl" className="block text-sm font-medium text-slate-300 mb-2">URL Google Maps (Embed)</label>
                    <div className="flex space-x-2">
                        <input id="mapUrl" type="text" className="appearance-none block w-full px-3 py-2 border border-slate-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm bg-slate-700 text-white" value={tempUrl} onChange={(e) => setTempUrl(e.target.value)} />
                        <button onClick={handleSaveUrl} disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex-shrink-0 disabled:bg-orange-400">{isSubmitting ? '...' : 'Simpan'}</button>
                    </div>
                </div>
            )}
            
            <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden border-2 border-slate-700">
                <iframe src={mapUrl} width="100%" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Pemetaan Rumah Warga"></iframe>
            </div>
        </div>
    </div>
  );
};

export default PemetaanRumah;
