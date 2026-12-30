'use client';
import { useCallback, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import Sheet from './Sheet';
import InfaqIsi from './InfaqIsi';
export default function useAjakInfaq(labelLanjut = 'Tutup dan lanjutkan') {
  const [buka, setBuka] = useState(false); const tunggu = useRef(null);
  const tanya = useCallback(async () => {
    const { data } = await supabase.rpc('perlu_ajak_infaq');
    if (!data) return;
    await new Promise(res => { tunggu.current = res; setBuka(true); });
  }, []);
  const tutup = useCallback((selesai) => {
    setBuka(false);
    if (!selesai) supabase.rpc('tunda_infaq').then(() => {});
    const r = tunggu.current; tunggu.current = null;
    if (r) setTimeout(r, 250);
  }, []);
  const sheet = (
    <Sheet buka={buka} onTutup={() => tutup(false)} judul="Infaq">
      <InfaqIsi onSelesai={() => tutup(true)} onNanti={() => tutup(false)} labelNanti={labelLanjut} />
    </Sheet>);
  return { tanya, sheet };
}
