'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Notifikasi() {
  const router = useRouter(); const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('notifikasi_saya');
      if (error) return setMsg(error.message);
      setList(data || []);
      await supabase.rpc('tandai_dibaca');
    })();
  }, [router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Notifikasi</h2>
    {list.length === 0 && <p className="mu">Belum ada notifikasi.</p>}
    {list.map(n => {
      const isi = (<><b>{n.judul}</b>{!n.dibaca && <span className="tag" style={{ marginLeft: 8 }}>Baru</span>}
        <div>{n.isi}</div><div className="mu">{new Date(n.created_at).toLocaleString('id-ID')}</div></>);
      return n.tautan?.startsWith('/')
        ? <Link key={n.id} href={n.tautan} className="card">{isi}</Link>
        : <div key={n.id} className="card">{isi}</div>;
    })}
  </>);
}
