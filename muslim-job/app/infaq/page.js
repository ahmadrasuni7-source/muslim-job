'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, rupiah } from '../../lib/supabase';
import Angka from '../../components/Angka';
import InfaqIsi from '../../components/InfaqIsi';
export default function Infaq() {
  const [stat, setStat] = useState(null); const [masuk, setMasuk] = useState(null); const [selesai, setSelesai] = useState(false);
  useEffect(() => {
    supabase.rpc('statistik_publik').then(({ data }) => setStat(data?.[0] || null));
    supabase.auth.getSession().then(({ data }) => setMasuk(!!data.session));
  }, []);
  return (<>
    <h2>Infaq untuk Muslim Job</h2>
    <div className="hero">
      <div className="salam">Terkumpul bulan ini</div>
      <div className="besar">Rp<Angka nilai={stat?.infaq_bulan ?? 0} /></div>
      <p className="mu" style={{ margin: '8px 0 0' }}>Digunakan untuk biaya server, penyimpanan, dan pengembangan fitur. Laporan penggunaan kami umumkan secara berkala.</p>
    </div>
    {masuk === false && <div className="card"><p style={{ marginTop: 0 }}>Silakan masuk dulu agar infaq Anda dapat tercatat.</p><Link href="/login"><button>Masuk</button></Link></div>}
    {masuk && !selesai && <div className="card"><InfaqIsi onSelesai={() => setSelesai(true)} /></div>}
    {selesai && <div className="card masuk"><h3 style={{ marginTop: 0 }}>Jazakumullahu khairan</h3><p className="mu">Infaq Anda tercatat dan akan kami periksa. Semoga Allah membalas dengan kebaikan.</p></div>}
  </>);
}
