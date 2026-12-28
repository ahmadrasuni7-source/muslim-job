'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Login() {
  const router = useRouter();
  const [daftar, setDaftar] = useState(false); const [role, setRole] = useState('ustadz');
  const [nama, setNama] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [msg, setMsg] = useState('');
  const kirim = async () => {
    setMsg('');
    const r = daftar
      ? await supabase.auth.signUp({ email, password: pw, options: { data: { role, nama } } })
      : await supabase.auth.signInWithPassword({ email, password: pw });
    if (r.error) return setMsg(r.error.message);
    if (daftar && !r.data.session) return setMsg('Cek email Anda untuk konfirmasi, lalu masuk.');
    router.push('/');
  };
  return (<>
    <h2>{daftar ? 'Daftar akun' : 'Masuk'}</h2>
    {daftar && <>
      <select value={role} onChange={e => setRole(e.target.value)}>
        <option value="ustadz">Saya ustadz, mencari pekerjaan</option>
        <option value="yayasan">Saya yayasan atau masjid, mencari ustadz</option></select>
      <input placeholder={role === 'yayasan' ? 'Nama yayasan atau masjid' : 'Nama lengkap'} value={nama} onChange={e => setNama(e.target.value)} /></>}
    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
    <input type="password" placeholder="Kata sandi (min. 6 karakter)" value={pw} onChange={e => setPw(e.target.value)} />
    <button onClick={kirim}>{daftar ? 'Daftar gratis' : 'Masuk'}</button>
    <button className="sec" onClick={() => setDaftar(!daftar)}>{daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</button>
    {!daftar && <p className="mu" style={{ textAlign: 'center' }}><Link href="/lupa-sandi"><u>Lupa kata sandi?</u></Link></p>}
    {daftar && <p className="mu">Dengan mendaftar, Anda menyetujui <Link href="/syarat"><u>Syarat Penggunaan</u></Link> dan <Link href="/privasi"><u>Kebijakan Privasi</u></Link>.</p>}
    {msg && <p className="err">{msg}</p>}
  </>);
}
