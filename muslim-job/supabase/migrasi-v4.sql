-- Jalankan sekali di Supabase SQL Editor
alter table profiles add column tampil boolean not null default true;

create function atur_tampil(p_tampil boolean) returns void language sql security definer set search_path=public as $$
 update profiles set tampil=p_tampil where id=auth.uid();
$$;

-- yayasan mencari ustadz (tanpa nomor WA); hanya akun yayasan yang login
create function cari_ustadz(p_daerah text default null, p_q text default null)
returns table(id uuid,nama text,domisili text,pendidikan text,pesantren text,keahlian text,hafalan int,pengalaman text,bio text)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.bio
 from profiles p
 where auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and p.role='ustadz' and p.tampil and coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>''
  and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_q is null or p_q='' or (coalesce(p.keahlian,'')||' '||coalesce(p.pesantren,'')||' '||coalesce(p.pendidikan,'')||' '||p.nama) ilike '%'||p_q||'%')
 order by p.created_at desc limit 50;
$$;

create function wa_ustadz(p_id uuid) returns text language sql security definer set search_path=public as $$
 select p.wa from profiles p where p.id=p_id and p.role='ustadz' and p.tampil
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan');
$$;

grant execute on function atur_tampil(boolean) to authenticated;
grant execute on function cari_ustadz(text,text) to authenticated;
grant execute on function wa_ustadz(uuid) to authenticated;
