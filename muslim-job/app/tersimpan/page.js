'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Tersimpan() {
  const router = useRouter(); const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('lowongan_tersimpan');
      if (error) return setMsg(error.message);
      setList(data || []);
    })();
  }, [router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Lowongan tersimpan</h2>
    {list.length === 0 && <p className="mu">Belum ada. Ketuk Simpan di halaman lowongan. <Link href="/lowongan"><u>Cari lowongan</u></Link></p>}
    {list.map(j => (
      <Link key={j.id} href={`/job/${j.id}`} className="card">
        <b>{j.judul}</b><div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')}</div>
        <div className="gaji">{j.gaji}</div><span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
      </Link>))}
  </>);
}
