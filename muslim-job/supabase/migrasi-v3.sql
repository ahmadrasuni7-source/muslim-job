-- Jalankan sekali di Supabase SQL Editor

-- lamar wajib punya profil dengan nomor WA (agar yayasan bisa menghubungi)
create or replace function pakai_koin(p_job bigint,p_jenis text) returns text language plpgsql security definer set search_path=public as $$
declare v_wa text; v_aktif boolean;
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if p_jenis='apply' and not exists(select 1 from profiles where id=auth.uid() and coalesce(wa,'')<>'' and coalesce(nama,'')<>'') then
  raise exception 'Lengkapi profil dulu (nama dan nomor WA)';
 end if;
 select nilai='true' into v_aktif from pengaturan where kunci='koin_aktif';
 if not exists(select 1 from unlocks where user_id=auth.uid() and job_id=p_job and jenis=p_jenis) then
  if coalesce(v_aktif,false) then
   update profiles set koin=koin-1 where id=auth.uid() and koin>=1;
   if not found then raise exception 'Koin tidak cukup'; end if;
   insert into coin_log(user_id,jumlah,ket) values(auth.uid(),-1,p_jenis||' lowongan #'||p_job);
  end if;
  insert into unlocks(user_id,job_id,jenis) values(auth.uid(),p_job,p_jenis);
 end if;
 if p_jenis='wa' then select wa into v_wa from job_contacts where job_id=p_job; end if;
 return v_wa;
end $$;

-- daftar lowongan milik yayasan yang login
create function lowongan_saya() returns table(id bigint,judul text,kategori text,daerah text,gaji text,syarat text,wa text,
 aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint) language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,c.wa,j.aktif,j.expires_at,j.created_at,
  (select count(*) from unlocks u where u.job_id=j.id and u.jenis='apply')
 from jobs j left join job_contacts c on c.job_id=j.id
 where j.owner=auth.uid() order by j.created_at desc;
$$;

-- pelamar suatu lowongan (hanya pemilik lowongan)
create function pelamar_lowongan(p_job bigint) returns table(user_id uuid,nama text,pendidikan text,pesantren text,
 keahlian text,hafalan int,pengalaman text,domisili text,wa text,bio text,tgl timestamptz) language sql security definer set search_path=public as $$
 select p.id,p.nama,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.domisili,p.wa,p.bio,u.created_at
 from unlocks u join profiles p on p.id=u.user_id
 where u.job_id=p_job and u.jenis='apply'
  and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by u.created_at desc;
$$;

-- ubah / tutup / buka lowongan (aktif=true memperpanjang tayang 30 hari)
create function ubah_lowongan(p_id bigint,p_judul text,p_kategori text,p_daerah text,p_gaji text,p_syarat text,p_wa text,p_aktif boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 update jobs set judul=p_judul,kategori=p_kategori,daerah=p_daerah,gaji=p_gaji,syarat=p_syarat,aktif=p_aktif,
  expires_at=case when p_aktif then now()+interval '30 days' else expires_at end
 where id=p_id and owner=auth.uid();
 if not found then raise exception 'Lowongan tidak ditemukan'; end if;
 update job_contacts set wa=p_wa where job_id=p_id;
end $$;

create function hapus_lowongan(p_id bigint) returns void language sql security definer set search_path=public as $$
 delete from jobs where id=p_id and owner=auth.uid();
$$;

grant execute on function pakai_koin(bigint,text) to authenticated;
grant execute on function lowongan_saya() to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function ubah_lowongan(bigint,text,text,text,text,text,text,boolean) to authenticated;
grant execute on function hapus_lowongan(bigint) to authenticated;
