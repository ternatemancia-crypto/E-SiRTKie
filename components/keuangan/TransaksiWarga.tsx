
import React, { useState, useEffect, useMemo } from 'react';
import { PencilIcon, PlusIcon, TrashIcon, PrinterIcon } from '../icons';
import { Transaksi } from '../../types';
import { postData } from '../../services/googleSheetService';

const initialFormState = {
    jenis: 'Pemasukan' as 'Pemasukan' | 'Pengeluaran',
    tanggal: '',
    jumlah: '',
    namaWarga: '',
    kategori: '',
    statusPembayaran: 'Lunas',
    keterangan: '',
    fotoBukti: null as File | null,
};

type FormData = typeof initialFormState;
type FormErrors = Partial<Record<keyof Omit<FormData, 'fotoBukti'>, string>>;

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

interface TransaksiWargaProps {
    isAdmin: boolean;
    data: Transaksi[];
    setData: React.Dispatch<React.SetStateAction<Transaksi[]>>;
}

const TransaksiWarga: React.FC<TransaksiWargaProps> = ({ isAdmin, data: transactions, setData: setTransactions }) => {
    const [showForm, setShowForm] = useState(false);
    const [editData, setEditData] = useState<Transaksi | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (showForm) {
            if (editData) {
                const { id, fotoBukti, ...rest } = editData;
                setFormData({ ...rest, jumlah: String(rest.jumlah), fotoBukti: null });
                setImagePreview(fotoBukti);
            } else {
                setFormData(initialFormState);
                setImagePreview(null);
            }
            setErrors({});
        }
    }, [showForm, editData]);

    const handleCancel = () => { setShowForm(false); setEditData(null); };
    const handleAddNew = () => { setEditData(null); setShowForm(true); };
    const handleEdit = (item: Transaksi) => { setEditData(item); setShowForm(true); };
    
    const handleDelete = async (id: string) => { 
        if (window.confirm('Hapus data transaksi ini secara permanen?')) {
            const result = await postData({ action: 'deleteData', sheet: 'Keuangan', rowId: id });
            if (result.success) {
                setTransactions(prev => prev.filter(t => t.id !== result.deletedId));
            } else {
                alert(`Gagal menghapus: ${result.message}`);
            }
        } 
    };
    
    const handlePrint = (item: Transaksi) => {
        const printContent = `
            <html>
                <head>
                    <title>Bukti Transaksi - ${item.kategori}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: 'Plus Jakarta Sans', sans-serif; padding: 2.5rem; color: #0f172a; }
                        .header { text-align: center; border-bottom: 3px double #e2e8f0; padding-bottom: 1.5rem; margin-bottom: 2rem; }
                        .content-grid { display: grid; grid-template-columns: 180px 1fr; gap: 0.75rem; margin-top: 1.5rem; font-size: 1rem; }
                        .label { font-weight: 700; color: #64748b; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.1em; }
                        .total { margin-top: 3rem; padding: 1.5rem; background: #f8fafc; border-radius: 1rem; display: flex; justify-content: space-between; font-size: 1.5rem; font-weight: 900; color: #1e293b; border: 1px solid #e2e8f0; }
                        .footer { text-align: center; margin-top: 4rem; padding-top: 1.5rem; border-top: 1px solid #e2e8f0; font-size: 0.75rem; color: #94a3b8; letter-spacing: 0.05em; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1 class="text-3xl font-black text-orange-600">SiRTKie</h1>
                        <p class="text-sm font-bold text-slate-500 uppercase tracking-widest">Sistem Informasi RT Kieraha</p>
                    </div>
                    <h2 class="text-xl font-black text-slate-900 mb-6 uppercase tracking-tight">Bukti ${item.jenis}</h2>
                    <div class="content-grid">
                        <div class="label">Tanggal Transaksi</div><div>: ${new Date(item.tanggal).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        <div class="label">Kategori / Pos</div><div>: ${item.kategori}</div>
                        <div class="label">Nama / Keterangan</div><div>: ${item.namaWarga || item.keterangan || '-'}</div>
                        <div class="label">Status</div><div>: <span style="font-weight:bold; color:#16a34a">${item.statusPembayaran || 'Lunas'}</span></div>
                        <div class="label">Uraian Tambahan</div><div>: ${item.keterangan || '-'}</div>
                    </div>
                    <div class="total"><span>TOTAL NOMINAL</span><span>${formatCurrency(item.jumlah)}</span></div>
                    <div class="footer">Dokumen ini dihasilkan secara otomatis oleh SiRTKie pada ${new Date().toLocaleString('id-ID')}</div>
                </body>
            </html>
        `;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(printContent);
            printWindow.document.close();
            printWindow.onload = () => { printWindow.focus(); printWindow.print(); printWindow.close(); };
        }
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        const newErrors: FormErrors = {};
        if (!formData.tanggal) newErrors.tanggal = 'Wajib diisi';
        if (!formData.jumlah) newErrors.jumlah = 'Wajib diisi';
        if (!formData.kategori.trim()) newErrors.kategori = 'Wajib diisi';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            setIsSubmitting(true);
            const submissionData = {
                ...formData,
                jumlah: Number(formData.jumlah),
                fotoBukti: imagePreview || editData?.fotoBukti || '',
            };
            const { fotoBukti, ...dataToSubmit } = submissionData;
            try {
                if (editData) {
                    const result = await postData({ action: 'updateData', sheet: 'Keuangan', rowId: editData.id, data: dataToSubmit });
                    if (result.success) {
                        setTransactions(transactions.map(t => t.id === editData.id ? result.data : t));
                        handleCancel();
                    }
                } else {
                    const result = await postData({ action: 'addData', sheet: 'Keuangan', data: dataToSubmit });
                     if (result.success) {
                        setTransactions([...transactions, result.data]);
                        handleCancel();
                    }
                }
            } catch (error) {
                alert('Gagal menyimpan data.');
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    const { pemasukan, pengeluaran, totalPemasukan, totalPengeluaran } = useMemo(() => {
        const pemasukan = transactions.filter(t => t.jenis === 'Pemasukan');
        const pengeluaran = transactions.filter(t => t.jenis === 'Pengeluaran');
        const totalPemasukan = pemasukan.reduce((sum, t) => sum + Number(t.jumlah), 0);
        const totalPengeluaran = pengeluaran.reduce((sum, t) => sum + Number(t.jumlah), 0);
        return { pemasukan, pengeluaran, totalPemasukan, totalPengeluaran };
    }, [transactions]);

    return (
    <div className="space-y-4">
    {isAdmin && (
        <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{showForm ? (editData ? 'Edit Data Transaksi' : 'Input Transaksi Baru') : 'Input Keuangan'}</h3>
            <button onClick={() => showForm ? handleCancel() : handleAddNew()} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-1.5 px-3 rounded-xl text-[9px] uppercase tracking-widest transition-all">
              {showForm ? 'Batal' : <div className="flex items-center"><PlusIcon className="w-3.5 h-3.5 mr-1" /> Tambah</div>}
            </button>
          </div>
          {showForm && (
             <form onSubmit={handleSubmit} className="space-y-3 text-[11px]">
                <div className="flex space-x-4 bg-slate-900/40 p-2.5 rounded-xl border border-slate-700/50">
                    {['Pemasukan', 'Pengeluaran'].map((j) => (
                        <label key={j} className="flex items-center cursor-pointer group">
                            <input type="radio" name="jenis" value={j} checked={formData.jenis === j} onChange={handleChange} className="w-3.5 h-3.5 text-orange-600 focus:ring-0 bg-slate-700 border-slate-600" />
                            <span className={`ml-2 font-bold uppercase tracking-tighter ${formData.jenis === j ? 'text-white' : 'text-slate-500'}`}>{j}</span>
                        </label>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase mb-1 ml-1">Tanggal</label>
                        <input name="tanggal" value={formData.tanggal} onChange={handleChange} type="date" className="w-full bg-slate-700 border border-slate-600 rounded-xl p-2.5 text-slate-200 focus:border-orange-500 transition-all" />
                    </div>
                    <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase mb-1 ml-1">Jumlah (Rp)</label>
                        <input name="jumlah" value={formData.jumlah} onChange={handleChange} type="number" className="w-full bg-slate-700 border border-slate-600 rounded-xl p-2.5 text-slate-200 focus:border-orange-500 transition-all" placeholder="Nominal" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {formData.jenis === 'Pemasukan' && (
                        <div>
                            <label className="block text-[8px] font-black text-slate-500 uppercase mb-1 ml-1">Nama Warga</label>
                            <input name="namaWarga" value={formData.namaWarga} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-2.5 text-slate-200 focus:border-orange-500 transition-all" placeholder="Nama Lengkap" />
                        </div>
                    )}
                    <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase mb-1 ml-1">Kategori</label>
                        <input name="kategori" value={formData.kategori} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-2.5 text-slate-200 focus:border-orange-500 transition-all" placeholder="Misal: Iuran Bulanan" />
                    </div>
                </div>
                <div>
                    <label className="block text-[8px] font-black text-slate-500 uppercase mb-1 ml-1">Uraian / Keterangan</label>
                    <textarea name="keterangan" value={formData.keterangan} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-2.5 text-slate-200 focus:border-orange-500 transition-all" placeholder="Penjelasan singkat transaksi..." rows={2}></textarea>
                </div>
                <div className="flex justify-end pt-2">
                    <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 px-8 rounded-xl uppercase tracking-widest text-[10px] shadow-lg shadow-blue-900/40 active:scale-95 transition-all">
                        {isSubmitting ? 'Proses...' : (editData ? 'Update Data' : 'Simpan Transaksi')}
                    </button>
                </div>
             </form>
          )}
        </div>
    )}

    {/* Tabel Pemasukan - Full Information */}
    <div className="bg-white p-4 sm:p-6 rounded-[2rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="flex items-center justify-between mb-4">
            <div>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Daftar Pemasukan</h3>
                <p className="text-[9px] text-green-600 font-bold uppercase tracking-tight">Data Kas Masuk RT</p>
            </div>
            <div className="bg-green-50 px-3 py-1 rounded-full border border-green-100">
                <span className="text-[10px] font-black text-green-600 tracking-tighter">{formatCurrency(totalPemasukan)}</span>
            </div>
        </div>
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4">
            <table className="w-full text-left whitespace-nowrap border-separate border-spacing-y-2">
                <thead className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                    <tr>
                        <th className="px-4 py-2 bg-slate-50/50 rounded-l-xl">Tgl</th>
                        <th className="px-4 py-2 bg-slate-50/50">Nama Warga</th>
                        <th className="px-4 py-2 bg-slate-50/50">Kategori</th>
                        <th className="px-4 py-2 bg-slate-50/50">Keterangan</th>
                        <th className="px-4 py-2 bg-slate-50/50">Status</th>
                        <th className="px-4 py-2 bg-slate-50/50 text-right">Jumlah</th>
                        <th className="px-4 py-2 bg-slate-50/50 text-center rounded-r-xl">Aksi</th>
                    </tr>
                </thead>
                <tbody className="text-[11px]">
                    {pemasukan.map(t => (
                        <tr key={t.id} className="group hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-slate-500 font-medium border-b border-slate-100 group-last:border-0">{new Date(t.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit'})}</td>
                            <td className="px-4 py-3 text-slate-900 font-bold border-b border-slate-100 group-last:border-0">{t.namaWarga}</td>
                            <td className="px-4 py-3 text-slate-600 border-b border-slate-100 group-last:border-0">{t.kategori}</td>
                            <td className="px-4 py-3 text-slate-400 max-w-[150px] truncate border-b border-slate-100 group-last:border-0" title={t.keterangan}>{t.keterangan || '-'}</td>
                            <td className="px-4 py-3 border-b border-slate-100 group-last:border-0">
                                <span className="text-[9px] font-black bg-green-100 text-green-700 px-2 py-0.5 rounded-lg border border-green-200 uppercase tracking-tighter">LUNAS</span>
                            </td>
                            <td className="px-4 py-3 text-right text-green-600 font-black tracking-tighter border-b border-slate-100 group-last:border-0">{formatCurrency(t.jumlah)}</td>
                            <td className="px-4 py-3 border-b border-slate-100 group-last:border-0">
                                <div className="flex justify-center items-center space-x-2">
                                    <button onClick={() => handlePrint(t)} title="Cetak Bukti" className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"><PrinterIcon className="w-4 h-4" /></button>
                                    {isAdmin && (
                                        <>
                                            <button onClick={() => handleEdit(t)} title="Ubah Data" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><PencilIcon className="w-4 h-4" /></button>
                                            <button onClick={() => handleDelete(t.id)} title="Hapus Data" className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><TrashIcon className="w-4 h-4" /></button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>

    {/* Tabel Pengeluaran - Full Information */}
    <div className="bg-white p-4 sm:p-6 rounded-[2rem] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="flex items-center justify-between mb-4">
            <div>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Daftar Pengeluaran</h3>
                <p className="text-[9px] text-red-600 font-bold uppercase tracking-tight">Data Kas Keluar RT</p>
            </div>
            <div className="bg-red-50 px-3 py-1 rounded-full border border-red-100">
                <span className="text-[10px] font-black text-red-600 tracking-tighter">{formatCurrency(totalPengeluaran)}</span>
            </div>
        </div>
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4">
            <table className="w-full text-left whitespace-nowrap border-separate border-spacing-y-2">
                <thead className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                    <tr>
                        <th className="px-4 py-2 bg-slate-50/50 rounded-l-xl">Tgl</th>
                        <th className="px-4 py-2 bg-slate-50/50">Kategori</th>
                        <th className="px-4 py-2 bg-slate-50/50">Keterangan</th>
                        <th className="px-4 py-2 bg-slate-50/50">Status</th>
                        <th className="px-4 py-2 bg-slate-50/50 text-right">Jumlah</th>
                        <th className="px-4 py-2 bg-slate-50/50 text-center rounded-r-xl">Aksi</th>
                    </tr>
                </thead>
                <tbody className="text-[11px]">
                    {pengeluaran.map(t => (
                        <tr key={t.id} className="group hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-slate-500 font-medium border-b border-slate-100 group-last:border-0">{new Date(t.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit'})}</td>
                            <td className="px-4 py-3 text-slate-900 font-bold border-b border-slate-100 group-last:border-0">{t.kategori}</td>
                            <td className="px-4 py-3 text-slate-400 max-w-[180px] truncate border-b border-slate-100 group-last:border-0" title={t.keterangan}>{t.keterangan || '-'}</td>
                            <td className="px-4 py-3 border-b border-slate-100 group-last:border-0">
                                <span className="text-[9px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded-lg border border-blue-200 uppercase tracking-tighter">TERBAYAR</span>
                            </td>
                            <td className="px-4 py-3 text-right text-red-600 font-black tracking-tighter border-b border-slate-100 group-last:border-0">{formatCurrency(t.jumlah)}</td>
                            <td className="px-4 py-3 border-b border-slate-100 group-last:border-0">
                                <div className="flex justify-center items-center space-x-2">
                                    <button onClick={() => handlePrint(t)} title="Cetak Bukti" className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"><PrinterIcon className="w-4 h-4" /></button>
                                    {isAdmin && (
                                        <>
                                            <button onClick={() => handleEdit(t)} title="Ubah Data" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><PencilIcon className="w-4 h-4" /></button>
                                            <button onClick={() => handleDelete(t.id)} title="Hapus Data" className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><TrashIcon className="w-4 h-4" /></button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>

    {/* Saldo Akhir - Floating Style */}
    <div className="bg-[#0f172a] p-5 rounded-[2rem] shadow-2xl shadow-slate-900/20 flex justify-between items-center border border-slate-700/30">
        <div className="flex items-center">
            <div className="w-10 h-10 rounded-2xl bg-orange-600 flex items-center justify-center mr-4 shadow-lg shadow-orange-600/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0 1 18 0z" />
                </svg>
            </div>
            <div>
                <h3 className="text-[8px] font-black text-slate-500 uppercase tracking-[0.25em] mb-0.5">Total Saldo Kas RT</h3>
                <p className="text-[10px] text-white font-bold uppercase tracking-tight">Saldo Kas Aktif Saat Ini</p>
            </div>
        </div>
        <p className="text-2xl font-black text-white tracking-tighter">{formatCurrency(totalPemasukan - totalPengeluaran)}</p>
    </div>
    </div>
    );
};
export default TransaksiWarga;
