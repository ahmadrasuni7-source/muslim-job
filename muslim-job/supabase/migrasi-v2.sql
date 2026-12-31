-- Jalankan sekali di Supabase SQL Editor (aman diulang tidak, jalankan satu kali saja)
alter table profiles
 add column pendidikan text, add column pesantren text, add column keahlian text,
 add column hafalan int, add column pengalaman text, add column domisili text,
 add column wa text, add column bio text;

-- saklar koin: 'false' = semua gratis. Nanti aktifkan dengan:
-- update pengaturan set nilai='true' where kunci='koin_aktif';
create table pengaturan(kunci text primary key, nilai text);
insert into pengaturan values('koin_aktif','false');
alter table pengaturan enable row level security;

create or replace function pakai_koin(p_job bigint,p_jenis text) returns text language plpgsql security definer set search_path=public as $$
declare v_wa text; v_aktif boolean;
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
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

-- simpan profil (hanya kolom aman; role, koin, verified tidak bisa diubah sendiri)
create function simpan_profil(p_nama text,p_pendidikan text,p_pesantren text,p_keahlian text,p_hafalan int,
 p_pengalaman text,p_domisili text,p_wa text,p_bio text) returns void language sql security definer set search_path=public as $$
 update profiles set nama=p_nama,pendidikan=p_pendidikan,pesantren=p_pesantren,keahlian=p_keahlian,hafalan=p_hafalan,
  pengalaman=p_pengalaman,domisili=p_domisili,wa=p_wa,bio=p_bio where id=auth.uid();
$$;
