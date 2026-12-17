import { aman } from '../lib/supabase';
import Sosmed from './Sosmed';
const Baris = ({ n, v }) => v ? <p style={{ margin: '4px 0 0' }}><b>{n}:</b> {v}</p> : null;
export default function KartuUstadz({ p, children, info }) {
  const pend = [p.jenjang, p.pendidikan, p.tahun_lulus].filter(Boolean).join(' - ');
  const cv = aman(p.cv_url);
  return (
    <div className="card">
      <b>{p.nama}</b>
      <div className="mu">{p.domisili || 'Domisili belum diisi'}{info ? ` - ${info}` : ''}</div>
      {p.kemampuan?.length > 0 && <div style={{ margin: '8px 0 0' }}>{p.kemampuan.map(k => <span key={k} className="tag">{k}</span>)}</div>}
      <Baris n="Pendidikan" v={pend} />
      <Baris n="Pesantren/sanad" v={p.pesantren} />
      <Baris n="Keahlian" v={p.keahlian} />
      {p.hafalan != null && <Baris n="Hafalan" v={`${p.hafalan} juz`} />}
      <Baris n="Tahsin" v={p.tahsin} />
      <Baris n="Bahasa Arab" v={p.bahasa_arab} />
      <Baris n="Pengalaman" v={p.pengalaman} />
      <Baris n="Ketersediaan" v={p.ketersediaan} />
      <Baris n="Harapan honor" v={p.honor_harapan} />
      {p.pref_jenis?.length > 0 && <Baris n="Jenis kerja diminati" v={p.pref_jenis.join(', ')} />}
      {cv && <p style={{ margin: '4px 0 0' }}><a href={cv} target="_blank" rel="noopener noreferrer"><u>Lihat CV / portofolio</u></a></p>}
      {p.bio && <p className="mu" style={{ margin: '6px 0 0' }}>{p.bio}</p>}
      <Sosmed data={p.sosmed} />
      {children}
    </div>);
}
