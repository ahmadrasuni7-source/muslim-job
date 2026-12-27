'use client';
import { useEffect, useState } from 'react';
export default function Angka({ n }) {
  const [v, setV] = useState(0);
  useEffect(() => { const t = setTimeout(() => setV(n), 60); return () => clearTimeout(t); }, [n]);
  const s = String(v);
  return (<span className="roll" aria-label={String(n)}>{[...s].map((d, i) =>
    <span key={s.length - i} aria-hidden="true" style={{ transform: `translateY(-${d * 1.5}em)` }}>
      {[0,1,2,3,4,5,6,7,8,9].map(x => <i key={x}>{x}</i>)}</span>)}</span>);
}
