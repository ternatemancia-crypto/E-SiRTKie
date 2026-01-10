
import React, { useState } from 'react';
import SubMenu from '../components/SubMenu';
import DataWarga from '../components/warga/DataWarga';
import UmkmUsaha from '../components/warga/UmkmUsaha';
import { Warga, Umkm, User } from '../types';

const subMenuItems = [
  'Data Warga',
  'UMKM / Usaha',
];

interface KelolaWargaPageProps {
  wargaData: Warga[];
  setWargaData: React.Dispatch<React.SetStateAction<Warga[]>>;
  umkmData: Umkm[];
  setUmkmData: React.Dispatch<React.SetStateAction<Umkm[]>>;
  user: User;
}

const KelolaWargaPage: React.FC<KelolaWargaPageProps> = ({ wargaData, setWargaData, umkmData, setUmkmData, user }) => {
  const [activeSubMenu, setActiveSubMenu] = useState(subMenuItems[0]);

  const renderSubContent = () => {
    switch (activeSubMenu) {
      case 'Data Warga':
        return <DataWarga data={wargaData} setData={setWargaData} user={user} />;
      case 'UMKM / Usaha':
        return <UmkmUsaha data={umkmData} setData={setUmkmData} user={user} />;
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

export default KelolaWargaPage;
