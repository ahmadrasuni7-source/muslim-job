'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, urlBerkas } from '../../../lib/supabase';
import KartuUstadz from '../../../components/KartuUstadz';
import TombolHubungi from '../../../components/TombolHubungi';
export default function ProfilUstadz() {
  const { id } = useParams(); const router = useRouter();
  const [p, setP] = useState(null); const [berkas, setBerkas] = useState({});
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data } = await supabase.rpc('profil_ustadz', { p_id: id });
      const x = data?.[0] || false;
      setP(x);
      if (x) {
        const [foto, cv] = await Promise.all([urlBerkas('foto', [x.foto_path]), urlBerkas('cv', [x.cv_path])]);
        setBerkas({ foto: foto[x.foto_path], cv: cv[x.cv_path] });
      }
    })();
  }, [id, router]);
  if (p === null) return <div className="card skel" style={{ height: 200 }} />;
  if (p === false) return <p className="mu">Profil tidak tersedia. Halaman ini khusus akun yayasan, dan hanya untuk ustadz yang melamar atau menampilkan profilnya.</p>;
  return (<>
    <h2>Profil ustadz</h2>
    <KartuUstadz p={p} foto={berkas.foto} cvUrl={berkas.cv}>
      {p.pelamar && <div style={{ marginTop: 8 }}>
        {p.email && <p style={{ margin: '4px 0 0' }}><b>Email:</b> {p.email}</p>}
        {p.wa && <p style={{ margin: '4px 0 0' }}><b>WhatsApp:</b> +{p.wa}</p>}</div>}
      <TombolHubungi id={p.id} nama={p.nama} />
    </KartuUstadz>
  </>);
}
