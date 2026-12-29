import { SITE } from '../../../lib/supabase';
export const dynamic = 'force-dynamic';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export async function POST(req) {
  const rahasia = process.env.EMAIL_RAHASIA;
  if (!rahasia || req.headers.get('x-rahasia') !== rahasia) return new Response('Tidak diizinkan', { status: 401 });
  const kunci = process.env.BREVO_API_KEY;
  const pengirim = process.env.EMAIL_PENGIRIM;
  if (!kunci || !pengirim) return new Response('Email belum diatur', { status: 500 });
  let b;
  try { b = await req.json(); } catch { return new Response('Data tidak valid', { status: 400 }); }
  const to = String(b.to || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return new Response('Email tidak valid', { status: 400 });
  const tautan = typeof b.tautan === 'string' && b.tautan.startsWith('/') ? SITE + b.tautan : SITE;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:16px">
<h2 style="color:#0f6b4a;margin:0 0 8px">${esc(b.judul)}</h2>
<p style="font-size:15px;line-height:1.5">${esc(b.isi)}</p>
<p><a href="${tautan}" style="background:#15201b;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;display:inline-block">Buka Muslim Job</a></p>
<p style="color:#6b786f;font-size:12px">Anda menerima email ini karena memiliki akun Muslim Job. Untuk menghentikannya, matikan opsi notifikasi email di halaman Profil.</p></div>`;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': kunci, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: 'Muslim Job', email: pengirim }, to: [{ email: to }], subject: String(b.judul || 'Notifikasi Muslim Job').slice(0, 150), htmlContent: html }),
  });
  return new Response(r.ok ? 'ok' : 'gagal', { status: r.ok ? 200 : 502 });
}
