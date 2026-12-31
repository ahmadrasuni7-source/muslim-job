-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v10 sudah sukses.
-- Hanya MENAMBAH kolom/tabel/fungsi; tidak ada data yang dihapus.

-- 1. Konfirmasi dua pihak + catatan infaq
alter table applications add column konfirmasi_ustadz boolean not null default false, add column terkonfirmasi_at timestamptz;

create table infaq(
 id bigint generated always as identity primary key,
 user_id uuid references profiles(id) on delete set null,
 app_id bigint references applications(id) on delete set null,
 nominal bigint not null check (nominal>0),
 catatan text,
 status text not null default 'menunggu' check (status in ('menunggu','diterima','ditolak')),
 created_at timestamptz default now());
alter table infaq enable row level security;
insert into pengaturan values('infaq_rekening','') on conflict do nothing;

create function info_infaq() returns text language sql security definer stable set search_path=public as $$
 select coalesce((select nilai from pengaturan where kunci='infaq_rekening'),'') $$;

create function statistik_publik() returns table(lowongan bigint,ustadz bigint,yayasan bigint,diterima bigint,infaq_bulan bigint)
language sql security definer set search_path=public as $$
 select (select count(*) from jobs_public),
  (select count(*) from profiles where role='ustadz'),
  (select count(*) from profiles where role='yayasan'),
  (select count(*) from applications where konfirmasi_ustadz),
  (select coalesce(sum(nominal),0) from infaq where status='diterima' and date_trunc('month',created_at)=date_trunc('month',now()))
$$;

create function konfirmasi_diterima(p_app bigint) returns void language plpgsql security definer set search_path=public as $$
declare v_owner uuid; v_judul text; v_nama text;
begin
 select j.owner,j.judul into v_owner,v_judul from applications a join jobs j on j.id=a.job_id
  where a.id=p_app and a.user_id=auth.uid() and a.status in ('Accepted','Hired');
 if not found then raise exception 'Lamaran belum berstatus diterima'; end if;
 update applications set konfirmasi_ustadz=true, terkonfirmasi_at=now() where id=p_app and not konfirmasi_ustadz;
 if found then
  select coalesce(nullif(nama,''),'Ustadz') into v_nama from profiles where id=auth.uid();
  insert into notifications(user_id,judul,isi,tautan) values
   (v_owner,'Penempatan terkonfirmasi',v_nama||' mengonfirmasi bergabung: '||v_judul||'. Alhamdulillah.','/infaq'),
   (auth.uid(),'Alhamdulillah, selamat bergabung','Penempatan "'||v_judul||'" terkonfirmasi kedua pihak.','/infaq');
 end if;
end $$;

create function catat_infaq(p_nominal bigint,p_catatan text,p_app bigint default null) returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if p_nominal is null or p_nominal<1000 or p_nominal>100000000 then raise exception 'Nominal tidak valid (minimal Rp1.000)'; end if;
 if (select count(*) from infaq where user_id=auth.uid() and created_at>now()-interval '1 day')>=5 then raise exception 'Terlalu banyak catatan hari ini'; end if;
 insert into infaq(user_id,app_id,nominal,catatan) values(auth.uid(),
  case when exists(select 1 from applications a join jobs j on j.id=a.job_id where a.id=p_app and (a.user_id=auth.uid() or j.owner=auth.uid())) then p_app end,
  p_nominal,left(p_catatan,200));
end $$;

-- 2. Daftar lamaran dan pelamar membawa status konfirmasi
drop function if exists lamaran_saya();
create function lamaran_saya() returns table(id bigint,job_id bigint,judul text,yayasan text,daerah text,status text,tgl timestamptz,diperbarui timestamptz,konfirmasi boolean)
language sql security definer set search_path=public as $$
 select a.id,a.job_id,j.judul,p.nama,j.daerah,a.status,a.created_at,a.updated_at,a.konfirmasi_ustadz
 from applications a join jobs j on j.id=a.job_id join profiles p on p.id=j.owner
 where a.user_id=auth.uid() order by a.created_at desc;
$$;

drop function if exists pelamar_lowongan(bigint);
create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,domisili text,wa text,bio text,pendidikan text,
 pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,cv_url text,pesan text,status text,catatan text,tgl timestamptz,sosmed jsonb,umur int,foto_path text,cv_path text,konfirmasi_ustadz boolean)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.domisili,p.wa,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,a.pesan,a.status,a.catatan,a.created_at,p.sosmed,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.foto_path,p.cv_path,a.konfirmasi_ustadz
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

-- 3. Admin: infaq dan pengaturan
create function admin_infaq() returns table(id bigint,nama text,email text,nominal bigint,catatan text,status text,created_at timestamptz,total_diterima bigint)
language sql security definer set search_path=public as $$
 select i.id,p.nama,u.email::text,i.nominal,i.catatan,i.status,i.created_at,(select coalesce(sum(x.nominal),0) from infaq x where x.status='diterima')
 from infaq i left join profiles p on p.id=i.user_id left join auth.users u on u.id=i.user_id
 where is_admin() order by (i.status='menunggu') desc, i.created_at desc limit 300
$$;

create function admin_set_infaq(p_id bigint,p_status text) returns void language plpgsql security definer set search_path=public as $$
declare v_user uuid;
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 if p_status not in ('menunggu','diterima','ditolak') then raise exception 'Status tidak valid'; end if;
 update infaq set status=p_status where id=p_id returning user_id into v_user;
 if p_status='diterima' and v_user is not null then
  insert into notifications(user_id,judul,isi,tautan) values(v_user,'Jazakumullahu khairan','Infaq Anda telah kami terima. Semoga menjadi amal jariyah.','/infaq');
 end if;
end $$;

create function admin_pengaturan() returns table(kunci text,nilai text) language sql security definer set search_path=public as $$
 select kunci,nilai from pengaturan where is_admin() and kunci in ('infaq_rekening','batas_lowongan') $$;

create function admin_set_pengaturan(p_kunci text,p_nilai text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 if p_kunci not in ('infaq_rekening','batas_lowongan') then raise exception 'Pengaturan tidak dikenal'; end if;
 if p_kunci='batas_lowongan' and p_nilai !~ '^\d{1,3}$' then raise exception 'Isi dengan angka'; end if;
 insert into pengaturan(kunci,nilai) values(p_kunci,left(p_nilai,300)) on conflict (kunci) do update set nilai=excluded.nilai;
end $$;

grant execute on function info_infaq() to anon, authenticated;
grant execute on function statistik_publik() to anon, authenticated;
grant execute on function konfirmasi_diterima(bigint) to authenticated;
grant execute on function catat_infaq(bigint,text,bigint) to authenticated;
grant execute on function lamaran_saya() to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function admin_infaq() to authenticated;
grant execute on function admin_set_infaq(bigint,text) to authenticated;
grant execute on function admin_pengaturan() to authenticated;
grant execute on function admin_set_pengaturan(text,text) to authenticated;
