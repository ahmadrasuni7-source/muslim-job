'use client';
import { useEffect, useState } from 'react';
import { Matahari, Bulan } from './Ikon';
export default function TemaToggle() {
  const [gelap, setGelap] = useState(false);
  useEffect(() => {
    const t = document.documentElement.dataset.tema;
    setGelap(t ? t === 'gelap' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);
  const ganti = () => {
    const n = !gelap;
    document.documentElement.dataset.tema = n ? 'gelap' : 'terang';
    try { localStorage.setItem('tema', n ? 'gelap' : 'terang'); } catch (e) {}
    setGelap(n);
  };
  return (
    <button className={`tema${gelap ? ' gelap' : ''}`} onClick={ganti} aria-label={gelap ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'} title="Mode terang / gelap">
      <Matahari className="matahari" /><Bulan className="bulan" />
    </button>);
}
