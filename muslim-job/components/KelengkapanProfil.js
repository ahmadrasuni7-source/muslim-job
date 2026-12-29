'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { kelengkapan } from '../lib/supabase';
import Angka from './Angka';
export default function KelengkapanProfil({ profil, role, ringkas }) {
  const { persen, kurang } = kelengkapan(profil, role);
  const [sembunyi, setSembunyi] = useState(!!ringkas);
  useEffect(() => {
    if (!ringkas) return;
    const t = Number(localStorage.getItem('ingat_profil') || 0);
    setSembunyi(Date.now() - t < 3 * 86400000);
  }, [ringkas]);
  if (ringkas && (persen >= 80 || sembunyi)) return null;
  const tutup = () => { localStorage.setItem('ingat_profil', String(Date.now())); setSembunyi(true); };
  return (
    <div className="card masuk">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <b>Profil Anda <Angka nilai={persen} />% lengkap</b>
        {ringkas && <button className="ikon" onClick={tutup} aria-label="Sembunyikan pengingat" style={{ width: 32, height: 32 }}>&times;</button>}
      </div>
      <div className="progres"><span style={{ width: `${persen}%` }} /></div>
      {kurang.length > 0 ? <>
        <p className="mu" style={{ margin: '0 0 6px' }}>{ringkas ? (role === 'yayasan' ? 'Profil lengkap membuat lowongan lebih dipercaya pelamar.' : 'Profil lengkap lebih dipercaya yayasan.') : 'Yang masih bisa dilengkapi:'}</p>
        {kurang.slice(0, ringkas ? 3 : 10).map(k => <span key={k} className="tag">{k}</span>)}
        {ringkas && <Link href="/profil"><button style={{ marginTop: 10 }}>Lengkapi profil</button></Link>}</>
        : <p className="mu" style={{ margin: 0 }}>Alhamdulillah, profil Anda sudah lengkap.</p>}
    </div>);
}
