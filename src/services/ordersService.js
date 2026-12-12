import { ORDERS_ENDPOINT, isSupabaseConfigured, getSupabaseHeaders } from '../config/supabase';

export async function fetchOrdersFromSupabase() {
  if (!isSupabaseConfigured()) {
    throw new Error('Konfigurasi SUPABASE_URL atau SUPABASE_ANON_KEY belum lengkap.');
  }
  const response = await fetch(`${ORDERS_ENDPOINT}?select=*&order=id.desc`, {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || `Gagal memuat data (HTTP ${response.status})`);
  }
  return Array.isArray(data) ? data : [];
}

export async function createOrderInSupabase(payload) {
  if (!isSupabaseConfigured()) {
    throw new Error('Konfigurasi Supabase belum lengkap.');
  }
  const response = await fetch(ORDERS_ENDPOINT, {
    method: 'POST',
    headers: getSupabaseHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || `Gagal menambah pesanan (HTTP ${response.status})`);
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function updateOrderInSupabase(id, patchBody) {
  if (!isSupabaseConfigured()) {
    throw new Error('Konfigurasi Supabase belum lengkap.');
  }
  const response = await fetch(`${ORDERS_ENDPOINT}?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: getSupabaseHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(patchBody),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || `Gagal memperbarui pesanan (HTTP ${response.status})`);
  }
  return Array.isArray(data) ? data[0] : data;
}

export async function deleteOrderInSupabase(id) {
  if (!isSupabaseConfigured()) {
    throw new Error('Konfigurasi Supabase belum lengkap.');
  }
  const response = await fetch(`${ORDERS_ENDPOINT}?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getSupabaseHeaders(),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || `Gagal menghapus pesanan (HTTP ${response.status})`);
  }
  return true;
}