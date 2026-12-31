'use client';
import { useEffect, useState } from 'react';
import { supabase, urlBerkas, kecilkanGambar } from '../lib/supabase';
export default function UnggahBerkas({ jenis, path, onChange }) {
  const foto = jenis === 'foto'; const bucket = foto ? 'foto' : 'cv';
  const [url, setUrl] = useState(null); const [msg, setMsg] = useState(''); const [sibuk, setSibuk] = useState(false);
  useEffect(() => {
    let batal = false;
    if (!path) { setUrl(null); return; }
    urlBerkas(bucket, [path]).then(m => { if (!batal) setUrl(m[path] || null); });
    return () => { batal = true; };
  }, [path, bucket]);
  const pilih = async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setMsg(''); setSibuk(true);
    try {
      let isi = file; let ext = 'pdf'; let tipe = 'application/pdf';
      if (foto) {
        if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
        isi = await kecilkanGambar(file, [800, 640, 480], 300000);
        if (!isi) throw new Error('Gambar terlalu besar. Coba gambar lain.');
        ext = 'jpg'; tipe = 'image/jpeg';
      } else {
        if (file.type !== 'application/pdf') throw new Error('CV harus berupa file PDF.');
        if (file.size > 3000000) throw new Error('Ukuran PDF maksimal 3 MB.');
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Silakan masuk dulu');
      const baru = `${session.user.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(baru, isi, { contentType: tipe });
      if (error) throw error;
      onChange(baru);
    } catch (err) { setMsg(err.message || 'Gagal mengunggah.'); }
    setSibuk(false);
  };
  return (
    <div style={{ margin: '4px 0 10px' }}>
      {foto && <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        {url ? <img src={url} alt="Foto profil" className="avatar muncul" style={{ width: 72, height: 72 }} /> : <div className="avatar kosong" style={{ width: 72, height: 72 }}>+</div>}
        <span className="mu">{path ? 'Foto terpasang' : 'Belum ada foto'}</span></div>}
      {!foto && path && url && <p style={{ margin: '0 0 6px' }}><a href={url} target="_blank" rel="noopener noreferrer"><u>Lihat CV yang terunggah</u></a></p>}
      <input type="file" accept={foto ? 'image/*' : 'application/pdf'} onChange={pilih} disabled={sibuk} style={{ margin: 0 }} />
      <p className="mu" style={{ margin: '4px 0 0' }}>{sibuk ? 'Mengunggah...' : foto ? 'Gambar dikecilkan otomatis. Tekan Simpan profil setelah memilih.' : 'PDF, maksimal 3 MB. CV dapat dilihat lembaga. Tekan Simpan profil setelah memilih.'}</p>
      {path && !sibuk && <button type="button" className="sec" onClick={() => onChange('')}>{foto ? 'Hapus foto' : 'Hapus CV'}</button>}
      {msg && <p className="err">{msg}</p>}
    </div>);
}
