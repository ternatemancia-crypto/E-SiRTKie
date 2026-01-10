
import React, { useState } from 'react';
import SubMenu from '../components/SubMenu';
import Kegiatan from '../components/informasi/Kegiatan';
import UsulanWarga from '../components/informasi/UsulanWarga';
import Pengaduan from '../components/informasi/Pengaduan';
import { Kegiatan as KegiatanType, Usulan, Pengaduan as PengaduanType, User } from '../types';

const subMenuItems = [
  'Kegiatan',
  'Usulan Warga',
  'Pengaduan',
];

interface InformasiPageProps {
  kegiatanData: KegiatanType[];
  setKegiatanData: React.Dispatch<React.SetStateAction<KegiatanType[]>>;
  usulanData: Usulan[];
  setUsulanData: React.Dispatch<React.SetStateAction<Usulan[]>>;
  pengaduanData: PengaduanType[];
  setPengaduanData: React.Dispatch<React.SetStateAction<PengaduanType[]>>;
  user: User;
}

const InformasiPage: React.FC<InformasiPageProps> = (props) => {
  const [activeSubMenu, setActiveSubMenu] = useState(subMenuItems[0]);
  const { user, ...rest } = props;

  const renderSubContent = () => {
    switch (activeSubMenu) {
      case 'Kegiatan':
        return <Kegiatan data={rest.kegiatanData} setData={rest.setKegiatanData} isAdmin={user.role === 'RT'} />;
      case 'Usulan Warga':
        return <UsulanWarga data={rest.usulanData} setData={rest.setUsulanData} user={user} />;
      case 'Pengaduan':
        return <Pengaduan data={rest.pengaduanData} setData={rest.setPengaduanData} user={user} />;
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

export default InformasiPage;
