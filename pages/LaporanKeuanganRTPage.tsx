
import React, { useState } from 'react';
import SubMenu from '../components/SubMenu';
import TransaksiWarga from '../components/keuangan/TransaksiWarga';
import RekapKasRT from '../components/keuangan/RekapKasRT';
import { Transaksi } from '../types';

const subMenuItems = [
  'Transaksi Warga',
  'Rekap Kas RT',
];

interface LaporanKeuanganRTPageProps {
  isAdmin: boolean;
  data: Transaksi[];
  setData: React.Dispatch<React.SetStateAction<Transaksi[]>>;
}

const LaporanKeuanganRTPage: React.FC<LaporanKeuanganRTPageProps> = ({ isAdmin, data, setData }) => {
  const [activeSubMenu, setActiveSubMenu] = useState(subMenuItems[0]);

  const renderSubContent = () => {
    switch (activeSubMenu) {
      case 'Transaksi Warga':
        return <TransaksiWarga isAdmin={isAdmin} data={data} setData={setData} />;
      case 'Rekap Kas RT':
        return <RekapKasRT isAdmin={isAdmin} data={data} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 lg:p-6">
      <SubMenu items={subMenuItems} activeItem={activeSubMenu} setActiveItem={setActiveSubMenu} />
      {renderSubContent()}
    </div>
  );
};

export default LaporanKeuanganRTPage;
