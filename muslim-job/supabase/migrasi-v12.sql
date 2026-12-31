-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v11 sudah sukses.
-- Hanya MENAMBAH kolom/fungsi/indeks; tidak ada data yang dihapus.

-- 1. Ajakan infaq: jeda setelah ditutup, otomatis berhenti setelah pernah berinfaq
alter table profiles add column infaq_ditunda_sampai timestamptz;
insert into pengaturan values('infaq_ajak_aktif','true'),('infaq_jeda_hari','7') on conflict do nothing;

create function perlu_ajak_infaq() returns boolean language sql security definer stable set search_path=public as $$
 select auth.uid() is not null
  and coalesce((select nilai from pengaturan where kunci='infaq_ajak_aktif'),'true')='true'
  and not exists(select 1 from infaq where user_id=auth.uid() and status<>'ditolak')
  and coalesce((select infaq_ditunda_sampai from profiles where id=auth.uid()),'-infinity'::timestamptz)<now()
$$;

create function tunda_infaq() returns void language sql security definer set search_path=public as $$
 update profiles set infaq_ditunda_sampai=now()+make_interval(days=>coalesce((select nilai::int from pengaturan where kunci='infaq_jeda_hari'),7))
 where id=auth.uid()
$$;

-- 2. Pengaturan yang boleh diubah admin
create or replace function admin_pengaturan() returns table(kunci text,nilai text) language sql security definer set search_path=public as $$
 select kunci,nilai from pengaturan where is_admin() and kunci in ('infaq_rekening','batas_lowongan','infaq_ajak_aktif','infaq_jeda_hari') $$;

create or replace function admin_set_pengaturan(p_kunci text,p_nilai text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 if p_kunci not in ('infaq_rekening','batas_lowongan','infaq_ajak_aktif','infaq_jeda_hari') then raise exception 'Pengaturan tidak dikenal'; end if;
 if p_kunci='batas_lowongan' and p_nilai !~ '^\d{1,3}$' then raise exception 'Isi dengan angka'; end if;
 if p_kunci='infaq_jeda_hari' and p_nilai !~ '^\d{1,3}$' then raise exception 'Isi jeda dengan angka hari'; end if;
 if p_kunci='infaq_ajak_aktif' and p_nilai not in ('true','false') then raise exception 'Nilai tidak valid'; end if;
 insert into pengaturan(kunci,nilai) values(p_kunci,left(p_nilai,300)) on conflict (kunci) do update set nilai=excluded.nilai;
end $$;

-- 3. Cadangan data untuk diekspor ke Excel (hanya admin)
create function admin_cadangan() returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 select jsonb_build_object(
  'pengguna',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
    select p.id,u.email,p.role,p.nama,p.tgl_lahir,p.domisili,p.kabupaten,p.kecamatan,p.alamat,p.maps_url,p.wa,p.wa_lain,p.jenis_lembaga,p.tahun_berdiri,
     p.jenjang,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.kemampuan,p.verif_status,p.verified,p.koin,p.created_at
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
    select r.id,j.judul as lowongan,r.alasan,r.detail,r.status,r.created_at from reports r left join jobs j on j.id=r.job_id order by r.created_at) x)
 ) into r;
 return r;
end $$;

-- 4. Indeks agar tetap cepat saat data bertambah
create index if not exists idx_app_job on applications(job_id);
create index if not exists idx_app_user on applications(user_id);
create index if not exists idx_jobs_owner on jobs(owner);
create index if not exists idx_jobs_tayang on jobs(aktif,created_at desc);
create index if not exists idx_notif_user on notifications(user_id,dibaca);
create index if not exists idx_profiles_role on profiles(role,domisili);
create index if not exists idx_saved_user on saved_jobs(user_id);
create index if not exists idx_infaq_user on infaq(user_id);

grant execute on function perlu_ajak_infaq() to authenticated;
grant execute on function tunda_infaq() to authenticated;
grant execute on function admin_pengaturan() to authenticated;
grant execute on function admin_set_pengaturan(text,text) to authenticated;
grant execute on function admin_cadangan() to authenticated;
