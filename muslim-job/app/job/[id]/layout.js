import { SITE } from '../../../lib/supabase';
const TIPE = { 'Penuh waktu': 'FULL_TIME', 'Paruh waktu': 'PART_TIME', 'Kontrak': 'CONTRACTOR', 'Sementara': 'TEMPORARY', 'Freelance': 'CONTRACTOR', 'Relawan': 'VOLUNTEER' };
async function ambilJob(id) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  try {
    const r = await fetch(`${base}/rest/v1/jobs_public?id=eq.${encodeURIComponent(id)}&select=id,judul,yayasan,daerah,kota,gaji,gaji_min,gaji_max,tanggung_jawab,syarat,fasilitas,jenis_kerja,jarak_jauh,batas_daftar,created_at,poster_path,website`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store' });
    const [j] = await r.json();
    return j || null;
  } catch { return null; }
}
export async function generateMetadata({ params }) {
  const j = await ambilJob((await params).id);
  if (!j) return { title: 'Lowongan' };
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const gambar = j.poster_path ? `${base}/storage/v1/object/public/poster/${j.poster_path}` : '/logo.png';
  const judul = `${j.judul} - ${j.yayasan}`;
  const deskripsi = `${j.daerah}${j.gaji ? ' - ' + j.gaji : ''}. Lamar lewat Muslim Job.`;
  return { title: judul, description: deskripsi, alternates: { canonical: `/job/${j.id}` }, openGraph: { title: judul, description: deskripsi, images: [gambar] } };
}
export default async function Layout({ children, params }) {
  const j = await ambilJob((await params).id);
  let ld = null;
  if (j) {
    const deskripsi = [j.tanggung_jawab, j.syarat, j.fasilitas].filter(Boolean).join('\n\n') || j.judul;
    ld = {
      '@context': 'https://schema.org', '@type': 'JobPosting', title: j.judul, description: deskripsi, datePosted: j.created_at,
      ...(j.batas_daftar ? { validThrough: j.batas_daftar } : {}),
      employmentType: TIPE[j.jenis_kerja] || 'OTHER',
      identifier: { '@type': 'PropertyValue', name: 'Muslim Job', value: String(j.id) },
      hiringOrganization: { '@type': 'Organization', name: j.yayasan, ...(j.website ? { sameAs: j.website } : {}) },
      jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.kota || undefined, addressRegion: j.daerah, addressCountry: 'ID' } },
      ...(j.jarak_jauh ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'ID' } } : {}),
      ...(j.gaji_min ? { baseSalary: { '@type': 'MonetaryAmount', currency: 'IDR', value: { '@type': 'QuantitativeValue', minValue: j.gaji_min, ...(j.gaji_max ? { maxValue: j.gaji_max } : {}), unitText: 'MONTH' } } } : {}),
      url: `${SITE}/job/${j.id}`,
    };
  }
  return (<>
    {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
    {children}
  </>);
}
