'use client';
import Link from 'next/link';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import TombolMorph from '../../components/TombolMorph';
export default function LupaSandi() {
  const [email, setEmail] = useState(''); const [st, setSt] = useState('diam'); const [msg, setMsg] = useState('');
  const kirim = async () => {
    setMsg('');
    if (!email.includes('@')) return setMsg('Isi email dengan benar.');
    setSt('proses');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/atur-sandi` });
    if (error) { setSt('diam'); return setMsg(error.message); }
    setSt('ok'); setMsg('Jika email terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek juga folder spam.');
  };
  return (<>
    <h2>Lupa kata sandi</h2>
    <p className="mu">Masukkan email akun Anda. Kami kirim tautan untuk membuat kata sandi baru.</p>
    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
    <TombolMorph status={st} onClick={kirim}>Kirim tautan</TombolMorph>
    {msg && <p className={st === 'ok' ? 'mu' : 'err'}>{msg}</p>}
    <p className="mu" style={{ textAlign: 'center' }}><Link href="/login"><u>Kembali ke halaman masuk</u></Link></p>
  </>);
}
