-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus)

-- 1. Kolom profil lengkap (pelamar dan lembaga) + status verifikasi
alter table profiles
 add column jenjang text, add column tahun_lulus int, add column bahasa_arab text, add column tahsin text,
 add column kemampuan text[] not null default '{}', add column pref_jenis text[] not null default '{}',
 add column pref_lokasi text, add column honor_harapan text, add column ketersediaan text, add column cv_url text,
 add column jenis_lembaga text, add column tahun_berdiri int, add column alamat text, add column website text, add column kontak_resmi text,
 add column verif_status text not null default 'belum' check (verif_status in ('belum','diperiksa','terverifikasi','ditolak')),
 add column verif_dokumen text, add column verif_catatan text;
update profiles set verif_status='terverifikasi' where verified;

-- 2. Notifikasi dalam aplikasi
create table notifications(id bigint generated always as identity primary key, user_id uuid references profiles(id) on delete cascade,
 judul text not null, isi text, tautan text, dibaca boolean not null default false, created_at timestamptz default now());
alter table notifications enable row level security;
create function notifikasi_saya() returns setof notifications language sql security definer set search_path=public as $$
 select * from notifications where user_id=auth.uid() order by created_at desc limit 30 $$;
create function jumlah_notifikasi() returns bigint language sql security definer set search_path=public as $$
 select count(*) from notifications where user_id=auth.uid() and not dibaca $$;
create function tandai_dibaca() returns void language sql security definer set search_path=public as $$
 update notifications set dibaca=true where user_id=auth.uid() and not dibaca $$;

-- 3. Simpan profil lengkap (tautan dibersihkan: hanya http/https)
create function simpan_profil_lengkap(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 update profiles set
  nama=p->>'nama', domisili=p->>'domisili', wa=p->>'wa', bio=p->>'bio',
  pendidikan=p->>'pendidikan', pesantren=p->>'pesantren', keahlian=p->>'keahlian',
  hafalan=nullif(p->>'hafalan','')::int, pengalaman=p->>'pengalaman',
  jenjang=p->>'jenjang', tahun_lulus=nullif(p->>'tahun_lulus','')::int,
  bahasa_arab=p->>'bahasa_arab', tahsin=p->>'tahsin',
  kemampuan=coalesce(array(select jsonb_array_elements_text(p->'kemampuan')),'{}'),
  pref_jenis=coalesce(array(select jsonb_array_elements_text(p->'pref_jenis')),'{}'),
  pref_lokasi=p->>'pref_lokasi', honor_harapan=p->>'honor_harapan', ketersediaan=p->>'ketersediaan',
  cv_url=case when p->>'cv_url' ~* '^https?://' then p->>'cv_url' else null end,
  jenis_lembaga=p->>'jenis_lembaga', tahun_berdiri=nullif(p->>'tahun_berdiri','')::int, alamat=p->>'alamat',
  website=case when p->>'website' ~* '^https?://' then p->>'website' else null end, kontak_resmi=p->>'kontak_resmi'
 where id=auth.uid();
end $$;

-- 4. Pengajuan dan keputusan verifikasi lembaga
create function ajukan_verifikasi(p_dokumen text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='yayasan') then raise exception 'Hanya akun yayasan'; end if;
 if p_dokumen is null or p_dokumen !~* '^https?://' then raise exception 'Isi tautan bukti (diawali https://)'; end if;
 if not exists(select 1 from profiles where id=auth.uid() and coalesce(nama,'')<>'' and coalesce(alamat,'')<>'' and coalesce(wa,'')<>'') then
  raise exception 'Lengkapi profil dulu (nama, alamat, dan nomor WA) lalu simpan'; end if;
 update profiles set verif_status='diperiksa', verif_dokumen=p_dokumen, verif_catatan=null where id=auth.uid() and verif_status<>'terverifikasi';
 insert into notifications(user_id,judul,isi,tautan) select id,'Pengajuan verifikasi baru','Ada lembaga yang mengajukan verifikasi','/admin' from profiles where is_admin;
end $$;

create function admin_set_verif(p_id uuid,p_status text,p_catatan text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 if p_status not in ('belum','diperiksa','terverifikasi','ditolak') then raise exception 'Status tidak valid'; end if;
 update profiles set verif_status=p_status, verified=(p_status='terverifikasi'), verif_catatan=p_catatan where id=p_id;
 insert into notifications(user_id,judul,isi,tautan) values(p_id,'Hasil verifikasi lembaga',
  case p_status when 'terverifikasi' then 'Lembaga Anda terverifikasi.' when 'ditolak' then 'Pengajuan belum disetujui. '||coalesce(p_catatan,'') else 'Status verifikasi: '||p_status end,'/profil');
end $$;

drop function if exists admin_pengguna(text);
create function admin_pengguna(p_q text default null)
returns table(id uuid,email text,role text,nama text,domisili text,wa text,verified boolean,created_at timestamptz,jenis_lembaga text,alamat text,verif_status text,verif_dokumen text)
language sql security definer set search_path=public as $$
 select p.id,u.email::text,p.role,p.nama,p.domisili,p.wa,p.verified,p.created_at,p.jenis_lembaga,p.alamat,p.verif_status,p.verif_dokumen
 from profiles p join auth.users u on u.id=p.id
 where is_admin() and (p_q is null or p_q='' or (coalesce(p.nama,'')||' '||coalesce(u.email,'')||' '||coalesce(p.domisili,'')) ilike '%'||p_q||'%')
 order by (p.verif_status='diperiksa') desc, p.created_at desc limit 200;
$$;

-- 5. Lowongan menampilkan info lembaga
create or replace view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified,
  j.kota,j.jenis_kerja,j.jumlah,j.fasilitas,j.tanggung_jawab,j.jarak_jauh,j.batas_daftar,
  p.jenis_lembaga,p.tahun_berdiri,p.website,p.bio as tentang_lembaga
 from jobs j join profiles p on p.id=j.owner
 where j.aktif and j.expires_at>now() and (j.batas_daftar is null or j.batas_daftar>=current_date);
grant select on jobs_public to anon, authenticated;

-- 6. Simpan lowongan
create table saved_jobs(user_id uuid references profiles(id) on delete cascade, job_id bigint references jobs(id) on delete cascade,
 created_at timestamptz default now(), primary key(user_id,job_id));
alter table saved_jobs enable row level security;
create function simpan_lowongan_toggle(p_job bigint) returns boolean language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if exists(select 1 from saved_jobs where user_id=auth.uid() and job_id=p_job) then
  delete from saved_jobs where user_id=auth.uid() and job_id=p_job; return false;
 else insert into saved_jobs(user_id,job_id) values(auth.uid(),p_job); return true; end if;
end $$;
create function apakah_tersimpan(p_job bigint) returns boolean language sql security definer set search_path=public as $$
 select exists(select 1 from saved_jobs where user_id=auth.uid() and job_id=p_job) $$;
create function lowongan_tersimpan() returns setof jobs_public language sql security definer set search_path=public as $$
 select jp.* from jobs_public jp join saved_jobs s on s.job_id=jp.id where s.user_id=auth.uid() order by s.created_at desc $$;

-- 7. Pelamar dan pencarian ustadz menampilkan profil lengkap
drop function if exists pelamar_lowongan(bigint);
create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,domisili text,wa text,bio text,pendidikan text,
 pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,cv_url text,pesan text,status text,catatan text,tgl timestamptz)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.domisili,p.wa,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,a.pesan,a.status,a.catatan,a.created_at
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

drop function if exists cari_ustadz(text,text);
create function cari_ustadz(p_daerah text default null,p_q text default null,p_kemampuan text default null)
returns table(id uuid,nama text,domisili text,bio text,pendidikan text,pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,
 bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],honor_harapan text,ketersediaan text,cv_url text)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url
 from profiles p
 where auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and p.role='ustadz' and p.tampil and coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>''
  and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_kemampuan is null or p_kemampuan='' or p_kemampuan=any(p.kemampuan))
  and (p_q is null or p_q='' or (coalesce(p.keahlian,'')||' '||coalesce(p.pesantren,'')||' '||coalesce(p.pendidikan,'')||' '||p.nama) ilike '%'||p_q||'%')
 order by p.created_at desc limit 50;
$$;

-- 8. Lamar dan ubah status kini mengirim notifikasi
create or replace function lamar(p_job bigint,p_pesan text) returns void language plpgsql security definer set search_path=public as $$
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
 insert into notifications(user_id,judul,isi,tautan)
  select j.owner,'Lamaran baru',coalesce((select nama from profiles where id=auth.uid()),'Seorang pelamar')||' melamar: '||j.judul,'/pelamar/'||j.id from jobs j where j.id=p_job;
end $$;

create or replace function ubah_status_lamaran(p_app bigint,p_status text,p_catatan text) returns void language plpgsql security definer set search_path=public as $$
declare v_old text;
begin
 select a.status into v_old from applications a join jobs j on j.id=a.job_id where a.id=p_app and j.owner=auth.uid();
 if not found then raise exception 'Lamaran tidak ditemukan'; end if;
 update applications set status=p_status,catatan=p_catatan,updated_at=now() where id=p_app;
 if v_old<>p_status then
  insert into application_history(application_id,status) values(p_app,p_status);
  insert into notifications(user_id,judul,isi,tautan)
   select a.user_id,'Status lamaran diperbarui',j.judul||': '||case p_status when 'Reviewed' then 'Ditinjau' when 'Shortlisted' then 'Masuk daftar pilihan'
    when 'Interview' then 'Diundang wawancara' when 'Accepted' then 'Diterima' when 'Rejected' then 'Tidak dilanjutkan' when 'Hired' then 'Mulai bekerja' else 'Terkirim' end,'/lamaran-saya'
   from applications a join jobs j on j.id=a.job_id where a.id=p_app;
 end if;
end $$;

grant execute on function notifikasi_saya() to authenticated;
grant execute on function jumlah_notifikasi() to authenticated;
grant execute on function tandai_dibaca() to authenticated;
grant execute on function simpan_profil_lengkap(jsonb) to authenticated;
grant execute on function ajukan_verifikasi(text) to authenticated;
grant execute on function admin_set_verif(uuid,text,text) to authenticated;
grant execute on function admin_pengguna(text) to authenticated;
grant execute on function simpan_lowongan_toggle(bigint) to authenticated;
grant execute on function apakah_tersimpan(bigint) to authenticated;
grant execute on function lowongan_tersimpan() to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function cari_ustadz(text,text,text) to authenticated;
grant execute on function lamar(bigint,text) to authenticated;
grant execute on function ubah_status_lamaran(bigint,text,text) to authenticated;
