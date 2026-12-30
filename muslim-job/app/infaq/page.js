'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import InfaqIsi from '../../components/InfaqIsi';
export default function Infaq() {
  const [masuk, setMasuk] = useState(null); const [selesai, setSelesai] = useState(false);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setMasuk(!!data.session)); }, []);
  return (<>
    <h2>Infaq untuk Muslim Job</h2>
    <p className="mu" style={{ marginTop: 0 }}>Muslim Job gratis untuk semua. Infaq seikhlasnya digunakan untuk biaya server, penyimpanan, dan pengembangan fitur.</p>
    {masuk === false && <div className="card"><p style={{ marginTop: 0 }}>Silakan masuk dulu agar infaq Anda dapat tercatat.</p><Link href="/login"><button>Masuk</button></Link></div>}
    {masuk && !selesai && <div className="card"><InfaqIsi onSelesai={() => setSelesai(true)} /></div>}
    {selesai && <div className="card masuk"><h3 style={{ marginTop: 0 }}>Jazakumullahu khairan</h3><p className="mu">Infaq Anda tercatat dan akan kami periksa. Semoga Allah membalas dengan kebaikan.</p></div>}
  </>);
}
