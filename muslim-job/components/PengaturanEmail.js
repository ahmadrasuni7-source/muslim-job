'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
export default function PengaturanEmail() {
  const [aktif, setAktif] = useState(null);
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data } = await supabase.from('profiles').select('email_notif').eq('id', session.user.id).single();
      setAktif(data?.email_notif ?? true);
    })();
  }, []);
  if (aktif === null) return null;
  const ganti = async (v) => { setAktif(v); await supabase.rpc('atur_email_notif', { p_aktif: v }); };
  return (
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0 12px' }}>
      <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={aktif} onChange={e => ganti(e.target.checked)} />
      Kirim notifikasi penting ke email saya (lamaran baru, perubahan status)
    </label>);
}
