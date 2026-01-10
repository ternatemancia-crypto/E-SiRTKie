
import React, { useState } from 'react';
import SubMenu from '../components/SubMenu';
import WilayahRT from '../components/profil/WilayahRT';
import VisiMisi from '../components/profil/VisiMisi';
import DataPengurus from '../components/profil/DataPengurus';
import KontakDarurat from '../components/profil/KontakDarurat';
import PemetaanRumah from '../components/profil/PemetaanRumah';
import { Wilayah, VisiMisi as VisiMisiType, Pengurus, KontakDarurat as KontakDaruratType, Peta } from '../types';

const subMenuItems = [
  'Wilayah RT',
  'Visi & Misi RT',
  'Data Pengurus RT',
  'Kontak Darurat',
  'Pemetaan Rumah Warga',
];

interface ProfilPengurusPageProps {
  isAdmin: boolean;
  wilayahData: Wilayah[];
  setWilayahData: React.Dispatch<React.SetStateAction<Wilayah[]>>;
  visiMisiData: VisiMisiType;
  setVisiMisiData: React.Dispatch<React.SetStateAction<VisiMisiType>>;
  pengurusData: Pengurus[];
  setPengurusData: React.Dispatch<React.SetStateAction<Pengurus[]>>;
  kontakDaruratData: KontakDaruratType[];
  setKontakDaruratData: React.Dispatch<React.SetStateAction<KontakDaruratType[]>>;
  petaData: Peta[];
  setPetaData: React.Dispatch<React.SetStateAction<Peta[]>>;
}

const ProfilPengurusPage: React.FC<ProfilPengurusPageProps> = (props) => {
  const [activeSubMenu, setActiveSubMenu] = useState(subMenuItems[0]);

  const renderSubContent = () => {
    switch (activeSubMenu) {
      case 'Wilayah RT':
        return <WilayahRT isAdmin={props.isAdmin} data={props.wilayahData} setData={props.setWilayahData} />;
      case 'Visi & Misi RT':
        return <VisiMisi isAdmin={props.isAdmin} data={props.visiMisiData} setData={props.setVisiMisiData} />;
      case 'Data Pengurus RT':
        return <DataPengurus isAdmin={props.isAdmin} data={props.pengurusData} setData={props.setPengurusData} />;
      case 'Kontak Darurat':
        return <KontakDarurat isAdmin={props.isAdmin} data={props.kontakDaruratData} setData={props.setKontakDaruratData} />;
      case 'Pemetaan Rumah Warga':
        return <PemetaanRumah isAdmin={props.isAdmin} data={props.petaData} setData={props.setPetaData} />;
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

export default ProfilPengurusPage;
