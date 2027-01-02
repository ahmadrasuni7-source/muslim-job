'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Login() {
  const router = useRouter();
  const [daftar, setDaftar] = useState(false); const [role, setRole] = useState('ustadz');
  const [nama, setNama] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [msg, setMsg] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('daftar') === 'lembaga') { setDaftar(true); setRole('yayasan'); } else if (params.get('daftar') === 'ustadz') { setDaftar(true); setRole('ustadz'); }
  }, []);
  const kirim = async () => {
    setMsg('');
    const r = daftar
      ? await supabase.auth.signUp({ email, password: pw, options: { data: { role, nama } } })
      : await supabase.auth.signInWithPassword({ email, password: pw });
    if (r.error) return setMsg(r.error.message);
    if (daftar && !r.data.session) return setMsg('Cek email Anda untuk konfirmasi, lalu masuk.');
    router.push('/lowongan');
  };
  const google = async () => {
    setMsg('');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/selesai` } });
    if (error) setMsg(error.message);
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
    <div className="pemisah"><span>atau</span></div>
    <button className="sec google" onClick={google}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
      Lanjutkan dengan Google</button>
    <p className="mu" style={{ textAlign: 'center', margin: '6px 0' }}>Dengan melanjutkan, Anda menyetujui <Link href="/syarat"><u>Syarat</u></Link> dan <Link href="/privasi"><u>Kebijakan Privasi</u></Link>.</p>
    {!daftar && <p className="mu" style={{ textAlign: 'center' }}><Link href="/lupa-sandi"><u>Lupa kata sandi?</u></Link></p>}
    {daftar && <p className="mu">Dengan mendaftar, Anda menyetujui <Link href="/syarat"><u>Syarat Penggunaan</u></Link> dan <Link href="/privasi"><u>Kebijakan Privasi</u></Link>.</p>}
    {msg && <p className="err">{msg}</p>}
  </>);
}
