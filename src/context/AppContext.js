import React, { createContext, useContext, useState } from 'react';
import { ORDERS_ENDPOINT, isSupabaseConfigured, getSupabaseHeaders } from '../config/supabase';

export const THEMES = {
  light: {
    mode: 'light',
    bg: '#F8F6F1',
    surface: '#FFFFFF',
    surfaceSoft: '#F1ECE1',
    inputBg: '#FAF8F4',
    text: '#1C2421',
    textMuted: '#64706B',
    primary: '#1E4D40',
    primaryDark: '#14362C',
    accent: '#B58938',
    accentSoft: '#FBF4E4',
    primaryText: '#FFFFFF',
    border: '#E5DFD3',
    danger: '#B91C1C',
    dangerSoft: '#FEF2F2',
    success: '#15803D',
    successSoft: '#F0FDF4',
    warning: '#A16207',
    warningSoft: '#FEFCE8',
  },
  dark: {
    mode: 'dark',
    bg: '#111614',
    surface: '#19211E',
    surfaceSoft: '#222C28',
    inputBg: '#141A18',
    text: '#F3F6F4',
    textMuted: '#9BA8A2',
    primary: '#4FA38B',
    primaryDark: '#78C2AD',
    accent: '#D4A853',
    accentSoft: '#2B2518',
    primaryText: '#0E1512',
    border: '#2B3732',
    danger: '#F87171',
    dangerSoft: '#2D1717',
    success: '#4ADE80',
    successSoft: '#14291D',
    warning: '#FACC15',
    warningSoft: '#2A2512',
  },
};

export const LAUNDRY_BANK_INFO = {
  bankName: 'Bank Mandiri',
  accountNumber: '152-00-9876543-2',
  accountHolder: 'LaundryGo Atelier',
  qrisCode: 'LG-MANDIRI-8821-TRANSFER',
};

export const LAUNDRY_PACKAGES = [
  {
    id: 'pkg-1',
    name: 'Cuci Bersih & Setrika Uap',
    pricePerUnit: 10000,
    unit: 'kg',
    eta: '2 Hari',
    description:
      'Pencucian higienis, pewangi premium tahan lama, dan lipatan setrika uap rapi.',
    imageUri:
      'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'pkg-2',
    name: 'Cuci Bed Cover & Sprei',
    pricePerUnit: 15000,
    unit: 'kg',
    eta: '2–3 Hari',
    description:
      'Perawatan khusus linen tidur, sprei katun, dan selimut agar tetap lembut dan bebas tungau.',
    imageUri:
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'pkg-3',
    name: 'Express 6 Jam',
    pricePerUnit: 18000,
    unit: 'kg',
    eta: '6 Jam Selesai',
    description:
      'Solusi kilat cuci, kering, dan setrika uap prioritas untuk kebutuhan mendesak.',
    imageUri:
      'https://images.unsplash.com/photo-1489274495757-95ddb7c83f87?auto=format&fit=crop&w=900&q=80',
  },
];

const ADMIN_EMAILS = ['admin@laundrygo.com', 'owner@laundrygo.com'];

const INITIAL_ACCOUNTS = [
  {
    id: 1,
    name: 'Pelanggan LaundryGo',
    email: 'test@laundrygo.com',
    password: '123',
    role: 'pelanggan',
    phone: '0812-3456-7890',
    address: 'Jl. Timor Raya No. 24, Kupang',
    bio: 'Pelanggan setia perawatan busana & linen.',
    avatarUri: '',
  },
  {
    id: 7,
    name: 'Manajer Operasional',
    email: 'admin@laundrygo.com',
    password: 'admin123',
    role: 'admin',
    phone: '0811-9988-7766',
    address: 'Outlet Utama LaundryGo',
    bio: 'Pengelola pesanan & status kurir outlet.',
    avatarUri: '',
  },
  {
    id: 8,
    name: 'Owner LaundryGo',
    email: 'owner@laundrygo.com',
    password: 'admin123',
    role: 'admin',
    phone: '0811-5544-3322',
    address: 'Outlet Utama LaundryGo',
    bio: 'Pemilik & pengelola operasional outlet.',
    avatarUri: '',
  },
];

function extractNamePrefixFromEmail(email) {
  const localPart = String(email || '').trim().toLowerCase().split('@')[0] || '';
  return localPart.replace(/[._-]+/g, ' ').trim();
}

function isAdminEmail(email) {
  return ADMIN_EMAILS.includes(String(email || '').trim().toLowerCase());
}

const AuthContext = createContext(null);
const ThemeContext = createContext(null);

export function AppProviders({ children }) {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [user, setUser] = useState(null);
  const [themeMode, setThemeMode] = useState('light');

  const getAccountByEmail = (email) => {
    const clean = String(email || '').trim().toLowerCase();
    return accounts.find((acc) => acc.email.toLowerCase() === clean) || null;
  };

  const resolveRoleByEmail = (email) => {
    const found = getAccountByEmail(email);
    if (found) return found.role;
    return isAdminEmail(email) ? 'admin' : 'pelanggan';
  };

  const findCustomerInSupabase = async (email) => {
    if (!isSupabaseConfigured()) return null;
    const prefix = extractNamePrefixFromEmail(email);
    if (!prefix) return null;

    try {
      const url = `${ORDERS_ENDPOINT}?select=id,nama_pelanggan&nama_pelanggan=ilike.*${encodeURIComponent(
        prefix
      )}*&limit=1`;
      const response = await fetch(url, {
        method: 'GET',
        headers: getSupabaseHeaders(),
      });
      if (!response.ok) return null;
      const rows = await response.json();
      if (Array.isArray(rows) && rows.length > 0 && rows[0]?.nama_pelanggan) {
        return rows[0];
      }
      return null;
    } catch {
      return null;
    }
  };

  const login = async (email, password) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');
    const found = getAccountByEmail(cleanEmail);

    if (found) {
      if (found.password !== cleanPassword) {
        return {
          ok: false,
          error:
            found.role === 'admin'
              ? 'Kata sandi admin salah. Gunakan kata sandi admin123 atau reset lewat Lupa Password.'
              : 'Kata sandi yang Anda masukkan salah. Gunakan fitur Lupa Password jika lupa.',
        };
      }

      const nextUser = { ...found, role: found.role || resolveRoleByEmail(cleanEmail) };
      setUser(nextUser);
      return { ok: true, role: nextUser.role };
    }

    if (isAdminEmail(cleanEmail)) {
      if (cleanPassword !== 'admin123') {
        return {
          ok: false,
          error: 'Kata sandi admin tidak valid. Kata sandi admin adalah admin123.',
        };
      }
      const adminAccount = {
        id: Date.now(),
        name: 'Manajer Operasional',
        email: cleanEmail,
        password: 'admin123',
        role: 'admin',
        phone: '0811-9988-7766',
        address: 'Outlet Utama LaundryGo',
        bio: 'Pengelola pesanan & status kurir outlet.',
        avatarUri: '',
      };
      setAccounts((prev) => [...prev, adminAccount]);
      setUser(adminAccount);
      return { ok: true, role: 'admin' };
    }

    const dbCustomer = await findCustomerInSupabase(cleanEmail);
    if (dbCustomer) {
      const syncedAccount = {
        id: dbCustomer.id || Date.now(),
        name: dbCustomer.nama_pelanggan,
        email: cleanEmail,
        password: cleanPassword,
        role: 'pelanggan',
        phone: '0812-3456-7890',
        address: 'Alamat Terdaftar di Pesanan',
        bio: 'Pelanggan terhubung ke database Supabase.',
        avatarUri: '',
      };
      setAccounts((prev) => [...prev, syncedAccount]);
      setUser(syncedAccount);
      return { ok: true, role: 'pelanggan' };
    }

    return {
      ok: false,
      error: `Email "${cleanEmail}" belum terdaftar. Klik tab "Daftar Akun" untuk membuat akun baru.`,
    };
  };

  const resetPasswordByEmail = async (email, newPassword, confirmPassword) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanNew = String(newPassword || '');
    const cleanConfirm = String(confirmPassword || '');

    if (!cleanEmail || !cleanNew || !cleanConfirm) {
      return { ok: false, error: 'Email, kata sandi baru, dan konfirmasi wajib diisi.' };
    }

    if (cleanNew.length < 3) {
      return { ok: false, error: 'Kata sandi baru minimal 3 karakter.' };
    }

    if (cleanNew !== cleanConfirm) {
      return { ok: false, error: 'Konfirmasi kata sandi baru tidak cocok.' };
    }

    const found = getAccountByEmail(cleanEmail);
    if (found) {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.email.toLowerCase() === cleanEmail ? { ...acc, password: cleanNew } : acc
        )
      );
      return {
        ok: true,
        message: `Kata sandi untuk "${cleanEmail}" berhasil direset. Silakan masuk dengan kata sandi baru.`,
      };
    }

    if (isAdminEmail(cleanEmail)) {
      const adminAcc = {
        id: Date.now(),
        name: 'Manajer Operasional',
        email: cleanEmail,
        password: cleanNew,
        role: 'admin',
        phone: '0811-9988-7766',
        address: 'Outlet Utama LaundryGo',
        bio: 'Pengelola pesanan & status kurir outlet.',
        avatarUri: '',
      };
      setAccounts((prev) => [...prev, adminAcc]);
      return {
        ok: true,
        message: `Kata sandi admin "${cleanEmail}" berhasil diperbarui. Silakan masuk.`,
      };
    }

    const dbCustomer = await findCustomerInSupabase(cleanEmail);
    if (dbCustomer) {
      const syncedAcc = {
        id: dbCustomer.id || Date.now(),
        name: dbCustomer.nama_pelanggan,
        email: cleanEmail,
        password: cleanNew,
        role: 'pelanggan',
        phone: '0812-3456-7890',
        address: 'Alamat Terdaftar di Pesanan',
        bio: 'Pelanggan terhubung ke database Supabase.',
        avatarUri: '',
      };
      setAccounts((prev) => [...prev, syncedAcc]);
      return {
        ok: true,
        message: `Akun pelanggan "${dbCustomer.nama_pelanggan}" (${cleanEmail}) berhasil disetel sandi barunya. Silakan masuk.`,
      };
    }

    return {
      ok: false,
      error: `Email "${cleanEmail}" tidak ditemukan di data akun maupun Supabase.`,
    };
  };

  const registerAccount = ({ name, email, password, phone = '', address = '' }) => {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanName || !cleanEmail || !cleanPassword) {
      return {
        ok: false,
        error: 'Nama lengkap, email, dan kata sandi wajib diisi.',
      };
    }

    if (cleanPassword.length < 3) {
      return {
        ok: false,
        error: 'Kata sandi minimal 3 karakter.',
      };
    }

    const exists = getAccountByEmail(cleanEmail);
    if (exists) {
      return {
        ok: false,
        error: `Email "${cleanEmail}" sudah terdaftar. Silakan masuk menggunakan akun tersebut.`,
      };
    }

    const assignedRole = isAdminEmail(cleanEmail) ? 'admin' : 'pelanggan';
    const newAccount = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      role: assignedRole,
      phone: String(phone || '').trim(),
      address: String(address || '').trim(),
      bio: assignedRole === 'admin' ? 'Pengelola outlet LaundryGo.' : 'Anggota baru LaundryGo.',
      avatarUri: '',
    };

    setAccounts((prev) => [...prev, newAccount]);
    setUser({ ...newAccount });
    return { ok: true, role: assignedRole };
  };

  const updateProfile = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const nextUser = { ...prev, ...patch };
      setAccounts((list) =>
        list.map((acc) =>
          acc.id === prev.id || acc.email === prev.email ? { ...acc, ...patch } : acc
        )
      );
      return nextUser;
    });
  };

  const updatePassword = (currentPassword, newPassword, confirmPassword) => {
    if (!user) {
      return { ok: false, error: 'Sesi pengguna tidak ditemukan.' };
    }

    const activeAccount = getAccountByEmail(user.email) || user;
    if (activeAccount.password !== String(currentPassword || '')) {
      return { ok: false, error: 'Kata sandi saat ini tidak sesuai.' };
    }

    if (String(newPassword || '').length < 3) {
      return { ok: false, error: 'Kata sandi baru minimal 3 karakter.' };
    }

    if (newPassword !== confirmPassword) {
      return { ok: false, error: 'Konfirmasi kata sandi baru tidak cocok.' };
    }

    updateProfile({ password: newPassword });
    return { ok: true, message: 'Kata sandi berhasil diperbarui.' };
  };

  const logout = () => setUser(null);
  const toggleTheme = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const theme = THEMES[themeMode] || THEMES.light;

  return (
    <ThemeContext.Provider value={{ theme, themeMode, toggleTheme }}>
      <AuthContext.Provider
        value={{
          user,
          login,
          registerAccount,
          resetPasswordByEmail,
          updateProfile,
          updatePassword,
          resolveRoleByEmail,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useTheme() {
  return useContext(ThemeContext);
}