-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v12 sudah sukses.
-- Hanya MENAMBAH fungsi; tidak mengubah data yang ada.

-- 1. Unduh semua data milik sendiri
create function data_saya() returns jsonb language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 return jsonb_build_object(
  'diunduh_pada', now(),
  'akun', (select to_jsonb(x) from (select u.email,u.created_at from auth.users u where u.id=auth.uid()) x),
  'profil', (select to_jsonb(p) from profiles p where p.id=auth.uid()),
  'lamaran', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
     select a.id,j.judul as lowongan,a.status,a.pesan,a.konfirmasi_ustadz,a.created_at,a.updated_at
     from applications a join jobs j on j.id=a.job_id where a.user_id=auth.uid() order by a.created_at) x),
  'lowongan_saya', (select coalesce(jsonb_agg(to_jsonb(j)),'[]'::jsonb) from jobs j where j.owner=auth.uid()),
  'tersimpan', (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
     select j.judul,s.created_at from saved_jobs s join jobs j on j.id=s.job_id where s.user_id=auth.uid()) x),
  'notifikasi', (select coalesce(jsonb_agg(to_jsonb(n)),'[]'::jsonb) from notifications n where n.user_id=auth.uid()),
  'infaq', (select coalesce(jsonb_agg(to_jsonb(i)),'[]'::jsonb) from infaq i where i.user_id=auth.uid()),
  'riwayat_koin', (select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) from coin_log c where c.user_id=auth.uid())
 );
end $$;

-- 2. Hapus akun sendiri (data pribadi, lamaran, lowongan, dan notifikasi ikut terhapus; catatan infaq tetap tanpa identitas)
create function hapus_akun_saya() returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if coalesce((select is_admin from profiles where id=auth.uid()),false) and (select count(*) from profiles where is_admin)<=1 then
  raise exception 'Akun admin terakhir tidak dapat dihapus';
 end if;
 delete from unlocks where user_id=auth.uid();
 delete from coin_log where user_id=auth.uid();
 delete from auth.users where id=auth.uid();
end $$;

grant execute on function data_saya() to authenticated;
grant execute on function hapus_akun_saya() to authenticated;
