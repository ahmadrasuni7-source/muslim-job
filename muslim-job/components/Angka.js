'use client';
import { useEffect, useState } from 'react';
const DERET = '0123456789'.split('');
export default function Angka({ nilai }) {
  const akhir = String(Math.max(0, Math.round(Number(nilai) || 0)));
  const [tampil, setTampil] = useState(akhir.replace(/\d/g, '0'));
  useEffect(() => {
    const t = requestAnimationFrame(() => setTampil(akhir));
    return () => cancelAnimationFrame(t);
  }, [akhir]);
  return (
    <span className="angka" aria-label={akhir}>
      {[...tampil].map((c, i) => (
        <span key={tampil.length - i} className="digit" aria-hidden="true">
          <span style={{ transform: `translateY(-${Number(c)}em)` }}>{DERET.map(d => <span key={d}>{d}</span>)}</span>
        </span>))}
    </span>);
}
