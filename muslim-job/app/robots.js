import { SITE } from '../lib/supabase';
export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/profil', '/notifikasi', '/lamaran-saya', '/tersimpan', '/pelamar', '/edit', '/pasang', '/lowongan-saya', '/cari-ustadz', '/ustadz', '/atur-sandi', '/lupa-sandi', '/login'] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
