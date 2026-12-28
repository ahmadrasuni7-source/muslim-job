'use client';
import { useState } from 'react';
import { supabase, pesanHubungi, tautanWa } from '../lib/supabase';
import PilihWa from './PilihWa';
import useAjakInfaq from './useAjakInfaq';
export default function TombolHubungi({ id, nama, judul }) {
  const [pilih, setPilih] = useState(null); const [msg, setMsg] = useState(''); const ajak = useAjakInfaq('Tutup dan lanjut menghubungi');
  const klik = async () => {
    setMsg('');
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setMsg('Silakan masuk dulu.');
    await ajak.tanya();
    const { data: me } = await supabase.from('profiles').select('nama').eq('id', session.user.id).single();
    const { data, error } = await supabase.rpc('hubungi_ustadz', { p_id: id });
    if (error) return setMsg(error.message);
    const pesan = pesanHubungi({ nama, lembaga: me?.nama || 'lembaga kami', judul });
    if (data.length === 1) window.location.href = tautanWa(data[0], pesan);
    else setPilih({ nomor: data, pesan });
  };
  return (<>
    <button onClick={klik}>Hubungi</button>
    {pilih && <PilihWa nomor={pilih.nomor} pesan={pilih.pesan} />}
    {ajak.sheet}
    {msg && <p className="err">{msg}</p>}
  </>);
}
