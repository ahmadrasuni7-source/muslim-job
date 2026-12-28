'use client';
import { useEffect, useState } from 'react';
export default function Sheet({ buka, onTutup, judul, children }) {
  const [tampil, setTampil] = useState(buka); const [keluar, setKeluar] = useState(false);
  useEffect(() => {
    if (buka) { setTampil(true); setKeluar(false); return undefined; }
    if (!tampil) return undefined;
    setKeluar(true);
    const t = setTimeout(() => { setTampil(false); setKeluar(false); }, 200);
    return () => clearTimeout(t);
  }, [buka]);
  if (!tampil) return null;
  return (
    <div className={`sheet-latar${keluar ? ' keluar' : ''}`} onClick={onTutup}>
      <div className={`sheet${keluar ? ' keluar' : ''}`} role="dialog" aria-modal="true" aria-label={judul} onClick={e => e.stopPropagation()}>
        <div className="sheet-pegangan" />
        {children}
      </div>
    </div>);
}
