'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH, KATEGORI, JENIS_KERJA, paramLowongan } from '../../lib/supabase';
import FormLowongan from '../../components/FormLowongan';
export default function Pasang() {
  const router = useRouter(); const [awal, setAwal] = useState(null);
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data: p } = await supabase.from('profiles').select('wa,wa_lain,domisili,kabupaten').eq('id', session.user.id).single();
      setAwal({ judul: '', kategori: KATEGORI[0], jenis_kerja: JENIS_KERJA[0], daerah: DAERAH.includes(p?.domisili) ? p.domisili : DAERAH[0], kota: p?.kabupaten || '',
        jumlah: 1, gaji: '', tanggung_jawab: '', syarat: '', fasilitas: '', jarak_jauh: false, gaji_min: '', gaji_max: '', fasilitas_tag: [],
        poster_path: '', link_daftar: '', batas_daftar: '', wa: p?.wa || '', wa_lain: p?.wa_lain || [] });
    })();
  }, [router]);
  if (!awal) return <div className="card skel" style={{ height: 160 }} />;
  return (<>
    <h2>Pasang lowongan (gratis)</h2>
    <FormLowongan awal={awal} label="Pasang lowongan" onSubmit={async f => {
      const { data, error } = await supabase.rpc('buat_lowongan', paramLowongan(f));
      if (error) return error.message;
      await supabase.rpc('set_wa_lowongan', { p_id: data, p_wa_lain: f.wa_lain || [] });
      router.push(`/job/${data}`);
    }} />
  </>);
}
