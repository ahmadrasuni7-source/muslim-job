'use client';
export default function NomorLain({ nilai, onChange, maks = 3 }) {
  return (<>
    {nilai.map((n, i) => (
      <div key={i} style={{ display: 'flex', gap: 8 }}>
        <input placeholder="Nomor HP/WA lain" value={n} onChange={e => onChange(nilai.map((x, j) => (j === i ? e.target.value : x)))} />
        <button type="button" className="sec" style={{ width: 'auto', margin: '0 0 8px', padding: '0 14px' }} onClick={() => onChange(nilai.filter((_, j) => j !== i))}>Hapus</button>
      </div>))}
    {nilai.length < maks && <button type="button" className="sec" onClick={() => onChange([...nilai, ''])}>+ Tambah nomor</button>}
  </>);
}
