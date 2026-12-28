'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, paramLowongan } from '../../../lib/supabase';
import FormLowongan from '../../../components/FormLowongan';
export default function Edit() {
  const { id } = useParams(); const router = useRouter();
  const [awal, setAwal] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('lowongan_saya');
      const j = (data || []).find(x => String(x.id) === String(id));
      if (!j) return setMsg(error?.message || 'Lowongan tidak ditemukan.');
      setAwal({ judul: j.judul, kategori: j.kategori, jenis_kerja: j.jenis_kerja || 'Penuh waktu', daerah: j.daerah, kota: j.kota || '',
        jumlah: j.jumlah || 1, gaji: j.gaji || '', tanggung_jawab: j.tanggung_jawab || '', syarat: j.syarat || '', fasilitas: j.fasilitas || '',
        jarak_jauh: !!j.jarak_jauh, gaji_min: j.gaji_min ?? '', gaji_max: j.gaji_max ?? '', fasilitas_tag: j.fasilitas_tag || [], wa_lain: j.wa_lain || [], poster_path: j.poster_path || '', link_daftar: j.link_daftar || '', batas_daftar: j.batas_daftar || '', wa: j.wa || '', aktif: j.aktif ? 'ya' : 'tidak' });
    })();
  }, [id, router]);
  if (!awal) return <p className={msg ? 'err' : 'mu'}>{msg || 'Memuat...'}</p>;
  return (<>
    <h2>Edit lowongan</h2>
    <FormLowongan awal={awal} edit label="Simpan perubahan" onSubmit={async f => {
      const { error } = await supabase.rpc('ubah_lowongan', { ...paramLowongan(f), p_id: Number(id), p_aktif: f.aktif === 'ya' });
      if (error) return error.message;
      await supabase.rpc('set_wa_lowongan', { p_id: Number(id), p_wa_lain: f.wa_lain || [] });
      router.push('/lowongan-saya');
    }} />
  </>);
}
