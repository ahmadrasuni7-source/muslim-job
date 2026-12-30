'use client';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
export default function PantauError() {
  useEffect(() => {
    const kirim = (pesan, detail) => {
      try {
        supabase.rpc('catat_error', { p_pesan: String(pesan).slice(0, 300), p_halaman: window.location.pathname, p_detail: String(detail || '').slice(0, 1500) }).then(() => {});
      } catch (e) { /* abaikan */ }
    };
    const a = e => kirim(e.message || 'Kesalahan', e.error?.stack);
    const b = e => kirim(e.reason?.message || e.reason || 'Promise ditolak', e.reason?.stack);
    window.addEventListener('error', a);
    window.addEventListener('unhandledrejection', b);
    return () => { window.removeEventListener('error', a); window.removeEventListener('unhandledrejection', b); };
  }, []);
  return null;
}
