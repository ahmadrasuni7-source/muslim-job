'use client';
import { useEffect, useState } from 'react';
import { supabase, KATEGORI } from '../lib/supabase';
let cache = null;
export default function useKategori() {
  const [daftar, setDaftar] = useState(cache || KATEGORI);
  useEffect(() => {
    let batal = false;
    supabase.rpc('daftar_kategori').then(({ data }) => {
      if (!batal && Array.isArray(data) && data.length) { cache = data; setDaftar(data); }
    });
    return () => { batal = true; };
  }, []);
  return daftar;
}
