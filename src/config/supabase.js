export const SUPABASE_URL = 'https://upfkkotsvndpsqmycwpb.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_jadWOYlGjvvkY12zWe8jng_ZrfDJ9mh';
export const ORDERS_ENDPOINT = `${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/orders`;

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabaseHeaders(extra = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
  if (String(SUPABASE_ANON_KEY).startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}