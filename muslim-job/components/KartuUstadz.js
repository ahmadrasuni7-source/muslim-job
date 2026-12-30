import Link from 'next/link';
import { aman } from '../lib/supabase';
import Sosmed from './Sosmed';
const Baris = ({ n, v }) => v ? <p style={{ margin: '4px 0 0' }}><b>{n}:</b> {v}</p> : null;
export default function KartuUstadz({ p, idUstadz, foto, cvUrl, children, info }) {
  const pend = [p.jenjang, p.pendidikan, p.tahun_lulus].filter(Boolean).join(' - ');
  const tautan = aman(p.cv_url);
  return (
    <div className="card masuk">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {foto ? <img src={foto} alt="" className="avatar muncul" /> : <div className="avatar kosong">{(p.nama || '?')[0]}</div>}
        <div>
          <b>{p.nama}</b>
          <div className="mu">{[p.umur ? `${p.umur} tahun` : null, p.domisili || 'Domisili belum diisi', info].filter(Boolean).join(' - ')}</div>
        </div>
      </div>
      {p.kemampuan?.length > 0 && <div style={{ margin: '8px 0 0' }}>{p.kemampuan.map(k => <span key={k} className="tag">{k}</span>)}</div>}
      <Baris n="Pendidikan" v={pend} />
      <Baris n="Pesantren/sanad" v={p.pesantren} />
      <Baris n="Lembaga/yayasan" v={p.lembaga_asal} />
      <Baris n="Status" v={p.status_nikah === 'menikah' ? 'Menikah' : p.status_nikah === 'belum menikah' ? 'Belum menikah' : null} />
      <Baris n="Keahlian" v={p.keahlian} />
      {p.hafalan != null && <Baris n="Hafalan" v={`${p.hafalan} juz`} />}
      <Baris n="Tahsin" v={p.tahsin} />
      <Baris n="Bahasa Arab" v={p.bahasa_arab} />
      <Baris n="Pengalaman" v={p.pengalaman} />
      <Baris n="Ketersediaan" v={p.ketersediaan} />
      <Baris n="Harapan honor" v={p.honor_harapan} />
      {p.pref_jenis?.length > 0 && <Baris n="Jenis kerja diminati" v={p.pref_jenis.join(', ')} />}
      <p style={{ margin: '6px 0 0' }}>
        {cvUrl && <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="tag" style={{ textDecoration: 'underline' }}>Lihat CV (PDF)</a>}
        {tautan && <a href={tautan} target="_blank" rel="noopener noreferrer" className="tag" style={{ textDecoration: 'underline' }}>Tautan CV / portofolio</a>}
      </p>
      {p.bio && <p className="mu" style={{ margin: '6px 0 0' }}>{p.bio}</p>}
      <Sosmed data={p.sosmed} />
      {idUstadz && <p style={{ margin: '8px 0 0' }}><Link href={`/ustadz/${idUstadz}`}><u>Lihat profil lengkap</u></Link></p>}
      {children}
    </div>);
}
