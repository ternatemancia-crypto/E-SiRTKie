
import React, { useMemo } from 'react';
import { PrinterIcon } from '../icons';
import { Transaksi } from '../../types';

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

interface RekapKasRTProps {
    isAdmin: boolean;
    data: Transaksi[];
}

const RekapKasRT: React.FC<RekapKasRTProps> = ({ isAdmin, data }) => {
    const { rekapData, totalPemasukan, totalPengeluaran } = useMemo(() => {
        const harian: { [key: string]: { pemasukan: number, pengeluaran: number } } = {};
        const bulanan: { [key: string]: { pemasukan: number, pengeluaran: number } } = {};
        const tahunan: { [key: string]: { pemasukan: number, pengeluaran: number } } = {};

        let grandTotalPemasukan = 0;
        let grandTotalPengeluaran = 0;

        data.forEach(t => {
            const tgl = t.tanggal;
            const bln = t.tanggal.substring(0, 7); // YYYY-MM
            const thn = t.tanggal.substring(0, 4); // YYYY

            if (!harian[tgl]) harian[tgl] = { pemasukan: 0, pengeluaran: 0 };
            if (!bulanan[bln]) bulanan[bln] = { pemasukan: 0, pengeluaran: 0 };
            if (!tahunan[thn]) tahunan[thn] = { pemasukan: 0, pengeluaran: 0 };

            const jumlah = Number(t.jumlah);
            if (t.jenis === 'Pemasukan') {
                harian[tgl].pemasukan += jumlah;
                bulanan[bln].pemasukan += jumlah;
                tahunan[thn].pemasukan += jumlah;
                grandTotalPemasukan += jumlah;
            } else {
                harian[tgl].pengeluaran += jumlah;
                bulanan[bln].pengeluaran += jumlah;
                tahunan[thn].pengeluaran += jumlah;
                grandTotalPengeluaran += jumlah;
            }
        });
        
        return { rekapData: { harian, bulanan, tahunan }, totalPemasukan: grandTotalPemasukan, totalPengeluaran: grandTotalPengeluaran };
    }, [data]);

    const handlePrintRekap = () => {
        const { harian, bulanan, tahunan } = rekapData;
        const saldoAkhir = totalPemasukan - totalPengeluaran;

        const createTableRows = (data: { [key: string]: { pemasukan: number, pengeluaran: number } }) => {
            return Object.entries(data)
                .sort((a, b) => b[0].localeCompare(a[0]))
                .map(([periode, total]) => `
                    <tr class="border-b">
                        <td class="px-2 py-2">${periode}</td>
                        <td class="px-2 py-2 text-green-700 font-bold">${formatCurrency(total.pemasukan)}</td>
                        <td class="px-2 py-2 text-red-700 font-bold">${formatCurrency(total.pengeluaran)}</td>
                        <td class="px-2 py-2 font-black">${formatCurrency(total.pemasukan - total.pengeluaran)}</td>
                    </tr>
                `).join('');
        };

        const printContent = `
            <html><head><script src="https://cdn.tailwindcss.com"></script></head>
            <body class="p-8 font-sans">
                <h1 class="text-xl font-bold mb-4">REKAP KAS RT KIERAHA</h1>
                <div class="mb-4">Saldo: <b>${formatCurrency(saldoAkhir)}</b></div>
                <table class="w-full border text-xs">
                    <thead><tr class="bg-gray-100"><th>Periode</th><th>In</th><th>Out</th><th>Sisa</th></tr></thead>
                    <tbody>${createTableRows(bulanan)}</tbody>
                </table>
            </body></html>
        `;
         const printWindow = window.open('', '_blank');
         if (printWindow) { printWindow.document.write(printContent); printWindow.document.close(); }
    };
    
    const renderRekapTable = (data: { [key: string]: { pemasukan: number, pengeluaran: number } }, title: string) => (
        <div className="p-3 bg-slate-700/40 rounded-xl border border-slate-600/50">
          <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</h4>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-[10px] text-left">
              <thead className="text-[8px] text-slate-400 uppercase bg-slate-800/50">
                <tr>
                  <th className="px-1.5 py-2">Periode</th>
                  <th className="px-1.5 py-2 text-right">In</th>
                  <th className="px-1.5 py-2 text-right">Out</th>
                  <th className="px-1.5 py-2 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data).sort((a,b) => b[0].localeCompare(a[0])).map(([periode, total]) => (
                    <tr key={periode} className="border-b border-slate-600/30">
                        <td className="px-1.5 py-2.5 font-bold text-slate-200">{periode}</td>
                        <td className="px-1.5 py-2.5 text-right text-green-400 tracking-tighter">{formatCurrency(total.pemasukan)}</td>
                        <td className="px-1.5 py-2.5 text-right text-red-400 tracking-tighter">{formatCurrency(total.pengeluaran)}</td>
                        <td className="px-1.5 py-2.5 text-right font-black text-white tracking-tighter">{formatCurrency(total.pemasukan - total.pengeluaran)}</td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
    );


  return (
    <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 shadow-sm">
      <div className="flex justify-between items-center mb-5">
        <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Rekapitulasi</h3>
            <p className="text-[9px] text-orange-600 font-bold uppercase tracking-tight">Kondisi Kas RT</p>
        </div>
        <button onClick={handlePrintRekap} className="bg-green-600 hover:bg-green-700 text-white font-bold py-1.5 px-3 rounded-xl text-[9px] transition-all"><PrinterIcon className="w-3.5 h-3.5" /></button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
            {[
                { label: 'In', val: totalPemasukan, cls: 'text-green-400' },
                { label: 'Out', val: totalPengeluaran, cls: 'text-red-400' },
                { label: 'Sisa', val: totalPemasukan - totalPengeluaran, cls: 'text-blue-400' }
            ].map(s => (
                <div key={s.label} className="p-2 rounded-xl bg-slate-900/40 border border-slate-700/50">
                    <p className="text-[8px] font-bold text-slate-500 uppercase mb-0.5">{s.label}</p>
                    <p className={`text-[10px] font-black ${s.cls} tracking-tighter`}>{formatCurrency(s.val)}</p>
                </div>
            ))}
      </div>

      <div className="space-y-3">
        {renderRekapTable(rekapData.bulanan, 'Rekap Bulanan')}
        {renderRekapTable(rekapData.tahunan, 'Rekap Tahunan')}
      </div>
    </div>
  );
};

export default RekapKasRT;
