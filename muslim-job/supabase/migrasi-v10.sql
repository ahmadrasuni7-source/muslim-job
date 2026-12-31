-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v9 sudah sukses.
-- Hanya MENAMBAH kolom/fungsi; tidak ada data yang dihapus. Buat cadangan dulu bila perlu.

-- 1. Kolom baru
alter table profiles
 add column tgl_lahir date, add column foto_path text, add column cv_path text,
 add column kabupaten text, add column kecamatan text, add column maps_url text,
 add column wa_lain text[] not null default '{}';
alter table job_contacts add column wa_lain text[] not null default '{}';

-- 2. Penyimpanan foto dan CV (privat; hanya pemilik, atau yayasan yang berhak, yang bisa membuka)
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('foto','foto',false,512000,array['image/jpeg','image/png','image/webp']),
 ('cv','cv',false,3145728,array['application/pdf']) on conflict (id) do nothing;

create function boleh_lihat_berkas(p_folder text) returns boolean language plpgsql security definer stable set search_path=public as $$
declare v uuid;
begin
 if auth.uid() is null or p_folder !~ '^[0-9a-f-]{36}$' then return false; end if;
 v := p_folder::uuid;
 if v = auth.uid() then return true; end if;
 return exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and (exists(select 1 from profiles u where u.id=v and u.role='ustadz' and u.tampil)
    or exists(select 1 from applications a join jobs j on j.id=a.job_id where a.user_id=v and j.owner=auth.uid()));
end $$;
grant execute on function boleh_lihat_berkas(text) to authenticated;

create policy "berkas upload sendiri" on storage.objects for insert to authenticated
 with check (bucket_id in ('foto','cv') and (storage.foldername(name))[1]=auth.uid()::text);
create policy "berkas baca berhak" on storage.objects for select to authenticated
 using (bucket_id in ('foto','cv') and public.boleh_lihat_berkas((storage.foldername(name))[1]));
create policy "berkas hapus sendiri" on storage.objects for delete to authenticated
 using (bucket_id in ('foto','cv') and (storage.foldername(name))[1]=auth.uid()::text);

-- 3. View lowongan publik (kolom baru di akhir)
drop function if exists lowongan_tersimpan();
create or replace view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified,
  j.kota,j.jenis_kerja,j.jumlah,j.fasilitas,j.tanggung_jawab,j.jarak_jauh,j.batas_daftar,
  p.jenis_lembaga,p.tahun_berdiri,p.website,p.bio as tentang_lembaga,
  j.gaji_min,j.gaji_max,coalesce(j.gaji_max,j.gaji_min) as gaji_atas,j.fasilitas_tag,p.sosmed as sosmed_lembaga,
  j.poster_path,j.link_daftar,j.owner as lembaga_id,
  p.kabupaten as kabupaten_lembaga,p.kecamatan as kecamatan_lembaga,p.alamat as alamat_lembaga,p.maps_url as maps_lembaga
 from jobs j join profiles p on p.id=j.owner
 where j.aktif and j.expires_at>now() and (j.batas_daftar is null or j.batas_daftar>=current_date);
grant select on jobs_public to anon, authenticated;
create function lowongan_tersimpan() returns setof jobs_public language sql security definer set search_path=public as $$
 select jp.* from jobs_public jp join saved_jobs s on s.job_id=jp.id where s.user_id=auth.uid() order by s.created_at desc $$;
grant execute on function lowongan_tersimpan() to authenticated;

-- 4. Nomor WA lowongan: utama + nomor lain
create function set_wa_lowongan(p_id bigint,p_wa_lain text[]) returns void language plpgsql security definer set search_path=public as $$
begin
 update job_contacts set wa_lain=coalesce(array(select regexp_replace(x,'\D','','g') from unnest(coalesce(p_wa_lain,'{}')) x
   where length(regexp_replace(x,'\D','','g')) between 9 and 15 limit 4),'{}')
 where job_id=p_id and exists(select 1 from jobs where id=p_id and owner=auth.uid());
end $$;

create function kontak_lowongan(p_job bigint) returns text[] language sql security definer set search_path=public as $$
 select array[c.wa]||c.wa_lain from job_contacts c
 where c.job_id=p_job and auth.uid() is not null and exists(select 1 from jobs_public jp where jp.id=p_job)
$$;

drop function if exists lowongan_saya();
create function lowongan_saya() returns table(id bigint,judul text,kategori text,daerah text,kota text,jenis_kerja text,jumlah int,gaji text,
 gaji_min bigint,gaji_max bigint,tanggung_jawab text,syarat text,fasilitas text,fasilitas_tag text[],jarak_jauh boolean,batas_daftar date,
 wa text,aktif boolean,expires_at timestamptz,created_at timestamptz,jumlah_pelamar bigint,poster_path text,link_daftar text,wa_lain text[])
language sql security definer set search_path=public as $$
 select j.id,j.judul,j.kategori,j.daerah,j.kota,j.jenis_kerja,j.jumlah,j.gaji,j.gaji_min,j.gaji_max,j.tanggung_jawab,j.syarat,j.fasilitas,j.fasilitas_tag,
  j.jarak_jauh,j.batas_daftar,c.wa,j.aktif,j.expires_at,j.created_at,(select count(*) from applications x where x.job_id=j.id),j.poster_path,j.link_daftar,c.wa_lain
 from jobs j left join job_contacts c on c.job_id=j.id where j.owner=auth.uid() order by j.created_at desc;
$$;

-- 5. Lamar (tetap gratis; otomatis memotong koin bila saklar koin dinyalakan)
create or replace function lamar(p_job bigint,p_pesan text) returns void language plpgsql security definer set search_path=public as $$
declare v bigint; v_aktif boolean;
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if not exists(select 1 from profiles where id=auth.uid() and role='ustadz') then raise exception 'Hanya akun ustadz yang dapat melamar'; end if;
 if not exists(select 1 from profiles where id=auth.uid() and coalesce(wa,'')<>'' and coalesce(nama,'')<>'') then
  raise exception 'Lengkapi profil dulu (nama dan nomor WA)'; end if;
 if not exists(select 1 from jobs_public where id=p_job) then raise exception 'Lowongan sudah ditutup'; end if;
 insert into applications(user_id,job_id,pesan) values(auth.uid(),p_job,p_pesan) on conflict (user_id,job_id) do nothing returning id into v;
 if v is null then raise exception 'Anda sudah melamar lowongan ini'; end if;
 select nilai='true' into v_aktif from pengaturan where kunci='koin_aktif';
 if coalesce(v_aktif,false) then
  update profiles set koin=koin-1 where id=auth.uid() and koin>=1;
  if not found then raise exception 'Koin tidak cukup'; end if;
  insert into coin_log(user_id,jumlah,ket) values(auth.uid(),-1,'lamar lowongan #'||p_job);
 end if;
 insert into application_history(application_id,status) values(v,'Applied');
 insert into notifications(user_id,judul,isi,tautan)
  select j.owner,'Lamaran baru',coalesce((select nama from profiles where id=auth.uid()),'Seorang pelamar')||' melamar: '||j.judul,'/pelamar/'||j.id from jobs j where j.id=p_job;
end $$;

-- 6. Yayasan menghubungi ustadz (mengirim notifikasi ke ustadz, maksimal sekali per hari per lembaga)
create function hubungi_ustadz(p_id uuid) returns text[] language plpgsql security definer set search_path=public as $$
declare v_nama text; v_wa text; v_lain text[];
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='yayasan') then raise exception 'Hanya akun yayasan'; end if;
 if not (exists(select 1 from profiles u where u.id=p_id and u.role='ustadz' and u.tampil)
  or exists(select 1 from applications a join jobs j on j.id=a.job_id where a.user_id=p_id and j.owner=auth.uid())) then
  raise exception 'Profil tidak tersedia'; end if;
 select wa,wa_lain into v_wa,v_lain from profiles where id=p_id;
 if coalesce(v_wa,'')='' then raise exception 'Nomor belum diisi'; end if;
 select coalesce(nullif(nama,''),'Sebuah lembaga') into v_nama from profiles where id=auth.uid();
 if not exists(select 1 from notifications where user_id=p_id and judul='Dihubungi lembaga' and left(isi,length(v_nama))=v_nama and created_at>now()-interval '1 day') then
  insert into notifications(user_id,judul,isi,tautan) values(p_id,'Dihubungi lembaga',v_nama||' menghubungi Anda lewat WhatsApp.','/lamaran-saya');
 end if;
 return array[v_wa]||v_lain;
end $$;

-- 7. Profil lengkap ustadz untuk yayasan (email dan nomor hanya untuk lembaga yang menerima lamarannya)
create function profil_ustadz(p_id uuid) returns table(id uuid,nama text,domisili text,kabupaten text,umur int,bio text,pendidikan text,pesantren text,
 keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,foto_path text,cv_path text,cv_url text,sosmed jsonb,wa text,email text,pelamar boolean)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.kabupaten,case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.bio,p.pendidikan,
  p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,
  p.foto_path,p.cv_path,p.cv_url,p.sosmed,case when ap.ok then p.wa end,case when ap.ok then u.email::text end,ap.ok
 from profiles p join auth.users u on u.id=p.id
 cross join lateral (select exists(select 1 from applications a join jobs j on j.id=a.job_id where a.user_id=p.id and j.owner=auth.uid()) as ok) ap
 where p.id=p_id and p.role='ustadz' and auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and (p.tampil or ap.ok)
$$;

-- 8. Simpan profil lengkap (semua kolom baru, dengan pembersihan tautan dan nomor)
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
   'tiktok',left(coalesce(p->'sosmed'->>'tiktok',''),100),'youtube',left(coalesce(p->'sosmed'->>'youtube',''),100)),
  tgl_lahir=case when p->>'tgl_lahir' ~ '^\d{4}-\d{2}-\d{2}$' and (p->>'tgl_lahir')::date between date '1930-01-01' and (current_date - interval '14 years')
   then (p->>'tgl_lahir')::date end,
  foto_path=case when p->>'foto_path' like auth.uid()::text||'/%' then p->>'foto_path' end,
  cv_path=case when p->>'cv_path' like auth.uid()::text||'/%' then p->>'cv_path' end,
  kabupaten=p->>'kabupaten', kecamatan=p->>'kecamatan',
  maps_url=case when p->>'maps_url' ~* '^https://(www\.)?(google\.[a-z.]+/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl/maps)' then left(p->>'maps_url',500) end,
  wa_lain=coalesce(array(select regexp_replace(x,'\D','','g') from jsonb_array_elements_text(coalesce(p->'wa_lain','[]'::jsonb)) x
   where length(regexp_replace(x,'\D','','g')) between 9 and 15 limit 4),'{}')
 where id=auth.uid();
end $$;

-- 9. Pelamar dan pencarian ustadz: tambah umur dan foto/CV
drop function if exists pelamar_lowongan(bigint);
create function pelamar_lowongan(p_job bigint) returns table(app_id bigint,user_id uuid,nama text,domisili text,wa text,bio text,pendidikan text,
 pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],
 honor_harapan text,ketersediaan text,cv_url text,pesan text,status text,catatan text,tgl timestamptz,sosmed jsonb,umur int,foto_path text,cv_path text)
language sql security definer set search_path=public as $$
 select a.id,p.id,p.nama,p.domisili,p.wa,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,a.pesan,a.status,a.catatan,a.created_at,p.sosmed,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.foto_path,p.cv_path
 from applications a join profiles p on p.id=a.user_id
 where a.job_id=p_job and exists(select 1 from jobs j where j.id=p_job and j.owner=auth.uid())
 order by a.created_at desc;
$$;

drop function if exists cari_ustadz(text,text,text);
create function cari_ustadz(p_daerah text default null,p_q text default null,p_kemampuan text default null)
returns table(id uuid,nama text,domisili text,bio text,pendidikan text,pesantren text,keahlian text,hafalan int,pengalaman text,jenjang text,tahun_lulus int,
 bahasa_arab text,tahsin text,kemampuan text[],pref_jenis text[],honor_harapan text,ketersediaan text,cv_url text,sosmed jsonb,umur int,foto_path text,cv_path text)
language sql security definer set search_path=public as $$
 select p.id,p.nama,p.domisili,p.bio,p.pendidikan,p.pesantren,p.keahlian,p.hafalan,p.pengalaman,p.jenjang,p.tahun_lulus,p.bahasa_arab,p.tahsin,
  p.kemampuan,p.pref_jenis,p.honor_harapan,p.ketersediaan,p.cv_url,p.sosmed,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,p.foto_path,p.cv_path
 from profiles p
 where auth.uid() is not null
  and exists(select 1 from profiles me where me.id=auth.uid() and me.role='yayasan')
  and p.role='ustadz' and p.tampil and coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>''
  and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_kemampuan is null or p_kemampuan='' or p_kemampuan=any(p.kemampuan))
  and (p_q is null or p_q='' or (coalesce(p.keahlian,'')||' '||coalesce(p.pesantren,'')||' '||coalesce(p.pendidikan,'')||' '||p.nama) ilike '%'||p_q||'%')
 order by p.created_at desc limit 50;
$$;

-- 10. Lowongan tertutup otomatis saat kuota posisi terpenuhi (riwayat tetap tersimpan, tidak dihapus)
create or replace function ubah_status_lamaran(p_app bigint,p_status text,p_catatan text) returns void language plpgsql security definer set search_path=public as $$
declare v_old text; v_job bigint; v_kuota int; v_judul text;
begin
 select a.status,a.job_id,j.jumlah,j.judul into v_old,v_job,v_kuota,v_judul from applications a join jobs j on j.id=a.job_id where a.id=p_app and j.owner=auth.uid();
 if not found then raise exception 'Lamaran tidak ditemukan'; end if;
 update applications set status=p_status,catatan=p_catatan,updated_at=now() where id=p_app;
 if v_old<>p_status then
  insert into application_history(application_id,status) values(p_app,p_status);
  insert into notifications(user_id,judul,isi,tautan)
   select a.user_id,'Status lamaran diperbarui',j.judul||': '||case p_status when 'Reviewed' then 'Ditinjau' when 'Shortlisted' then 'Masuk daftar pilihan'
    when 'Interview' then 'Diundang wawancara' when 'Accepted' then 'Diterima' when 'Rejected' then 'Tidak dilanjutkan' when 'Hired' then 'Mulai bekerja' else 'Terkirim' end,'/lamaran-saya'
   from applications a join jobs j on j.id=a.job_id where a.id=p_app;
  if p_status in ('Accepted','Hired')
   and (select count(*) from applications where job_id=v_job and status in ('Accepted','Hired'))>=coalesce(v_kuota,1) then
   update jobs set aktif=false where id=v_job and aktif;
   if found then
    insert into notifications(user_id,judul,isi,tautan) values(auth.uid(),'Lowongan ditutup otomatis','Kuota "'||v_judul||'" terpenuhi, lowongan tidak tayang lagi.','/lowongan-saya');
   end if;
  end if;
 end if;
end $$;

-- 11. Data untuk admin
create function admin_data(p_role text,p_daerah text default null,p_q text default null)
returns table(id uuid,email text,role text,nama text,domisili text,kabupaten text,wa text,verified boolean,created_at timestamptz,jenis_lembaga text,
 alamat text,verif_status text,verif_dokumen text,umur int,jumlah_lowongan bigint,lengkap boolean)
language sql security definer set search_path=public as $$
 select p.id,u.email::text,p.role,p.nama,p.domisili,p.kabupaten,p.wa,p.verified,p.created_at,p.jenis_lembaga,p.alamat,p.verif_status,p.verif_dokumen,
  case when p.tgl_lahir is not null then date_part('year',age(p.tgl_lahir))::int end,
  (select count(*) from jobs j where j.owner=p.id),
  (coalesce(p.nama,'')<>'' and coalesce(p.wa,'')<>'' and coalesce(p.domisili,'')<>'')
 from profiles p join auth.users u on u.id=p.id
 where is_admin() and p.role=p_role and (p_daerah is null or p_daerah='' or p.domisili=p_daerah)
  and (p_q is null or p_q='' or (coalesce(p.nama,'')||' '||coalesce(u.email,'')||' '||coalesce(p.kabupaten,'')) ilike '%'||p_q||'%')
 order by (p.verif_status='diperiksa') desc, p.created_at desc limit 300
$$;

create function admin_diterima() returns table(app_id bigint,ustadz text,email text,wa text,yayasan text,judul text,daerah text,status text,tgl timestamptz)
language sql security definer set search_path=public as $$
 select a.id,pu.nama,u.email::text,pu.wa,py.nama,j.judul,j.daerah,a.status,a.updated_at
 from applications a join profiles pu on pu.id=a.user_id join auth.users u on u.id=a.user_id
  join jobs j on j.id=a.job_id join profiles py on py.id=j.owner
 where is_admin() and a.status in ('Accepted','Hired') order by a.updated_at desc limit 300
$$;

grant execute on function set_wa_lowongan(bigint,text[]) to authenticated;
grant execute on function kontak_lowongan(bigint) to authenticated;
grant execute on function lowongan_saya() to authenticated;
grant execute on function lamar(bigint,text) to authenticated;
grant execute on function hubungi_ustadz(uuid) to authenticated;
grant execute on function profil_ustadz(uuid) to authenticated;
grant execute on function simpan_profil_lengkap(jsonb) to authenticated;
grant execute on function pelamar_lowongan(bigint) to authenticated;
grant execute on function cari_ustadz(text,text,text) to authenticated;
grant execute on function ubah_status_lamaran(bigint,text,text) to authenticated;
grant execute on function admin_data(text,text,text) to authenticated;
grant execute on function admin_diterima() to authenticated;
