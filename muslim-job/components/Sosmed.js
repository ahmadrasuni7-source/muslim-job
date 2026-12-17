import { SOSMED, linkSosmed } from '../lib/supabase';
export default function Sosmed({ data }) {
  const ada = SOSMED.map(s => ({ ...s, href: linkSosmed(s.k, data?.[s.k]) })).filter(s => s.href);
  if (!ada.length) return null;
  return (<p style={{ margin: '8px 0 0' }}>
    {ada.map(s => <a key={s.k} href={s.href} target="_blank" rel="noopener noreferrer" className="tag" style={{ textDecoration: 'underline' }}>{s.n}</a>)}
  </p>);
}
