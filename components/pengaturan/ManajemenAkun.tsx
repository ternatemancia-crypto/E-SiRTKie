
import React, { useState } from 'react';
import { PencilIcon, PlusIcon, TrashIcon } from '../icons';
import { User, UserRole } from '../../types';
import { UserAccount } from '../../hooks/useAuth';

interface ManajemenAkunProps {
    users: UserAccount[];
    setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
    currentUser: User;
    changePassword: (userId: string, oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
    addUser: (newUser: Omit<UserAccount, 'id'>) => Promise<{ success: boolean; message: string }>;
    updateUser: (userId: string, updatedData: Partial<UserAccount>) => Promise<{ success: boolean; message: string }>;
    deleteUser: (userId: string) => Promise<{ success: boolean; message: string }>;
}

const initialPasswordState = { oldPassword: '', newPassword: '', confirmPassword: '' };
const initialUserState: Omit<UserAccount, 'id'> = { name: '', role: UserRole.WARGA, nik: '', email: '', password: '' };

const ManajemenAkun: React.FC<ManajemenAkunProps> = ({ users, setUsers, currentUser, changePassword, addUser, updateUser, deleteUser }) => {
    // State for password change form
    const [passwords, setPasswords] = useState(initialPasswordState);
    const [passwordErrors, setPasswordErrors] = useState<Partial<typeof initialPasswordState>>({});
    const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // State for user management modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [currentUserToEdit, setCurrentUserToEdit] = useState<UserAccount | null>(null);
    const [userFormData, setUserFormData] = useState<Omit<UserAccount, 'id'>>(initialUserState);
    const [userFormErrors, setUserFormErrors] = useState<Record<string, string>>({});
    
    // --- Password Change Logic ---
    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswords(prev => ({ ...prev, [name]: value }));
        setPasswordMessage(null);
    }

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMessage(null);
        const { oldPassword, newPassword, confirmPassword } = passwords;
        // Validation logic here
        if (newPassword.length < 8) { setPasswordErrors({ newPassword: 'Password baru minimal 8 karakter.'}); return; }
        if (newPassword !== confirmPassword) { setPasswordErrors({ confirmPassword: 'Konfirmasi password tidak cocok.'}); return; }

        const result = await changePassword(currentUser.id, oldPassword, newPassword);
        setPasswordMessage({ type: result.success ? 'success' : 'error', text: result.message });
        if (result.success) setPasswords(initialPasswordState);
    };

    // --- User Management Logic ---
    const openModal = (mode: 'add' | 'edit', user?: UserAccount) => {
        setModalMode(mode);
        setUserFormErrors({});
        if (mode === 'edit' && user) {
            setCurrentUserToEdit(user);
            setUserFormData({ name: user.name, role: user.role, nik: user.nik, email: user.email, password: '' });
        } else {
            setCurrentUserToEdit(null);
            setUserFormData(initialUserState);
        }
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleUserFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setUserFormData(prev => {
            const newState = { ...prev, [name]: value };
            // Clear nik/email if role changes
            if (name === 'role') {
                newState.nik = '';
                newState.email = '';
            }
            return newState;
        });
    };

    const handleUserFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errors: Record<string, string> = {};
        if (!userFormData.name) errors.name = "Nama wajib diisi.";
        if (userFormData.role === UserRole.RT && !userFormData.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.email = "Format email tidak valid.";
        if (userFormData.role !== UserRole.RT && (!userFormData.nik || !/^\d{16}$/.test(userFormData.nik))) errors.nik = "NIK harus 16 digit angka.";
        if (modalMode === 'add' && (!userFormData.password || userFormData.password.length < 8)) errors.password = "Password baru minimal 8 karakter.";
        if (modalMode === 'edit' && userFormData.password && userFormData.password.length < 8) errors.password = "Password baru minimal 8 karakter.";
        
        setUserFormErrors(errors);
        if (Object.keys(errors).length > 0) return;

        let result;
        if (modalMode === 'add') {
            result = await addUser(userFormData);
            if(result.success) {
                // Optimistically update UI
                setUsers(prev => [...prev, { ...userFormData, id: `new-${Date.now()}` }]);
            }
        } else if (currentUserToEdit) {
            const dataToUpdate = { ...userFormData };
            if (!dataToUpdate.password) delete dataToUpdate.password;
            result = await updateUser(currentUserToEdit.id, dataToUpdate);
            if(result.success) {
                // Optimistically update UI
                setUsers(prev => prev.map(u => u.id === currentUserToEdit.id ? { ...u, ...dataToUpdate } : u));
            }
        }

        if (result?.success) {
            closeModal();
        } else if (result) {
            setUserFormErrors({ general: result.message });
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (window.confirm('Hapus user ini?')) {
            const result = await deleteUser(userId);
            if (result.success) {
                setUsers(prev => prev.filter(u => u.id !== userId));
            } else {
                alert(result.message);
            }
        }
    };

  return (
    <div className="space-y-8">
      {/* Ganti Password */}
      <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
        <h3 className="text-lg font-semibold text-white mb-4">Ganti Password</h3>
        <form onSubmit={handlePasswordSubmit} className="max-w-md space-y-4 text-sm">
            <input name="oldPassword" type="password" value={passwords.oldPassword} onChange={handlePasswordChange} className="w-full bg-slate-700 border border-slate-600 rounded p-2" placeholder="Password Lama" required />
            <input name="newPassword" type="password" value={passwords.newPassword} onChange={handlePasswordChange} className={`w-full bg-slate-700 border ${passwordErrors.newPassword ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Password Baru (min. 8 karakter)" required />
            {passwordErrors.newPassword && <p className="text-red-400 text-xs mt-1">{passwordErrors.newPassword}</p>}
            <input name="confirmPassword" type="password" value={passwords.confirmPassword} onChange={handlePasswordChange} className={`w-full bg-slate-700 border ${passwordErrors.confirmPassword ? 'border-red-500' : 'border-slate-600'} rounded p-2`} placeholder="Konfirmasi Password Baru" required />
            {passwordErrors.confirmPassword && <p className="text-red-400 text-xs mt-1">{passwordErrors.confirmPassword}</p>}
            <div className="flex items-center justify-between pt-2">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Ganti Password</button>
                {passwordMessage && <p className={`text-sm ${passwordMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>{passwordMessage.text}</p>}
            </div>
        </form>
      </div>

      {/* Manajemen User */}
      <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/80">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Manajemen User</h3>
            <button onClick={() => openModal('add')} className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm"><PlusIcon className="w-4 h-4 mr-2" />Tambah User</button>
        </div>
         <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-400">
                <thead className="text-xs text-slate-300 uppercase bg-slate-700/50">
                    <tr><th className="px-6 py-3">Nama</th><th className="px-6 py-3">Hak Akses (Role)</th><th className="px-6 py-3">Aksi</th></tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-800">
                            <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                            <td className="px-6 py-4">{user.role}</td>
                            <td className="px-6 py-4">
                                <div className="flex space-x-2">
                                    <button onClick={() => openModal('edit', user)} className="p-1 text-blue-400 hover:text-blue-300"><PencilIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleDeleteUser(user.id)} className="p-1 text-red-400 hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed" disabled={currentUser.id === user.id}><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

       {/* User Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-lg m-4">
                <h3 className="text-lg font-semibold text-white mb-4">{modalMode === 'add' ? 'Tambah User Baru' : 'Edit User'}</h3>
                <form onSubmit={handleUserFormSubmit} className="space-y-4 text-sm">
                    <div>
                        <label className="block text-slate-300 mb-1">Nama</label>
                        <input name="name" value={userFormData.name} onChange={handleUserFormChange} className={`w-full bg-slate-700 border ${userFormErrors.name ? 'border-red-500':'border-slate-600'} rounded p-2`} />
                        {userFormErrors.name && <p className="text-red-400 text-xs mt-1">{userFormErrors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-slate-300 mb-1">Role</label>
                        <select name="role" value={userFormData.role} onChange={handleUserFormChange} className="w-full bg-slate-700 border border-slate-600 rounded p-2">
                            <option value={UserRole.WARGA}>Warga</option><option value={UserRole.RW}>RW</option><option value={UserRole.RT}>RT (Admin)</option>
                        </select>
                    </div>
                    {userFormData.role === UserRole.RT ? (
                         <div>
                            <label className="block text-slate-300 mb-1">Email</label>
                            <input name="email" type="email" value={userFormData.email} onChange={handleUserFormChange} className={`w-full bg-slate-700 border ${userFormErrors.email ? 'border-red-500':'border-slate-600'} rounded p-2`} />
                            {userFormErrors.email && <p className="text-red-400 text-xs mt-1">{userFormErrors.email}</p>}
                        </div>
                    ) : (
                         <div>
                            <label className="block text-slate-300 mb-1">NIK</label>
                            <input name="nik" value={userFormData.nik} onChange={handleUserFormChange} className={`w-full bg-slate-700 border ${userFormErrors.nik ? 'border-red-500':'border-slate-600'} rounded p-2`} />
                            {userFormErrors.nik && <p className="text-red-400 text-xs mt-1">{userFormErrors.nik}</p>}
                        </div>
                    )}
                    <div>
                        <label className="block text-slate-300 mb-1">Password {modalMode === 'edit' && '(Kosongkan jika tidak diubah)'}</label>
                        <input name="password" type="password" value={userFormData.password} onChange={handleUserFormChange} className={`w-full bg-slate-700 border ${userFormErrors.password ? 'border-red-500':'border-slate-600'} rounded p-2`} />
                        {userFormErrors.password && <p className="text-red-400 text-xs mt-1">{userFormErrors.password}</p>}
                    </div>
                     {userFormErrors.general && <p className="text-red-400 text-sm mt-1 text-center">{userFormErrors.general}</p>}
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={closeModal} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Batal</button>
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default ManajemenAkun;