'use client';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
export default function Error({ error, reset }) {
  useEffect(() => {
    supabase.rpc('catat_error', { p_pesan: String(error?.message || 'Kesalahan halaman').slice(0, 300), p_halaman: window.location.pathname, p_detail: String(error?.stack || '').slice(0, 1500) }).then(() => {});
  }, [error]);
  return (
    <div className="card masuk" style={{ textAlign: 'center', padding: 28 }}>
      <h2 style={{ marginBottom: 6 }}>Terjadi kesalahan</h2>
      <p className="mu">Silakan coba lagi. Jika terus terjadi, hubungi admin.</p>
      <button onClick={() => reset()}>Coba lagi</button>
    </div>);
}
