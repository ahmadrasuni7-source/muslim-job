export async function generateMetadata({ params }) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  try {
    const r = await fetch(`${base}/rest/v1/jobs_public?id=eq.${encodeURIComponent(params.id)}&select=judul,yayasan,daerah,gaji,poster_path`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store' });
    const [j] = await r.json();
    if (!j) return { title: 'Lowongan - Muslim Job' };
    const gambar = j.poster_path ? `${base}/storage/v1/object/public/poster/${j.poster_path}` : undefined;
    const judul = `${j.judul} - ${j.yayasan}`;
    const deskripsi = `${j.daerah}${j.gaji ? ' - ' + j.gaji : ''}. Lamar lewat Muslim Job.`;
    return { title: judul, description: deskripsi, openGraph: { title: judul, description: deskripsi, images: gambar ? [gambar] : undefined } };
  } catch { return { title: 'Lowongan - Muslim Job' }; }
}
export default function Layout({ children }) { return children; }
