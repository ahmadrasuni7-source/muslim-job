'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

const KEY = 'muslimjob-rekrutmen-v1';

const AWAL = {
  institusi: [],
  komunitas: [],
  mitra: [],
  aktivitas: []
};

const TAB = [
  ['ringkas', 'Ringkasan'],
  ['institusi', 'Institusi'],
  ['komunitas', 'Komunitas'],
  ['mitra', 'Mitra'],
  ['aktivitas', 'Aktivitas']
];

const PROVINSI = [
  'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau',
  'Kepulauan Riau', 'Jambi', 'Sumatera Selatan',
  'Kepulauan Bangka Belitung', 'Bengkulu', 'Lampung',
  'DKI Jakarta', 'Jawa Barat', 'Banten', 'Jawa Tengah',
  'DI Yogyakarta', 'Jawa Timur', 'Bali',
  'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
  'Kalimantan Barat', 'Kalimantan Tengah',
  'Kalimantan Selatan', 'Kalimantan Timur',
  'Kalimantan Utara', 'Sulawesi Utara', 'Gorontalo',
  'Sulawesi Tengah', 'Sulawesi Barat',
  'Sulawesi Selatan', 'Sulawesi Tenggara',
  'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat',
  'Papua Selatan', 'Papua Tengah', 'Papua Pegunungan',
  'Papua Barat Daya'
];

const LABEL = {
  institusi: 'Institusi pendidikan',
  komunitas: 'Komunitas',
  mitra: 'Mitra perekrut',
  aktivitas: 'Aktivitas rekrutmen'
};

const kosong = {
  institusi: {
    nama: '',
    jenis: 'Pesantren',
    provinsi: '',
    kota: '',
    kontak: '',
    status: 'Belum dihubungi',
    catatan: ''
  },
  komunitas: {
    nama: '',
    platform: 'WhatsApp',
    provinsi: '',
    kontak: '',
    status: 'Belum dihubungi',
    catatan: ''
  },
  mitra: {
    nama: '',
    provinsi: '',
    kontak: '',
    status: 'Prospek',
    jumlah: 0,
    catatan: ''
  },
  aktivitas: {
    tanggal: new Date().toISOString().slice(0, 10),
    jenis: 'Menghubungi institusi',
    target: '',
    hasil: '',
    pendaftar: 0,
    catatan: ''
  }
};

const uid = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function RekrutmenAdmin() {
  const router = useRouter();

  const [izin, setIzin] = useState(null);
  const [tab, setTab] = useState('ringkas');
  const [db, setDb] = useState(AWAL);
  const [siap, setSiap] = useState(false);
  const [form, setForm] = useState(null);
  const [jenis, setJenis] = useState('institusi');
  const [cari, setCari] = useState('');
  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);

  useEffect(() => {
    (async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      const { data } = await supabase.rpc('admin_ringkas');

      if (!data?.length) {
        setIzin(false);
        return;
      }

      setIzin(true);

      try {
        const raw = localStorage.getItem(KEY);

        if (raw) {
          const parsed = JSON.parse(raw);
          setDb({ ...AWAL, ...parsed });
        }
      } catch {}

      setSiap(true);
    })();
  }, [router]);

  useEffect(() => {
    if (siap) {
      localStorage.setItem(KEY, JSON.stringify(db));
    }
  }, [db, siap]);

  const simpan = () => {
    if (!form) return;

    const item = {
      ...form.data,
      id: form.id || uid(),
      updatedAt: new Date().toISOString()
    };

    setDb(v => ({
      ...v,
      [jenis]: form.id
        ? v[jenis].map(x => x.id === form.id ? item : x)
        : [item, ...v[jenis]]
    }));

    setForm(null);
    setPesan('Data disimpan di penyimpanan browser ini.');
  };

  const hapus = (k, id) => {
    if (confirm('Hapus catatan ini?')) {
      setDb(v => ({
        ...v,
        [k]: v[k].filter(x => x.id !== id)
      }));
    }
  };

  const edit = (k, item) => {
    setJenis(k);
    setForm({
      id: item.id,
      data: { ...kosong[k], ...item }
    });
  };

  const tambah = k => {
    setJenis(k);
    setForm({
      id: null,
      data: { ...kosong[k] }
    });
  };

  const totalPendaftar = useMemo(
    () => db.aktivitas.reduce(
      (a, x) => a + (Number(x.pendaftar) || 0),
      0
    ),
    [db]
  );

  const stats = [
    ['Institusi dicatat', db.institusi.length],
    ['Komunitas dicatat', db.komunitas.length],
    ['Mitra perekrut', db.mitra.length],
    ['Pendaftar dari aktivitas', totalPendaftar]
  ];

  const exportExcel = async () => {
    setSibuk(true);

    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();

      for (const k of Object.keys(AWAL)) {
        const rows = db[k].map(
          ({ id, updatedAt, ...x }) => x
        );

        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.json_to_sheet(
            rows.length ? rows : [{ informasi: 'Belum ada data' }]
          ),
          k.slice(0, 31)
        );
      }

      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet([
          ['Target operasional', 'Target'],
          ['Pendaftar kandidat', 300],
          ['Profil terverifikasi', 200],
          ['Mitra aktif', 20],
          ['Komunitas dijangkau', 100],
          ['Pendaftar tercatat dari aktivitas', totalPendaftar]
        ]),
        'Target'
      );

      XLSX.writeFile(
        wb,
        `rekrutmen-muslimjob-${new Date().toISOString().slice(0, 10)}.xlsx`
      );

      setPesan('File Excel berhasil disiapkan.');
    } catch (e) {
      setPesan(e.message || 'Gagal mengekspor Excel.');
    }

    setSibuk(false);
  };

  if (izin === null) {
    return <div className="card skel" />;
  }

  if (!izin) {
    return <p className="mu">Halaman ini khusus admin.</p>;
  }

  const daftar =
    tab === 'institusi' ||
    tab === 'komunitas' ||
    tab === 'mitra';

  const rows = daftar
    ? db[tab].filter(x =>
        JSON.stringify(x).toLowerCase().includes(cari.toLowerCase())
      )
    : db.aktivitas.filter(x =>
        JSON.stringify(x).toLowerCase().includes(cari.toLowerCase())
      );

  const field = (label, key, type = 'text', options = null) => (
    <label
      className="mu"
      style={{
        display: 'block',
        marginBottom: 8
      }}
    >
      {label}

      {options ? (
        <select
          value={form.data[key] ?? ''}
          onChange={e =>
            setForm(f => ({
              ...f,
              data: {
                ...f.data,
                [key]: e.target.value
              }
            }))
          }
        >
          <option value="">Pilih...</option>

          {options.map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={form.data[key] ?? ''}
          onChange={e =>
            setForm(f => ({
              ...f,
              data: {
                ...f.data,
                [key]:
                  type === 'number'
                    ? Number(e.target.value)
                    : e.target.value
              }
            }))
          }
        />
      )}
    </label>
  );

  return (
    <div className="halaman">

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <Link href="/admin" className="mu">
            ← Kembali ke Admin
          </Link>

          <h2 style={{ marginBottom: 4 }}>
            Rekrutmen Kandidat Nasional
          </h2>

          <p className="mu" style={{ marginTop: 0 }}>
            Ruang kerja operasional untuk membangun jaringan
            tenaga pendidik Islam seluruh Indonesia.
          </p>
        </div>

        <button
          style={{ width: 'auto' }}
          onClick={exportExcel}
          disabled={sibuk}
        >
          {sibuk ? 'Menyiapkan...' : 'Export Excel'}
        </button>
      </div>

      <div
        className="ajak"
        style={{ marginBottom: 14 }}
      >
        Data di halaman ini terpisah dari database utama
        Muslim Job. Catatan disimpan di browser/perangkat
        yang digunakan, bukan disinkronkan ke admin lain.
        Ekspor Excel secara berkala untuk cadangan dan
        berbagi pekerjaan.
      </div>

      <div className="chips">
        {TAB.map(([k, n]) => (
          <button
            key={k}
            className={`chip${tab === k ? ' on' : ''}`}
            onClick={() => {
              setTab(k);
              setForm(null);
              setCari('');
            }}
          >
            {n}
          </button>
        ))}
      </div>

      {pesan && <p className="tag">{pesan}</p>}

      {tab === 'ringkas' && (
        <>
          <div className="grid-stat">
            {stats.map(([n, v]) => (
              <div className="card" key={n}>
                <div className="mu">{n}</div>
                <h2 style={{ margin: '5px 0 0' }}>
                  {v}
                </h2>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>
              Target operasional 30 hari
            </h3>

            {[
              ['Pendaftar kandidat', 300],
              ['Profil terverifikasi', 200],
              ['Mitra komunitas aktif', 20],
              ['Komunitas dijangkau', 100]
            ].map(([n, v]) => {
              const progress =
                n === 'Pendaftar kandidat'
                  ? totalPendaftar
                  : n === 'Mitra komunitas aktif'
                    ? db.mitra.filter(
                        x => x.status === 'Aktif'
                      ).length
                    : n === 'Komunitas dijangkau'
                      ? db.komunitas.filter(
                          x =>
                            x.status === 'Sudah dihubungi' ||
                            x.status === 'Bersedia membagikan'
                        ).length
                      : 0;

              return (
                <div key={n} style={{ margin: '14px 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8
                    }}
                  >
                    <b>{n}</b>
                    <span className="mu">Target {v}</span>
                  </div>

                  <div className="progres">
                    <span
                      style={{
                        width: `${Math.min(
                          100,
                          (progress / v) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              );
            })}

            <p className="mu">
              Progress pendaftar di sini dihitung dari kolom
              pendaftar pada catatan aktivitas. Verifikasi
              profil kandidat tetap dipantau di menu Admin utama.
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>
              Mulai dari sini
            </h3>

            <p className="mu">
              Catat pesantren dan kampus yang akan dihubungi,
              kumpulkan komunitas yang relevan, lalu catat
              setiap tindak lanjut.
            </p>

            <div className="row">
              <button
                onClick={() => {
                  setTab('institusi');
                  tambah('institusi');
                }}
              >
                Tambah institusi
              </button>

              <button
                className="sec"
                onClick={() => {
                  setTab('aktivitas');
                  tambah('aktivitas');
                }}
              >
                Catat aktivitas
              </button>
            </div>
          </div>
        </>
      )}

      {daftar && (
        <>
          <div className="row" style={{ alignItems: 'center' }}>
            <input
              placeholder={`Cari ${LABEL[tab].toLowerCase()}...`}
              value={cari}
              onChange={e => setCari(e.target.value)}
            />

            <button
              style={{ marginTop: 0 }}
              onClick={() => tambah(tab)}
            >
              + Tambah
            </button>
          </div>

          <p className="mu">{rows.length} catatan</p>

          {rows.length === 0 ? (
            <div className="card mu">
              Belum ada data. Tambahkan catatan pertama
              untuk mulai membangun jaringan.
            </div>
          ) : (
            rows.map(x => (
              <div className="card masuk" key={x.id}>
                <b>{x.nama}</b>

                <div className="mu">
                  {[
                    x.jenis,
                    x.platform,
                    x.kota,
                    x.provinsi
                  ].filter(Boolean).join(' · ')}
                </div>

                <div className="mu">
                  Kontak: {x.kontak || 'Belum dicatat'}
                </div>

                <div style={{ margin: '8px 0' }}>
                  <span className="tag">
                    {x.status || 'Belum ada status'}
                  </span>

                  {x.jumlah !== undefined && (
                    <span className="tag">
                      {x.jumlah} pendaftar
                    </span>
                  )}
                </div>

                {x.catatan && (
                  <p className="mu">{x.catatan}</p>
                )}

                <div className="row">
                  <button
                    className="sec"
                    onClick={() => edit(tab, x)}
                  >
                    Ubah
                  </button>

                  <button
                    className="sec"
                    onClick={() => hapus(tab, x.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {tab === 'aktivitas' && (
        <>
          <div className="row">
            <input
              placeholder="Cari aktivitas atau target..."
              value={cari}
              onChange={e => setCari(e.target.value)}
            />

            <button
              style={{ marginTop: 0 }}
              onClick={() => tambah('aktivitas')}
            >
              + Catat aktivitas
            </button>
          </div>

          <p className="mu">
            {rows.length} aktivitas · {totalPendaftar} pendaftar tercatat
          </p>

          {rows.length === 0 ? (
            <div className="card mu">
              Belum ada aktivitas yang dicatat.
            </div>
          ) : (
            rows.map(x => (
              <div className="card masuk" key={x.id}>
                <b>{x.jenis}</b>

                <div className="mu">
                  {x.tanggal} · {x.target || 'Target belum diisi'}
                </div>

                <p style={{ margin: '8px 0' }}>
                  {x.hasil || 'Belum ada hasil'}
                </p>

                <span className="tag">
                  {Number(x.pendaftar) || 0} pendaftar
                </span>

                {x.catatan && (
                  <p className="mu">{x.catatan}</p>
                )}

                <div className="row">
                  <button
                    className="sec"
                    onClick={() => edit('aktivitas', x)}
                  >
                    Ubah
                  </button>

                  <button
                    className="sec"
                    onClick={() => hapus('aktivitas', x.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {form && (
        <div
          className="sheet-latar"
          onClick={() => setForm(null)}
        >
          <div
            className="sheet"
            onClick={e => e.stopPropagation()}
          >
            <div className="sheet-pegangan" />

            <h2>
              {form.id ? 'Ubah' : 'Tambah'} {LABEL[jenis]}
            </h2>

            {jenis === 'institusi' && (
              <>
                {field('Nama institusi', 'nama')}

                {field(
                  'Jenis institusi',
                  'jenis',
                  'text',
                  [
                    'Pesantren',
                    'Kampus Islam',
                    'Universitas',
                    'Sekolah Islam',
                    'Madrasah',
                    'Lembaga tahfidz',
                    'Lainnya'
                  ]
                )}

                {field(
                  'Provinsi',
                  'provinsi',
                  'text',
                  PROVINSI
                )}

                {field('Kota/kabupaten', 'kota')}
                {field('Kontak admin / email / WhatsApp', 'kontak')}

                {field(
                  'Status',
                  'status',
                  'text',
                  [
                    'Belum dihubungi',
                    'Sudah dihubungi',
                    'Tertarik bekerja sama',
                    'Tidak merespons',
                    'Tidak berminat'
                  ]
                )}

                {field('Catatan', 'catatan')}
              </>
            )}

            {jenis === 'komunitas' && (
              <>
                {field('Nama komunitas/grup', 'nama')}

                {field(
                  'Platform',
                  'platform',
                  'text',
                  [
                    'WhatsApp',
                    'Telegram',
                    'Facebook',
                    'Instagram',
                    'Lainnya'
                  ]
                )}

                {field('Provinsi/cakupan', 'provinsi')}
                {field('Kontak admin', 'kontak')}

                {field(
                  'Status',
                  'status',
                  'text',
                  [
                    'Belum dihubungi',
                    'Sudah dihubungi',
                    'Bersedia membagikan',
                    'Menolak',
                    'Tidak merespons'
                  ]
                )}

                {field('Catatan', 'catatan')}
              </>
            )}

            {jenis === 'mitra' && (
              <>
                {field('Nama mitra', 'nama')}

                {field(
                  'Provinsi',
                  'provinsi',
                  'text',
                  PROVINSI
                )}

                {field('Kontak', 'kontak')}

                {field(
                  'Status',
                  'status',
                  'text',
                  [
                    'Prospek',
                    'Dihubungi',
                    'Aktif',
                    'Tidak aktif'
                  ]
                )}

                {field(
                  'Jumlah pendaftar yang diajak',
                  'jumlah',
                  'number'
                )}

                {field('Catatan', 'catatan')}
              </>
            )}

            {jenis === 'aktivitas' && (
              <>
                {field('Tanggal', 'tanggal', 'date')}

                {field(
                  'Jenis aktivitas',
                  'jenis',
                  'text',
                  [
                    'Menghubungi institusi',
                    'Menghubungi admin komunitas',
                    'Posting media sosial',
                    'Menghubungi mitra',
                    'Follow-up',
                    'Kegiatan lainnya'
                  ]
                )}

                {field('Target/nama pihak', 'target')}
                {field('Hasil aktivitas', 'hasil')}

                {field(
                  'Juml
