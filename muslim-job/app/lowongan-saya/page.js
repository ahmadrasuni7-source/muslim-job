'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function LowonganSaya() {
  const router = useRouter(); const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  const muat = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push('/login');
    const { data, error } = await supabase.rpc('lowongan_saya');
    if (error) return setMsg(error.message);
    setList(data || []);
  };
  useEffect(() => { muat(); }, []);
  const duplikat = async (id) => {
    const { data, error } = await supabase.rpc('duplikat_lowongan', { p_id: id });
    if (error) setMsg(error.message); else router.push(`/edit/${data}`);
  };
  const hapus = async (id) => {
    if (!confirm('Hapus lowongan ini beserta data pelamarnya?')) return;
    const { error } = await supabase.rpc('hapus_lowongan', { p_id: id });
    if (error) setMsg(error.message); else muat();
  };
  const bagikan = (j) => {
    const t = `Lowongan: ${j.judul} (${j.daerah})\nGaji: ${j.gaji || '-'}\n${window.location.origin}/job/${j.id}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  if (msg && !list) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Lowongan saya</h2>
    <Link href="/pasang"><button>+ Pasang lowongan baru</button></Link>
    {msg && <p className="err">{msg}</p>}
    {list.length === 0 && <p className="mu">Belum ada lowongan. Pasang lowongan pertama Anda, gratis.</p>}
    {list.map(j => {
      const tayang = j.aktif && new Date(j.expires_at) > new Date();
      return (
        <div key={j.id} className="card" style={{ marginTop: 10 }}>
          <b>{j.judul}</b>
          <div className="mu">{j.kategori} - {j.daerah}</div>
          <div style={{ margin: '6px 0' }}>
            <span className="tag">{tayang ? 'Tayang' : 'Tidak tayang'}</span>
            <span className="tag">{j.jumlah_pelamar} pelamar</span>
          </div>
          {tayang && <div className="mu">Tayang sampai {new Date(j.expires_at).toLocaleDateString('id-ID')}</div>}
          <div className="row">
            <Link href={`/pelamar/${j.id}`}><button>Lihat pelamar</button></Link>
            <Link href={`/edit/${j.id}`}><button className="sec">Edit / tutup</button></Link>
          </div>
          {tayang && <button className="sec" onClick={() => bagikan(j)}>Bagikan ke WhatsApp</button>}
          <button className="sec" onClick={() => duplikat(j.id)}>Duplikat lowongan</button>
          <button className="sec" onClick={() => hapus(j.id)}>Hapus</button>
        </div>);
    })}
  </>);
}
