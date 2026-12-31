-- Jalankan sekali di Supabase SQL Editor
alter table profiles add column is_admin boolean not null default false;

create function is_admin() returns boolean language sql security definer stable set search_path=public as $$
 select coalesce((select is_admin from profiles where id=auth.uid()), false)
$$;

create function admin_ringkas() returns table(ustadz bigint,yayasan bigint,lowongan_aktif bigint,lamaran bigint,ustadz_lengkap bigint)
language sql security definer set search_path=public as $$
 select (select count(*) from profiles where role='ustadz'),
        (select count(*) from profiles where role='yayasan'),
        (select count(*) from jobs where aktif and expires_at>now()),
        (select count(*) from unlocks where jenis='apply'),
        (select count(*) from profiles where role='ustadz' and coalesce(wa,'')<>'' and coalesce(nama,'')<>'')
 where is_admin();
$$;

create function admin_pengguna(p_q text default null)
returns table(id uuid,email text,role text,nama text,domisili text,wa text,verified boolean,created_at timestamptz)
language sql security definer set search_path=public as $$
 select p.id,u.email::text,p.role,p.nama,p.domisili,p.wa,p.verified,p.created_at
 from profiles p join auth.users u on u.id=p.id
 where is_admin() and (p_q is null or p_q='' or (coalesce(p.nama,'')||' '||coalesce(u.email,'')||' '||coalesce(p.domisili,'')) ilike '%'||p_q||'%')
 order by p.created_at desc limit 200;
$$;

create function admin_lowongan()
returns table(id bigint,judul text,kategori text,daerah text,yayasan text,verified boolean,wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint)
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,p.nama,p.verified,c.wa,j.aktif,j.expires_at,j.created_at,
  (select count(*) from unlocks x where x.job_id=j.id and x.jenis='apply')
 from jobs j join profiles p on p.id=j.owner left join job_contacts c on c.job_id=j.id
 where is_admin() order by j.created_at desc limit 200;
$$;

create function admin_verifikasi(p_id uuid,p_val boolean) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Bukan admin'; end if; update profiles set verified=p_val where id=p_id; end $$;

create function admin_set_lowongan(p_id bigint,p_aktif boolean) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Bukan admin'; end if; update jobs set aktif=p_aktif where id=p_id; end $$;

create function admin_hapus_lowongan(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin() then raise exception 'Bukan admin'; end if; delete from jobs where id=p_id; end $$;

grant execute on function is_admin() to authenticated;
grant execute on function admin_ringkas() to authenticated;
grant execute on function admin_pengguna(text) to authenticated;
grant execute on function admin_lowongan() to authenticated;
grant execute on function admin_verifikasi(uuid,boolean) to authenticated;
grant execute on function admin_set_lowongan(bigint,boolean) to authenticated;
grant execute on function admin_hapus_lowongan(bigint) to authenticated;

-- JADIKAN DIRI ANDA ADMIN (ganti emailnya, jalankan terpisah setelah semua di atas sukses):
-- update profiles set is_admin = true where id = (select id from auth.users where email = 'EMAIL-ANDA');
