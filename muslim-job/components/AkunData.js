'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import Sheet from './Sheet';
export default function AkunData() {
  const router = useRouter();
  const [buka, setBuka] = useState(false); const [kata, setKata] = useState(''); const [msg, setMsg] = useState(''); const [sibuk, setSibuk] = useState(false);
  const unduh = async () => {
    setMsg('');
    const { data, error } = await supabase.rpc('data_saya');
    if (error) return setMsg(error.message);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `data-muslimjob-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  };
  const hapusBerkas = async (uid) => {
    for (const b of ['foto', 'cv', 'poster']) {
      const { data } = await supabase.storage.from(b).list(uid, { limit: 1000 });
      const paths = (data || []).map(x => `${uid}/${x.name}`);
      if (paths.length) await supabase.storage.from(b).remove(paths);
    }
  };
  const hapus = async () => {
    setMsg(''); setSibuk(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Silakan masuk dulu');
      await hapusBerkas(session.user.id);
      const { error } = await supabase.rpc('hapus_akun_saya');
      if (error) throw error;
      await supabase.auth.signOut();
      router.push('/');
    } catch (e) { setMsg(e.message || 'Gagal menghapus akun.'); setSibuk(false); }
  };
  return (<>
    <h3>Data dan akun</h3>
    <p className="mu" style={{ marginTop: 0 }}>Anda berhak mengunduh salinan data Anda dan menghapus akun kapan saja.</p>
    <button className="sec" onClick={unduh}>Unduh data saya</button>
    <button className="sec bahaya-teks" onClick={() => { setKata(''); setMsg(''); setBuka(true); }}>Hapus akun saya</button>
    {msg && !buka && <p className="err">{msg}</p>}
    <Sheet buka={buka} onTutup={() => !sibuk && setBuka(false)} judul="Hapus akun">
      <h3 style={{ marginTop: 4 }}>Hapus akun secara permanen?</h3>
      <p className="mu" style={{ marginTop: 0 }}>Yang ikut terhapus: profil, foto dan CV, lamaran, lowongan beserta pelamarnya (untuk akun yayasan), tersimpan, dan notifikasi. Catatan infaq tetap tersimpan tanpa identitas. Tindakan ini <b>tidak dapat dibatalkan</b>. Unduh data Anda dulu bila perlu.</p>
      <input placeholder="Ketik HAPUS untuk melanjutkan" value={kata} onChange={e => setKata(e.target.value)} />
      <button className="bahaya-teks sec" style={{ borderColor: 'var(--bahaya)' }} disabled={kata !== 'HAPUS' || sibuk} onClick={hapus}>{sibuk ? 'Menghapus...' : 'Ya, hapus akun saya'}</button>
      <button onClick={() => setBuka(false)} disabled={sibuk}>Batal</button>
      {msg && <p className="err">{msg}</p>}
    </Sheet>
  </>);
}
