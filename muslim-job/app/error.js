'use client';
export default function Error({ reset }) {
  return (
    <div className="card masuk" style={{ textAlign: 'center', padding: 28 }}>
      <h2 style={{ marginBottom: 6 }}>Terjadi kesalahan</h2>
      <p className="mu">Silakan coba lagi. Jika terus terjadi, hubungi admin.</p>
      <button onClick={() => reset()}>Coba lagi</button>
    </div>);
}
