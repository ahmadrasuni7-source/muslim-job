'use client';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH, KATEGORI, JENIS_KERJA, paramLowongan } from '../../lib/supabase';
import FormLowongan from '../../components/FormLowongan';
export default function Pasang() {
  const router = useRouter();
  const awal = { judul: '', kategori: KATEGORI[0], jenis_kerja: JENIS_KERJA[0], daerah: DAERAH[0], kota: '', jumlah: 1, gaji: '',
    tanggung_jawab: '', syarat: '', fasilitas: '', jarak_jauh: false, gaji_min: '', gaji_max: '', fasilitas_tag: [], poster_path: '', link_daftar: '', batas_daftar: '', wa: '' };
  return (<>
    <h2>Pasang lowongan (gratis)</h2>
    <FormLowongan awal={awal} label="Pasang lowongan" onSubmit={async f => {
      const { data, error } = await supabase.rpc('buat_lowongan', paramLowongan(f));
      if (error) return error.message;
      router.push(`/job/${data}`);
    }} />
  </>);
}
