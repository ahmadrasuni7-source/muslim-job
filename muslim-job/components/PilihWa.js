import { tautanWa } from '../lib/supabase';
export default function PilihWa({ nomor, pesan }) {
  return (
    <div className="card masuk" style={{ marginTop: 10 }}>
      <b>Pilih nomor WhatsApp</b>
      {nomor.map((n, i) => (
        <a key={n} href={tautanWa(n, pesan)} target="_blank" rel="noopener noreferrer">
          <button className="sec">Nomor {i + 1}: +{n}</button></a>))}
    </div>);
}
