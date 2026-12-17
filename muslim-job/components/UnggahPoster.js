'use client';
import { useState } from 'react';
import { supabase, urlPoster } from '../lib/supabase';
async function kecilkan(file) {
  const bmp = await createImageBitmap(file);
  for (const maxW of [1080, 900, 720]) {
    const skala = Math.min(1, maxW / bmp.width);
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * skala); c.height = Math.round(bmp.height * skala);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.7, 0.55, 0.4]) {
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
      if (blob && blob.size <= 450000) return blob;
    }
  }
  return null;
}
export default function UnggahPoster({ path, onChange }) {
  const [msg, setMsg] = useState(''); const [sibuk, setSibuk] = useState(false);
  const pilih = async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setMsg('');
    if (!file.type.startsWith('image/')) return setMsg('File harus berupa gambar.');
    setSibuk(true);
    try {
      const blob = await kecilkan(file);
      if (!blob) throw new Error('Gambar terlalu besar. Coba gambar lain.');
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Silakan masuk dulu');
      const baru = `${session.user.id}/${Date.now()}.jpg`;
      const { error } = await supabase.storage.from('poster').upload(baru, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (error) throw error;
      onChange(baru);
    } catch (err) { setMsg(err.message || 'Gagal mengunggah.'); }
    setSibuk(false);
  };
  return (<div style={{ margin: '4px 0 10px' }}>
    {path && <img src={urlPoster(path)} alt="Pratinjau poster" style={{ width: '100%', maxWidth: 320, borderRadius: 10, display: 'block', marginBottom: 6 }} />}
    <label className="mu" style={{ display: 'block' }}>
      <input type="file" accept="image/*" onChange={pilih} disabled={sibuk} style={{ margin: 0 }} />
    </label>
    {sibuk && <p className="mu">Mengunggah...</p>}
    {path && <button type="button" className="sec" onClick={() => onChange('')}>Hapus poster</button>}
    {msg && <p className="err">{msg}</p>}
  </div>);
}
