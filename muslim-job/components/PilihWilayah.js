'use client';
import { useEffect, useState } from 'react';
import { DAERAH, WILAYAH_ID, ambilWilayah } from '../lib/supabase';
export default function PilihWilayah({ provinsi, kabupaten, kecamatan, onChange, denganKecamatan = true, labelProv = 'Provinsi' }) {
  const [kab, setKab] = useState([]); const [kec, setKec] = useState([]); const [manual, setManual] = useState(false);
  const idProv = WILAYAH_ID[provinsi];
  useEffect(() => {
    setKab([]);
    if (!idProv) return;
    ambilWilayah('regencies', idProv).then(setKab).catch(() => setManual(true));
  }, [idProv]);
  const idKab = kab.find(x => x.nama === kabupaten)?.id;
  useEffect(() => {
    setKec([]);
    if (!idKab || !denganKecamatan) return;
    ambilWilayah('districts', idKab).then(setKec).catch(() => setManual(true));
  }, [idKab, denganKecamatan]);
  const set = (p) => onChange({ provinsi, kabupaten, kecamatan, ...p });
  return (<>
    <select value={provinsi || ''} onChange={e => onChange({ provinsi: e.target.value, kabupaten: '', kecamatan: '' })}>
      <option value="">{labelProv}</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
    {manual ? <>
      <input placeholder="Kabupaten / Kota" value={kabupaten || ''} onChange={e => set({ kabupaten: e.target.value })} />
      {denganKecamatan && <input placeholder="Kecamatan" value={kecamatan || ''} onChange={e => set({ kecamatan: e.target.value })} />}</> : <>
      <select value={kabupaten || ''} disabled={!kab.length} onChange={e => set({ kabupaten: e.target.value, kecamatan: '' })}>
        <option value="">{provinsi && !kab.length ? 'Memuat...' : 'Kabupaten / Kota'}</option>{kab.map(x => <option key={x.id}>{x.nama}</option>)}</select>
      {denganKecamatan && <select value={kecamatan || ''} disabled={!kec.length} onChange={e => set({ kecamatan: e.target.value })}>
        <option value="">{kabupaten && !kec.length ? 'Memuat...' : 'Kecamatan'}</option>{kec.map(x => <option key={x.id}>{x.nama}</option>)}</select>}</>}
  </>);
}
