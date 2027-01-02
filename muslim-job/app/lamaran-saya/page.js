'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, STATUS_LABEL } from '../../lib/supabase';
import TombolMorph from '../../components/TombolMorph';
import Sheet from '../../components/Sheet';
import InfaqIsi from '../../components/InfaqIsi';
export default function LamaranSaya() {
  const router = useRouter(); const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  const [st, setSt] = useState({}); const [infaq, setInfaq] = useState({ buka: false, app: null });
  const muat = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push('/login');
    const { data, error } = await supabase.rpc('lamaran_saya');
    if (error) return setMsg(error.message);
    setList(data || []);
  };
  useEffect(() => { muat(); }, []);
  const konfirmasi = async (a) => {
    setMsg(''); setSt(s => ({ ...s, [a.id]: 'proses' }));
    const { error } = await supabase.rpc('konfirmasi_diterima', { p_app: a.id });
    if (error) { setSt(s => ({ ...s, [a.id]: 'diam' })); return setMsg(error.message); }
    setSt(s => ({ ...s, [a.id]: 'ok' }));
    setTimeout(() => { muat(); setInfaq({ buka: true, app: a.id }); }, 900);
  };
  if (msg && !list) return <p className="err">{msg}</p>;
  if (!list) return <div className="card skel" />;
  return (<>
    <h2>Lamaran saya</h2>
    {msg && <p className="err">{msg}</p>}
    {list.length === 0 && <p className="mu">Belum ada lamaran. <Link href="/lowongan"><u>Cari lowongan</u></Link></p>}
    {list.map((a, i) => {
      const diterima = a.status === 'Accepted' || a.status === 'Hired';
      return (
        <div key={a.id} className="card masuk" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
          <Link href={`/job/${a.job_id}`}><b>{a.judul}</b></Link>
          <div className="mu">{a.yayasan} - {a.daerah}</div>
          <div style={{ marginTop: 6 }}><span className="tag">{STATUS_LABEL[a.status] || a.status}</span>{a.konfirmasi && <span className="tag">Terkonfirmasi</span>}</div>
          <div className="mu">Dilamar {new Date(a.tgl).toLocaleDateString('id-ID')}{a.diperbarui && a.status !== 'Applied' ? ` - diperbarui ${new Date(a.diperbarui).toLocaleDateString('id-ID')}` : ''}</div>
          {diterima && !a.konfirmasi && <div className="ajak"><b>Alhamdulillah.</b> Jika Anda sudah resmi bergabung, konfirmasikan agar tercatat di kedua pihak.
            <TombolMorph status={st[a.id] || 'diam'} onClick={() => konfirmasi(a)}>Saya sudah bergabung</TombolMorph></div>}
          {diterima && a.konfirmasi && <button className="sec" onClick={() => setInfaq({ buka: true, app: a.id })}>Berinfaq untuk Muslim Job</button>}
        </div>);
    })}
    <Sheet buka={infaq.buka} onTutup={() => setInfaq(s => ({ ...s, buka: false }))} judul="Infaq">
      <InfaqIsi app={infaq.app} onSelesai={() => setInfaq(s => ({ ...s, buka: false }))} onNanti={() => setInfaq(s => ({ ...s, buka: false }))} />
    </Sheet>
  </>);
}
