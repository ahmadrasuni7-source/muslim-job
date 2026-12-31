-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v14 sudah sukses.
-- Hanya MENAMBAH kolom/tabel/fungsi; data yang ada tidak dihapus.

-- 1. Status pernikahan dan lembaga/yayasan ustadz
alter table profiles
 add column status_nikah text check (status_nikah in ('menikah','belum menikah')),
 add column lembaga_asal text;

create function simpan_profil_tambahan(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 update profiles set
  status_nikah=case when p->>'status_nikah' in ('menikah','belum menikah') then p->>'status_nikah' end,
  lembaga_asal=left(nullif(trim(coalesce(p->>'lembaga_asal','')),''),150)
 where id=auth.uid();
end $$;

-- 2. Kategori lowongan yang bisa ditambah admin
create table kategori(nama text primary key, urut int not null default 0, aktif boolean not null default true);
alter table kategori enable row level security;
insert into kategori(nama,urut) values ('Imam dan ibadah',1),('Pengurus masjid',2),('Pendidikan Islam',3),('Pesantren',4),
 ('Dakwah',5),('Syariah dan sosial',6),('Administrasi dan operasional',7),('Digital dan kreatif',8);

create function daftar_kategori() returns setof text language sql security definer stable set search_path=public as $$
 select nama from kategori where aktif order by urut,nama $$;

create function admin_kategori() returns table(nama text,urut int,aktif boolean,jumlah_lowongan bigint) language sql security definer set search_path=public as $$
 select k.nama,k.urut,k.aktif,(select count(*) from jobs j where j.kategori=k.nama) from kategori k where is_admin() order by k.urut,k.nama $$;

create function admin_tambah_kategori(p_nama text) returns void language plpgsql security definer set search_path=public as $$
declare v text := trim(coalesce(p_nama,''));
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 if length(v)<3 or length(v)>40 then raise exception 'Nama kategori 3 sampai 40 huruf'; end if;
 if exists(select 1 from kategori where lower(nama)=lower(v)) then raise exception 'Kategori sudah ada'; end if;
 insert into kategori(nama,urut) values(v,(select coalesce(max(urut),0)+1 from kategori));
end $$;

create function admin_set_kategori(p_nama text,p_aktif boolean) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 update kategori set aktif=p_aktif where nama=p_nama;
end $$;

-- 3. Statistik publik tidak lagi memuat infaq (infaq hanya terlihat admin)
drop function if exists statistik_publik();
create function statistik_publik() returns table(lowongan bigint,ustadz bigint,yayasan bigint,diterima bigint)
language sql security definer set search_path=public as $$
 select (select count(*) from jobs_public),
  (select count(*) from profiles where role='ustadz'),
  (select count(*) from profiles where role='yayasan'),
  (select count(*) from applications where konfirmasi_ustadz)
$$;

-- 4. Statistik lengkap untuk admin
create function admin_statistik() returns jsonb language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 return jsonb_build_object(
  'ustadz',(select jsonb_build_object('total',count(*),
     'minggu',count(*) filter (where created_at>now()-interval '7 days'),
     'bulan',count(*) filter (where created_at>now()-interval '30 days'),
     'lengkap',count(*) filter (where coalesce(nama,'')<>'' and coalesce(wa,'')<>'' and coalesce(domisili,'')<>''),
     'menikah',count(*) filter (where status_nikah='menikah'),
     'belum_menikah',count(*) filter (where status_nikah='belum menikah')) from profiles where role='ustadz'),
  'lembaga',(select jsonb_build_object('total',count(*),
     'minggu',count(*) filter (where created_at>now()-interval '7 days'),
     'bulan',count(*) filter (where created_at>now()-interval '30 days'),
     'terverifikasi',count(*) filter (where verified),
     'punya_lowongan',count(*) filter (where exists(select 1 from jobs j where j.owner=profiles.id and j.aktif and j.expires_at>now()))) from profiles where role='yayasan'),
  'lowongan',(select jsonb_build_object('total',count(*),
     'tayang',count(*) filter (where aktif and expires_at>now()),
     'tutup',count(*) filter (where not aktif or expires_at<=now()),
     'ketemu',count(*) filter (where exists(select 1 from applications a where a.job_id=jobs.id and a.status in ('Accepted','Hired')))) from jobs),
  'lamaran',(select jsonb_build_object('total',count(*),
     'diterima',count(*) filter (where status in ('Accepted','Hired')),
     'terkonfirmasi',count(*) filter (where konfirmasi_ustadz),
     'ditolak',count(*) filter (where status='Rejected')) from applications),
  'infaq_bulan',(select coalesce(sum(nominal),0) from infaq where status='diterima' and date_trunc('month',created_at)=date_trunc('month',now())),
  'bulanan',(select jsonb_agg(jsonb_build_object('bulan',to_char(m,'YYYY-MM'),
     'ustadz',(select count(*) from profiles where role='ustadz' and date_trunc('month',created_at)=m),
     'lembaga',(select count(*) from profiles where role='yayasan' and date_trunc('month',created_at)=m),
     'ketemu',(select count(*) from applications where status in ('Accepted','Hired') and date_trunc('month',coalesce(terkonfirmasi_at,updated_at))=m)) order by m)
     from generate_series(date_trunc('month',now())-interval '5 months',date_trunc('month',now()),interval '1 month') m)
 );
end $$;

-- 5. Profil, pelamar, dan pencarian ustadz: tambah status pernikahan dan lembaga
drop function if exists profil_ustadz(uuid);
create function profil_ustadz(p_id uuid) returns table(id uuid,nama text,domisili text,kabupaten text,umur int,bio text,pendidikan text,pesantren text,
 keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,foto_path text,cv_path text,cv_url text,sosmed jsonb,wa text,email text,pelamar boolean,status_nikah text,lembaga_asal text)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.kabupaten,case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.bio,p.pendidikan,
  p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,
  p.foto_path,p.cv_path,p.cv_url,p.sosmed,case when ap.ok then p.wa end,case when ap.ok then u.email::text end,ap.ok,p.status_nikah,p.lembaga_asal
 from profiles p join auth.users u on u.id=p.id
 cross join lateral (select exists(select 1 from applications a join jobs j on j.id=a.job_id where a.user_id=p.id and j.owner=auth.uid()) as ok) ap
 where p.id=p_id and p.role='ustadz' and auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and (p.tampil or ap.ok)
$$;

drop function if exists pelamar_lowongan(bigint);
create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,domisili text,wa text,bio text,pendidikan text,
 pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,cv_url text,pesan text,status text,catatan text,tgl timestamptz,sosmed jsonb,umur int,foto_path text,cv_path text,
 konfirmasi_ustadz boolean,status_nikah text,lembaga_asal text)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.domisili,p.wa,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,a.pesan,a.status,a.catatan,a.created_at,p.sosmed,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.foto_path,p.cv_path,a.konfirmasi_ustadz,p.status_nikah,p.lembaga_asal
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

drop function if exists cari_ustadz(text,text,text);
create function cari_ustadz(p_daerah text default null,p_q text default null,p_kemampuan text default null,p_status text default null)
returns table(id uuid,nama text,domisili text,bio text,pendidikan text,pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,
 bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],honor_harapan text,ketersediaan text,cv_url text,sosmed jsonb,umur int,foto_path text,cv_path text,
 status_nikah text,lembaga_asal text)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,p.sosmed,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.foto_path,p.cv_path,p.status_nikah,p.lembaga_asal
 from profiles p
 where auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and p.role='ustadz' and p.tampil and coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>''
  and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_kemampuan is null or p_kemampuan='' or p_kemampuan=any(p.kemampuan))
  and (p_status is null or p_status='' or p.status_nikah=p_status)
  and (p_q is null or p_q='' or (coalesce(p.keahlian,'')||' '||coalesce(p.pesantren,'')||' '||coalesce(p.lembaga_asal,'')||' '||coalesce(p.pendidikan,'')||' '||p.nama) ilike '%'||p_q||'%')
 order by p.created_at desc limit 50;
$$;

-- 6. Cadangan Excel memuat kolom baru
create or replace function admin_cadangan() returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 select jsonb_build_object(
  'pengguna',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select p.id,u.email,p.role,p.nama,p.tgl_lahir,p.status_nikah,p.domisili,p.kabupaten,p.kecamatan,p.alamat,p.maps_url,p.wa,p.wa_lain,p.jenis_lembaga,p.tahun_berdiri,
     p.jenjang,p.pendidikan,p.pesantren,p.lembaga_asal,p.keahlian,p.hafalan,p.pengalaman,p.kemampuan,p.verif_status,p.verified,p.koin,p.created_at
    from profiles p join auth.users u on u.id=p.id order by p.created_at) x),
  'lowongan',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select j.id,py.nama as lembaga,j.judul,j.kategori,j.jenis_kerja,j.daerah,j.kota,j.gaji,j.gaji_min,j.gaji_max,j.jumlah,j.aktif,j.batas_daftar,j.expires_at,j.created_at,c.wa
    from jobs j join profiles py on py.id=j.owner left join job_contacts c on c.job_id=j.id order by j.created_at) x),
  'lamaran',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select a.id,pu.nama as ustadz,j.judul as lowongan,py.nama as lembaga,a.status,a.konfirmasi_ustadz,a.created_at,a.updated_at
    from applications a join profiles pu on pu.id=a.user_id join jobs j on j.id=a.job_id join profiles py on py.id=j.owner order by a.created_at) x),
  'infaq',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select i.id,p.nama,i.nominal,i.status,i.catatan,i.created_at from infaq i left join profiles p on p.id=i.user_id order by i.created_at) x),
  'laporan',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select r.id,j.judul as lowongan,r.alasan,r.detail,r.status,r.created_at from reports r left join jobs j on j.id=r.job_id order by r.created_at) x),
  'kategori',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (select nama,urut,aktif from kategori order by urut) x)
 ) into r;
 return r;
end $$;

grant execute on function simpan_profil_tambahan(jsonb) to authenticated;
grant execute on function daftar_kategori() to anon, authenticated;
grant execute on function admin_kategori() to authenticated;
grant execute on function admin_tambah_kategori(text) to authenticated;
grant execute on function admin_set_kategori(text,boolean) to authenticated;
grant execute on function statistik_publik() to anon, authenticated;
grant execute on function admin_statistik() to authenticated;
grant execute on function profil_ustadz(uuid) to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function cari_ustadz(text,text,text,text) to authenticated;
grant execute on function admin_cadangan() to authenticated;
