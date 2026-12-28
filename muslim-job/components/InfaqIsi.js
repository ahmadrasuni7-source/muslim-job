'use client';
import { useEffect, useState } from 'react';
import { supabase, rupiah, NOMINAL_INFAQ } from '../lib/supabase';
import TombolMorph from './TombolMorph';
export default function InfaqIsi({ app, onSelesai, onNanti, labelNanti }) {
  const [info, setInfo] = useState(''); const [nom, setNom] = useState(25000); const [bebas, setBebas] = useState(false); const [isi, setIsi] = useState('');
  const [catatan, setCatatan] = useState(''); const [st, setSt] = useState('diam'); const [msg, setMsg] = useState(''); const [qris, setQris] = useState(true); const [salin, setSalin] = useState(false);
  useEffect(() => { supabase.rpc('info_infaq').then(({ data }) => setInfo(data || '')); }, []);
  const jumlah = bebas ? Number(isi) : nom;
  const kirim = async () => {
    setMsg('');
    if (!jumlah || jumlah < 1000) return setMsg('Isi nominal minimal Rp1.000.');
    setSt('proses');
    const { error } = await supabase.rpc('catat_infaq', { p_nominal: jumlah, p_catatan: catatan, p_app: app || null });
    if (error) { setSt('diam'); return setMsg(error.message); }
    setSt('ok');
    setTimeout(() => onSelesai && onSelesai(), 1200);
  };
  const salinInfo = async () => { try { await navigator.clipboard.writeText(info); setSalin(true); setTimeout(() => setSalin(false), 1500); } catch (e) {} };
  return (<>
    <h3 style={{ marginTop: 4 }}>Infaq seikhlasnya</h3>
    <p className="mu" style={{ marginTop: 0 }}>Muslim Job gratis untuk semua. Infaq Anda membantu biaya server dan pengembangan agar manfaatnya terus berlanjut. Berapa pun sangat berarti.</p>
    <div className="chips" style={{ flexWrap: 'wrap' }}>
      {NOMINAL_INFAQ.map(n => <button key={n} className={`chip${!bebas && nom === n ? ' on' : ''}`} onClick={() => { setBebas(false); setNom(n); }}>{rupiah(n)}</button>)}
      <button className={`chip${bebas ? ' on' : ''}`} onClick={() => setBebas(true)}>Seikhlasnya</button>
    </div>
    {bebas && <input type="number" min="1000" placeholder="Nominal (Rp)" value={isi} onChange={e => setIsi(e.target.value)} />}
    {qris && <img src="/qris.png" alt="QRIS infaq Muslim Job" className="qris" onError={() => setQris(false)} />}
    {info && <div className="rek"><span style={{ whiteSpace: 'pre-line' }}>{info}</span>
      <button className="sec" style={{ width: 'auto', margin: 0, padding: '8px 14px' }} onClick={salinInfo}>{salin ? 'Tersalin' : 'Salin'}</button></div>}
    {!qris && !info && <p className="mu">Informasi rekening infaq belum diatur admin.</p>}
    <input placeholder="Catatan (opsional)" value={catatan} onChange={e => setCatatan(e.target.value)} />
    <p className="mu" style={{ margin: '0 0 4px' }}>Setelah transfer, tekan tombol di bawah agar infaq Anda tercatat.</p>
    <TombolMorph status={st} onClick={kirim}>Saya sudah berinfaq</TombolMorph>
    {onNanti && <button className="sec" onClick={onNanti}>{labelNanti || 'Nanti saja'}</button>}
    {msg && <p className="err">{msg}</p>}
    {st === 'ok' && <p className="mu" style={{ textAlign: 'center' }}>Jazakumullahu khairan. Semoga menjadi amal jariyah.</p>}
  </>);
}
