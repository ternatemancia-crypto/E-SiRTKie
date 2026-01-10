
import React, { useState, useEffect } from 'react';
import SubMenu from '../components/SubMenu';
import ManajemenAkun from '../components/pengaturan/ManajemenAkun';
import HakAkses from '../components/pengaturan/HakAkses';
import { User } from '../types';
import { UserAccount } from '../hooks/useAuth';
import { getData } from '../services/googleSheetService';

interface PengaturanPageProps {
  currentUser: User;
  changePassword: (userId: string, oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  addUser: (newUser: Omit<UserAccount, 'id'>) => Promise<{ success: boolean; message: string }>;
  updateUser: (userId: string, updatedData: Partial<UserAccount>) => Promise<{ success: boolean; message: string }>;
  deleteUser: (userId: string) => Promise<{ success: boolean; message: string }>;
}

const subMenuItems = [
  'Manajemen Akun',
  'Hak Akses',
];

const PengaturanPage: React.FC<PengaturanPageProps> = (props) => {
  const [activeSubMenu, setActiveSubMenu] = useState(subMenuItems[0]);
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserAccounts = async () => {
    setIsLoading(true);
    try {
      const users = await getData('Akun');
      setUserAccounts(users);
    } catch (error) {
      console.error("Failed to fetch user accounts", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAccounts();
  }, []);

  const renderSubContent = () => {
    if (isLoading) return <div>Memuat data akun...</div>;

    switch (activeSubMenu) {
      case 'Manajemen Akun':
        return <ManajemenAkun 
                  users={userAccounts}
                  setUsers={setUserAccounts}
                  currentUser={props.currentUser}
                  changePassword={props.changePassword}
                  addUser={props.addUser}
                  updateUser={props.updateUser}
                  deleteUser={props.deleteUser}
                />;
      case 'Hak Akses':
        return <HakAkses />;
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

export default PengaturanPage;