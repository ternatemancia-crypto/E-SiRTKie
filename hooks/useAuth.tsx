
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { postData } from '../services/googleSheetService';

export type UserAccount = User & { password?: string };

interface AuthContextType {
  user: User | null;
  login: (identifier: string, pass: string) => Promise<void>;
  logout: () => void;
  register: (nik: string, tglLahir: string, pass: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (userId: string, oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  addUser: (newUser: Omit<UserAccount, 'id'>) => Promise<{ success: boolean; message: string }>;
  updateUser: (userId: string, updatedData: Partial<UserAccount>) => Promise<{ success: boolean; message: string }>;
  deleteUser: (userId: string) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (identifier: string, pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postData({
        action: 'login',
        identifier,
        password: pass
      });

      if (response.success) {
        setUser(response.user);
      } else {
        setError(response.message || 'Email/NIK atau password salah.');
      }
    } catch (e) {
      setError('Gagal terhubung ke server.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const register = async (nik: string, tglLahir: string, pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postData({
        action: 'register',
        nik,
        tanggalLahir: tglLahir,
        password: pass
      });
      return response; // { success: boolean, message: string }
    } catch (e) {
      console.error(e);
      return { success: false, message: 'Gagal terhubung ke server.' };
    } finally {
      setLoading(false);
    }
  };
  
  const changePassword = async (userId: string, oldPass: string, newPass: string) => {
    try {
      return await postData({
        action: 'changePassword',
        userId,
        oldPassword: oldPass,
        newPassword: newPass,
      });
    } catch (e) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  };
  
  const addUser = async (newUser: Omit<UserAccount, 'id'>) => {
     try {
      return await postData({
        action: 'addUser',
        sheet: 'Akun',
        data: newUser,
      });
    } catch (e) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  };

  const updateUser = async (userId: string, updatedData: Partial<UserAccount>) => {
    try {
      return await postData({
        action: 'updateUser',
        sheet: 'Akun',
        userId,
        data: updatedData,
      });
    } catch (e) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  };

  const deleteUser = async (userId: string) => {
    if (user?.id === userId) return { success: false, message: 'Tidak dapat menghapus akun sendiri.' };
    try {
      return await postData({
        action: 'deleteUser',
        sheet: 'Akun',
        userId,
      });
    } catch (e) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  };


  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, changePassword, addUser, updateUser, deleteUser, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};