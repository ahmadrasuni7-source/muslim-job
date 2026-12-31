-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v8 sudah sukses.
-- Hanya MENAMBAH kolom/fungsi; tidak ada data yang dihapus.

-- 1. Kolom baru + pengaturan batas lowongan
alter table jobs add column poster_path text, add column link_daftar text;
insert into pengaturan values('batas_lowongan','3') on conflict do nothing;

-- 2. Penyimpanan poster (bucket publik, maks 500 KB, hanya gambar)
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('poster','poster',true,512000,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "poster baca" on storage.objects for select using (bucket_id='poster');
create policy "poster upload yayasan" on storage.objects for insert to authenticated
 with check (bucket_id='poster' and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.profiles where id=auth.uid() and role='yayasan'));
create policy "poster hapus milik sendiri" on storage.objects for delete to authenticated
 using (bucket_id='poster' and (storage.foldername(name))[1]=auth.uid()::text);

-- 3. View lowongan publik (kolom baru di akhir)
drop function if exists lowongan_tersimpan();
create or replace view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified,
  j.kota,j.jenis_kerja,j.jumlah,j.fasilitas,j.tanggung_jawab,j.jarak_jauh,j.batas_daftar,
  p.jenis_lembaga,p.tahun_berdiri,p.website,p.bio as tentang_lembaga,
  j.gaji_min,j.gaji_max,coalesce(j.gaji_max,j.gaji_min) as gaji_atas,j.fasilitas_tag,p.sosmed as sosmed_lembaga,
  j.poster_path,j.link_daftar,j.owner as lembaga_id
 from jobs j join profiles p on p.id=j.owner
 where j.aktif and j.expires_at>now() and (j.batas_daftar is null or j.batas_daftar>=current_date);
grant select on jobs_public to anon, authenticated;
create function lowongan_tersimpan() returns setof jobs_public language sql security definer set search_path=public as $$
 select jp.* from jobs_public jp join saved_jobs s on s.job_id=jp.id where s.user_id=auth.uid() order by s.created_at desc $$;
grant execute on function lowongan_tersimpan() to authenticated;

-- 4. Pasang / ubah lowongan: poster, cara melamar lain, batas lembaga belum terverifikasi
drop function if exists buat_lowongan(text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text);
drop function if exists ubah_lowongan(bigint,text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text,boolean);
drop function if exists lowongan_saya();

create function buat_lowongan(p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_gaji_min bigint,p_gaji_max bigint,p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_fasilitas_tag text[],
 p_jarak_jauh boolean,p_batas date,p_wa text,p_poster text,p_link_daftar text)
returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint; v_ver boolean; v_batas int; v_n int;
begin
 select verified into v_ver from profiles where id=auth.uid() and role='yayasan';
 if not found then raise exception 'Hanya akun yayasan'; end if;
 if not coalesce(v_ver,false) then
  select coalesce((select nilai::int from pengaturan where kunci='batas_lowongan'),3) into v_batas;
  select count(*) into v_n from jobs where owner=auth.uid() and aktif and expires_at>now();
  if v_n>=v_batas then
   raise exception 'Lembaga yang belum terverifikasi dibatasi % lowongan tayang. Ajukan verifikasi di halaman Profil, atau tutup lowongan lama.',v_batas;
  end if;
 end if;
 insert into jobs(owner,judul,kategori,daerah,kota,jenis_kerja,jumlah,gaji,gaji_min,gaji_max,tanggung_jawab,syarat,fasilitas,fasilitas_tag,
  jarak_jauh,batas_daftar,poster_path,link_daftar)
 values(auth.uid(),p_judul,p_kategori,p_daerah,p_kota,p_jenis_kerja,greatest(coalesce(p_jumlah,1),1),p_gaji,
  case when p_gaji_min>=0 then p_gaji_min end,case when p_gaji_max>=0 then p_gaji_max end,
  p_tanggung_jawab,p_syarat,p_fasilitas,coalesce(p_fasilitas_tag,'{}'),coalesce(p_jarak_jauh,false),p_batas,
  case when p_poster like auth.uid()::text||'/%' then p_poster end,
  case when p_link_daftar ~* '^https?://\S+$' or p_link_daftar ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then left(p_link_daftar,300) end)
 returning id into v;
 insert into job_contacts values(v,p_wa);
 return v;
end $$;

create function ubah_lowongan(p_id bigint,p_judul text,p_kategori text,p_daerah text,p_kota text,p_jenis_kerja text,p_jumlah int,p_gaji text,
 p_gaji_min bigint,p_gaji_max bigint,p_tanggung_jawab text,p_syarat text,p_fasilitas text,p_fasilitas_tag text[],
 p_jarak_jauh boolean,p_batas date,p_wa text,p_aktif boolean,p_poster text,p_link_daftar text)
returns void language plpgsql security definer set search_path=public as $$
declare v_was boolean; v_ver boolean; v_batas int; v_n int;
begin
 select aktif into v_was from jobs where id=p_id and owner=auth.uid();
 if not found then raise exception 'Lowongan tidak ditemukan'; end if;
 if p_aktif and not v_was then
  select verified into v_ver from profiles where id=auth.uid();
  if not coalesce(v_ver,false) then
   select coalesce((select nilai::int from pengaturan where kunci='batas_lowongan'),3) into v_batas;
   select count(*) into v_n from jobs where owner=auth.uid() and aktif and expires_at>now();
   if v_n>=v_batas then
    raise exception 'Lembaga yang belum terverifikasi dibatasi % lowongan tayang. Ajukan verifikasi di halaman Profil, atau tutup lowongan lama.',v_batas;
   end if;
  end if;
 end if;
 update jobs set judul=p_judul,kategori=p_kategori,daerah=p_daerah,kota=p_kota,jenis_kerja=p_jenis_kerja,
  jumlah=greatest(coalesce(p_jumlah,1),1),gaji=p_gaji,
  gaji_min=case when p_gaji_min>=0 then p_gaji_min end,gaji_max=case when p_gaji_max>=0 then p_gaji_max end,
  tanggung_jawab=p_tanggung_jawab,syarat=p_syarat,fasilitas=p_fasilitas,fasilitas_tag=coalesce(p_fasilitas_tag,'{}'),
  jarak_jauh=coalesce(p_jarak_jauh,false),batas_daftar=p_batas,aktif=p_aktif,
  poster_path=case when p_poster like auth.uid()::text||'/%' then p_poster end,
  link_daftar=case when p_link_daftar ~* '^https?://\S+$' or p_link_daftar ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then left(p_link_daftar,300) end,
  expires_at=case when p_aktif then now()+interval '30 days' else expires_at end
 where id=p_id and owner=auth.uid();
 update job_contacts set wa=p_wa where job_id=p_id;
end $$;

create function lowongan_saya() returns table(id bigint,judul text,kategori text,daerah text,kota text,jenis_kerja text,jumlah int,gaji text,
 gaji_min bigint,gaji_max bigint,tanggung_jawab text,syarat text,fasilitas text,fasilitas_tag text[],jarak_jauh boolean,batas_daftar date,
 wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint,poster_path text,link_daftar text)
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,j.kota,j.jenis_kerja,j.jumlah,j.gaji,j.gaji_min,j.gaji_max,j.tanggung_jawab,j.syarat,j.fasilitas,j.fasilitas_tag,
  j.jarak_jauh,j.batas_daftar,c.wa,j.aktif,j.expires_at,j.created_at,(select count(*) from applications x where x.job_id=j.id),j.poster_path,j.link_daftar
 from jobs j left join job_contacts c on c.job_id=j.id where j.owner=auth.uid() order by j.created_at desc;
$$;

-- 5. Duplikat lowongan (disalin sebagai draf tidak tayang, tanpa poster)
create function duplikat_lowongan(p_id bigint) returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 insert into jobs(owner,judul,kategori,daerah,kota,jenis_kerja,jumlah,gaji,gaji_min,gaji_max,tanggung_jawab,syarat,fasilitas,fasilitas_tag,jarak_jauh,link_daftar,aktif)
 select owner,judul,kategori,daerah,kota,jenis_kerja,jumlah,gaji,gaji_min,gaji_max,tanggung_jawab,syarat,fasilitas,fasilitas_tag,jarak_jauh,link_daftar,false
 from jobs where id=p_id and owner=auth.uid() returning id into v;
 if v is null then raise exception 'Lowongan tidak ditemukan'; end if;
 insert into job_contacts select v,wa from job_contacts where job_id=p_id;
 return v;
end $$;

grant execute on function buat_lowongan(text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text,text,text) to authenticated;
grant execute on function ubah_lowongan(bigint,text,text,text,text,text,int,text,bigint,bigint,text,text,text,text[],boolean,date,text,boolean,text,text) to authenticated;
grant execute on function lowongan_saya() to authenticated;
grant execute on function duplikat_lowongan(bigint) to authenticated;
