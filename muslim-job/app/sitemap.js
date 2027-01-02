import { SITE } from '../lib/supabase';
export const revalidate = 3600;
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const statis = ['', '/lowongan', '/tentang', '/gabung-lembaga', '/untuk-ustadz', '/syarat', '/privasi', '/infaq'].map(p => ({ url: `${SITE}${p}`, changeFrequency: p === '' ? 'daily' : 'monthly', priority: p === '' ? 1 : 0.3 }));
  try {
    const r = await fetch(`${base}/rest/v1/jobs_public?select=id,created_at&order=created_at.desc&limit=1000`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 3600 } });
    const jobs = await r.json();
    return [...statis, ...(Array.isArray(jobs) ? jobs.map(j => ({ url: `${SITE}/job/${j.id}`, lastModified: j.created_at, changeFrequency: 'weekly', priority: 0.8 })) : [])];
  } catch { return statis; }
}
