'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { Bagikan, Edit, Hapus } from '../../components/Ikon';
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
  const bagikan = (j) => {
    const t = `Lowongan: ${j.judul} (${j.daerah})\nGaji: ${j.gaji || '-'}\n${window.location.origin}/job/${j.id}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  const hapus = async (j) => {
    if (!confirm(`Hapus lowongan "${j.judul}"?\n\nData pelamar ikut terhapus dan tidak bisa dikembalikan. Jika lowongan sudah terisi, lebih baik ditutup lewat tombol Edit.`)) return;
    const { error } = await supabase.rpc('hapus_lowongan', { p_id: j.id });
    if (error) setMsg(error.message); else muat();
  };
  if (msg && !list) return <p className="err">{msg}</p>;
  if (!list) return <div className="card skel" style={{ height: 140 }} />;
  return (<>
    <h2>Lowongan saya</h2>
    <Link href="/pasang"><button>+ Pasang lowongan baru</button></Link>
    {msg && <p className="err">{msg}</p>}
    {list.length === 0 && <p className="mu">Belum ada lowongan. Pasang lowongan pertama Anda, gratis.</p>}
    {list.map((j, i) => {
      const tayang = j.aktif && new Date(j.expires_at) > new Date();
      return (
        <div key={j.id} className="card masuk" style={{ marginTop: 10, animationDelay: `${Math.min(i, 8) * 50}ms` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <b>{j.judul}</b>
              <div className="mu">{j.kategori} - {j.daerah}</div>
            </div>
            <div style={{ display: 'flex', gap: 6, flex: '0 0 auto' }}>
              <Link href={`/edit/${j.id}`} className="ikon" aria-label="Edit lowongan"><Edit /></Link>
              {tayang && <button className="ikon" onClick={() => bagikan(j)} aria-label="Bagikan lowongan"><Bagikan /></button>}
              <button className="ikon bahaya" onClick={() => hapus(j)} aria-label="Hapus lowongan"><Hapus /></button>
            </div>
          </div>
          <div style={{ margin: '6px 0' }}>
            <span className="tag">{tayang ? 'Tayang' : 'Tidak tayang'}</span>
            <span className="tag">{j.jumlah_pelamar} pelamar</span>
          </div>
          {tayang && <div className="mu">Tayang sampai {new Date(j.expires_at).toLocaleDateString('id-ID')}</div>}
          <Link href={`/pelamar/${j.id}`}><button>Lihat pelamar</button></Link>
        </div>);
    })}
  </>);
}
