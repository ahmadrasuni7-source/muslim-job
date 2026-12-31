-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v5, v6, v7 sudah sukses.

-- 1. Kolom baru
alter table jobs
 add column gaji_min bigint check (gaji_min is null or gaji_min>=0),
 add column gaji_max bigint check (gaji_max is null or gaji_max>=0),
 add column fasilitas_tag text[] not null default '{}';
alter table profiles add column sosmed jsonb not null default '{}'::jsonb;

-- 2. View lowongan publik (kolom baru di akhir)
drop function if exists lowongan_tersimpan();
create or replace view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified,
  j.kota,j.jenis_kerja,j.jumlah,j.fasilitas,j.tanggung_jawab,j.jarak_jauh,j.batas_daftar,
  p.jenis_lembaga,p.tahun_berdiri,p.website,p.bio as tentang_lembaga,
  j.gaji_min,j.gaji_max,coalesce(j.gaji_max,j.gaji_min) as gaji_atas,j.fasilitas_tag,p.sosmed as sosmed_lembaga
 from jobs j join profiles p on p.id=j.owner
 where j.aktif and j.expires_at>now() and (j.batas_daftar is null or j.batas_daftar>=current_date);
grant select on jobs_public to anon, authenticated;
create function lowongan_tersimpan() returns setof jobs_public language sql security definer set search_path=public as $$
 select jp.* from jobs_public jp join saved_jobs s on s.job_id=jp.id where s.user_id=auth.uid() order by s.created_at desc $$;
grant execute on function lowongan_tersimpan() to authenticated;

-- 3. Pasang / ubah / daftar lowongan dengan gaji angka dan fasilitas
drop function if exists buat_lowongan(text,text,text,text,text,int,text,text,text,text,boolean,date,text);
drop function if exists ubah_lowongan(bigint,text,text,text,text,text,int,text,text,text,text,boolean,date,text,boolean);
drop function if exists lowongan_saya();

create function buat_lowongan(p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_gaji_min bigint,p_gaji_max bigint,p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_fasilitas_tag text[],
 p_jarak_jauh boolean,p_batas date,p_wa text)
returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='yayasan') then raise exception 'Hanya akun yayasan'; end if;
 insert into jobs(owner,judul,kategori,daerah,kota,jenis_kerja,jumlah,gaji,gaji_min,gaji_max,tanggung_jawab,syarat,fasilitas,fasilitas_tag,jarak_jauh,batas_daftar)
 values(auth.uid(),p_judul,p_kategori,p_daerah,p_kota,p_jenis_kerja,greatest(coalesce(p_jumlah,1),1),p_gaji,
  case when p_gaji_min>=0 then p_gaji_min end,case when p_gaji_max>=0 then p_gaji_max end,
  p_tanggung_jawab,p_syarat,p_fasilitas,coalesce(p_fasilitas_tag,'{}'),coalesce(p_jarak_jauh,false),p_batas)
 returning id into v;
 insert into job_contacts values(v,p_wa);
 return v;
end $$;

create function ubah_lowongan(p_id bigint,p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_gaji_min bigint,p_gaji_max bigint,p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_fasilitas_tag text[],
 p_jarak_jauh boolean,p_batas date,p_wa text,p_aktif boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 update jobs set judul=p_judul,kategori=p_kategori,daerah=p_daerah,kota=p_kota,jenis_kerja=p_jenis_kerja,
  jumlah=greatest(coalesce(p_jumlah,1),1),gaji=p_gaji,
  gaji_min=case when p_gaji_min>=0 then p_gaji_min end,gaji_max=case when p_gaji_max>=0 then p_gaji_max end,
  tanggung_jawab=p_tanggung_jawab,syarat=p_syarat,fasilitas=p_fasilitas,fasilitas_tag=coalesce(p_fasilitas_tag,'{}'),
  jarak_jauh=coalesce(p_jarak_jauh,false),batas_daftar=p_batas,aktif=p_aktif,
  expires_at=case when p_aktif then now()+interval '30 days' else expires_at end
 where id=p_id and owner=auth.uid();
 if not found then raise exception 'Lowongan tidak ditemukan'; end if;
 update job_contacts set wa=p_wa where job_id=p_id;
end $$;

create function lowongan_saya() returns table(id bigint,judul text,kategori text,daerah text,kota text,jenis_kerja text,jumlah int,gaji text,
 gaji_min bigint,gaji_max bigint,tanggung_jawab text,syarat text,fasilitas text,fasilitas_tag text[],jarak_jauh boolean,batas_daftar date,
 wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint)
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,j.kota,j.jenis_kerja,j.jumlah,j.gaji,j.gaji_min,j.gaji_max,j.tanggung_jawab,j.syarat,j.fasilitas,j.fasilitas_tag,
  j.jarak_jauh,j.batas_daftar,c.wa,j.aktif,j.expires_at,j.created_at,(select count(*) from applications x where x.job_id=j.id)
 from jobs j left join job_contacts c on c.job_id=j.id where j.owner=auth.uid() order by j.created_at desc;
$$;

-- 4. Simpan profil dengan media sosial (hanya 4 akun, maks 100 huruf)
create or replace function simpan_profil_lengkap(p jsonb) returns void language plpgsql security definer set search_path=public as $$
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
  website=case when p->>'website' ~* '^https?://' then p->>'website' else null end, kontak_resmi=p->>'kontak_resmi',
  sosmed=jsonb_build_object('instagram',left(coalesce(p->'sosmed'->>'instagram',''),100),'facebook',left(coalesce(p->'sosmed'->>'facebook',''),100),
   'tiktok',left(coalesce(p->'sosmed'->>'tiktok',''),100),'youtube',left(coalesce(p->'sosmed'->>'youtube',''),100))
 where id=auth.uid();
end $$;

-- 5. Pelamar dan pencarian ustadz menampilkan media sosial
drop function if exists pelamar_lowongan(bigint);
create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,domisili text,wa text,bio text,pendidikan text,
 pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,cv_url text,pesan text,status text,catatan text,tgl timestamptz,sosmed jsonb)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.domisili,p.wa,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,a.pesan,a.status,a.catatan,a.created_at,p.sosmed
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

drop function if exists cari_ustadz(text,text,text);
create function cari_ustadz(p_daerah text default null,p_q text default null,p_kemampuan text default null)
returns table(id uuid,nama text,domisili text,bio text,pendidikan text,pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,
 bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],honor_harapan text,ketersediaan text,cv_url text,sosmed jsonb)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,p.sosmed
 from profiles p
 where auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and p.role='ustadz' and p.tampil and coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>''
  and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_kemampuan is null or p_kemampuan='' or p_kemampuan=any(p.kemampuan))
  and (p_q is null or p_q='' or (coalesce(p.keahlian,'')||' '||coalesce(p.pesantren,'')||' '||coalesce(p.pendidikan,'')||' '||p.nama) ilike '%'||p_q||'%')
 order by p.created_at desc limit 50;
$$;

grant execute on function buat_lowongan(text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text) to authenticated;
grant execute on function ubah_lowongan(bigint,text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text,boolean) to authenticated;
grant execute on function lowongan_saya() to authenticated;
grant execute on function simpan_profil_lengkap(jsonb) to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function cari_ustadz(text,text,text) to authenticated;
