-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus)

-- 1. Lowongan lengkap
alter table jobs
 add column jenis_kerja text default 'Penuh waktu', add column jumlah int default 1, add column fasilitas text,
 add column tanggung_jawab text, add column kota text, add column batas_daftar date, add column jarak_jauh boolean default false;
update jobs set kategori = case kategori
 when 'Imam masjid' then 'Imam dan ibadah' when 'Marbot masjid' then 'Pengurus masjid'
 when 'Pengajar pondok' then 'Pesantren' when 'Pengajar TPA' then 'Pendidikan Islam'
 when 'Privat bahasa Arab' then 'Pendidikan Islam' when 'Lainnya' then 'Administrasi dan operasional' else kategori end;

create or replace view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified,
  j.kota,j.jenis_kerja,j.jumlah,j.fasilitas,j.tanggung_jawab,j.jarak_jauh,j.batas_daftar
 from jobs j join profiles p on p.id=j.owner
 where j.aktif and j.expires_at>now() and (j.batas_daftar is null or j.batas_daftar>=current_date);
grant select on jobs_public to anon, authenticated;

drop function if exists buat_lowongan(text,text,text,text,text,text);
drop function if exists ubah_lowongan(bigint,text,text,text,text,text,text,boolean);
drop function if exists lowongan_saya();
drop function if exists pelamar_lowongan(bigint);

create function buat_lowongan(p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_jarak_jauh boolean,p_batas date,p_wa text)
returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='yayasan') then raise exception 'Hanya akun yayasan'; end if;
 insert into jobs(owner,judul,kategori,daerah,kota,jenis_kerja,jumlah,gaji,tanggung_jawab,syarat,fasilitas,jarak_jauh,batas_daftar)
 values(auth.uid(),p_judul,p_kategori,p_daerah,p_kota,p_jenis_kerja,greatest(coalesce(p_jumlah,1),1),p_gaji,p_tanggung_jawab,p_syarat,p_fasilitas,coalesce(p_jarak_jauh,false),p_batas)
 returning id into v;
 insert into job_contacts values(v,p_wa);
 return v;
end $$;

create function ubah_lowongan(p_id bigint,p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_jarak_jauh boolean,p_batas date,p_wa text,p_aktif boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 update jobs set judul=p_judul,kategori=p_kategori,daerah=p_daerah,kota=p_kota,jenis_kerja=p_jenis_kerja,
  jumlah=greatest(coalesce(p_jumlah,1),1),gaji=p_gaji,tanggung_jawab=p_tanggung_jawab,syarat=p_syarat,fasilitas=p_fasilitas,
  jarak_jauh=coalesce(p_jarak_jauh,false),batas_daftar=p_batas,aktif=p_aktif,
  expires_at=case when p_aktif then now()+interval '30 days' else expires_at end
 where id=p_id and owner=auth.uid();
 if not found then raise exception 'Lowongan tidak ditemukan'; end if;
 update job_contacts set wa=p_wa where job_id=p_id;
end $$;

-- 2. Lamaran bertahap (status + catatan internal + riwayat)
create table applications(
 id bigint generated always as identity primary key,
 user_id uuid not null references profiles(id) on delete cascade,
 job_id bigint not null references jobs(id) on delete cascade,
 pesan text,
 status text not null default 'Applied' check (status in ('Applied','Reviewed','Shortlisted','Interview','Accepted','Rejected','Hired')),
 catatan text, created_at timestamptz default now(), updated_at timestamptz default now(), unique(user_id,job_id));
create table application_history(id bigint generated always as identity primary key,
 application_id bigint references applications(id) on delete cascade, status text, created_at timestamptz default now());
alter table applications enable row level security;
alter table application_history enable row level security;
-- tanpa policy dan tanpa grant select: akses hanya lewat fungsi (catatan internal tidak bocor ke pelamar)

insert into applications(user_id,job_id,created_at) select user_id,job_id,created_at from unlocks where jenis='apply' on conflict do nothing;
insert into application_history(application_id,status) select id,'Applied' from applications;

create function lamar(p_job bigint,p_pesan text) returns void language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if not exists(select 1 from profiles where id=auth.uid() and role='ustadz') then raise exception 'Hanya akun ustadz yang dapat melamar'; end if;
 if not exists(select 1 from profiles where id=auth.uid() and coalesce(wa,'')<>'' and coalesce(nama,'')<>'') then
  raise exception 'Lengkapi profil dulu (nama dan nomor WA)'; end if;
 if not exists(select 1 from jobs_public where id=p_job) then raise exception 'Lowongan sudah ditutup'; end if;
 insert into applications(user_id,job_id,pesan) values(auth.uid(),p_job,p_pesan) on conflict (user_id,job_id) do nothing returning id into v;
 if v is null then raise exception 'Anda sudah melamar lowongan ini'; end if;
 insert into application_history(application_id,status) values(v,'Applied');
end $$;

create function lamaran_saya() returns table(id bigint,job_id bigint,judul text,yayasan text,daerah text,status text,tgl timestamptz,diperbarui timestamptz)
language sql security definer set search_path=public as $$
 select a.id,a.job_id,j.judul,p.nama,j.daerah,a.status,a.created_at,a.updated_at
 from applications a join jobs j on j.id=a.job_id join profiles p on p.id=j.owner
 where a.user_id=auth.uid() order by a.created_at desc;
$$;

create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,pendidikan text,pesantren text,keahlian text,
 hafalan int,pengalaman text,domisili text,wa text,bio text,pesan text,status text,catatan text,tgl timestamptz)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.domisili,p.wa,p.bio,a.pesan,a.status,a.catatan,a.created_at
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

create function ubah_status_lamaran(p_app bigint,p_status text,p_catatan text) returns void language plpgsql security definer set search_path=public as $$
declare v_old text;
begin
 select a.status into v_old from applications a join jobs j on j.id=a.job_id where a.id=p_app and j.owner=auth.uid();
 if not found then raise exception 'Lamaran tidak ditemukan'; end if;
 update applications set status=p_status,catatan=p_catatan,updated_at=now() where id=p_app;
 if v_old<>p_status then insert into application_history(application_id,status) values(p_app,p_status); end if;
end $$;

create function lowongan_saya() returns table(id bigint,judul text,kategori text,daerah text,kota text,jenis_kerja text,jumlah int,gaji text,
 tanggung_jawab text,syarat text,fasilitas text,jarak_jauh boolean,batas_daftar date,wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint)
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,j.kota,j.jenis_kerja,j.jumlah,j.gaji,j.tanggung_jawab,j.syarat,j.fasilitas,j.jarak_jauh,j.batas_daftar,
  c.wa,j.aktif,j.expires_at,j.created_at,(select count(*) from applications x where x.job_id=j.id)
 from jobs j left join job_contacts c on c.job_id=j.id where j.owner=auth.uid() order by j.created_at desc;
$$;

-- 3. Laporan lowongan
create table reports(id bigint generated always as identity primary key, reporter uuid references profiles(id) on delete set null,
 job_id bigint references jobs(id) on delete cascade, alasan text not null, detail text, status text not null default 'baru', created_at timestamptz default now());
alter table reports enable row level security;

create function lapor_lowongan(p_job bigint,p_alasan text,p_detail text) returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 insert into reports(reporter,job_id,alasan,detail) values(auth.uid(),p_job,p_alasan,p_detail);
end $$;

create function admin_laporan() returns table(id bigint,job_id bigint,judul text,alasan text,detail text,status text,created_at timestamptz)
language sql security definer set search_path=public as $$
 select r.id,r.job_id,j.judul,r.alasan,r.detail,r.status,r.created_at from reports r join jobs j on j.id=r.job_id
 where is_admin() order by (r.status='baru') desc, r.created_at desc limit 200;
$$;

create function admin_selesai_laporan(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Bukan admin'; end if; update reports set status='selesai' where id=p_id; end $$;

-- statistik admin memakai tabel lamaran baru
create or replace function admin_ringkas() returns table(ustadz bigint,yayasan bigint,lowongan_aktif bigint,lamaran bigint,ustadz_lengkap bigint)
language sql security definer set search_path=public as $$
 select (select count(*) from profiles where role='ustadz'),(select count(*) from profiles where role='yayasan'),
        (select count(*) from jobs where aktif and expires_at>now()),(select count(*) from applications),
        (select count(*) from profiles where role='ustadz' and coalesce(wa,'')<>'' and coalesce(nama,'')<>'')
 where is_admin();
$$;
create or replace function admin_lowongan()
returns table(id bigint,judul text,kategori text,daerah text,yayasan text,verified boolean,wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint)
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,p.nama,p.verified,c.wa,j.aktif,j.expires_at,j.created_at,(select count(*) from applications x where x.job_id=j.id)
 from jobs j join profiles p on p.id=j.owner left join job_contacts c on c.job_id=j.id where is_admin() order by j.created_at desc limit 200;
$$;

grant execute on function buat_lowongan(text,text,text,text,text,int,text,text,text,text,boolean,date,text) to authenticated;
grant execute on function ubah_lowongan(bigint,text,text,text,text,text,int,text,text,text,text,boolean,date,text,boolean) to authenticated;
grant execute on function lamar(bigint,text) to authenticated;
grant execute on function lamaran_saya() to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function ubah_status_lamaran(bigint,text,text) to authenticated;
grant execute on function lowongan_saya() to authenticated;
grant execute on function lapor_lowongan(bigint,text,text) to authenticated;
grant execute on function admin_laporan() to authenticated;
grant execute on function admin_selesai_laporan(bigint) to authenticated;
grant execute on function admin_ringkas() to authenticated;
grant execute on function admin_lowongan() to authenticated;
