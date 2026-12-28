'use client';
export default function TombolMorph({ status = 'diam', onClick, children, disabled, kelas = '' }) {
  return (
    <div className="morph-wrap">
      <button className={`morph ${status} ${kelas}`} onClick={onClick} disabled={disabled || status === 'proses'} aria-busy={status === 'proses'}>
        <span className="m-teks">{children}</span>
        <span className="m-putar" aria-hidden="true" />
        <svg className="m-centang" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </button>
    </div>);
}
