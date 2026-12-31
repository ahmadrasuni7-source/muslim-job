-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v13 sudah sukses.
-- Hanya MENAMBAH kolom/fungsi/pemicu; tidak mengubah data yang ada.
-- Email tidak akan terkirim sebelum alamat dan rahasia diisi (lihat petunjuk di bawah).

create extension if not exists pg_net with schema extensions;

alter table profiles add column email_notif boolean not null default true;
insert into pengaturan values('email_url',''),('email_rahasia','') on conflict do nothing;

create function atur_email_notif(p_aktif boolean) returns void language sql security definer set search_path=public as $$
 update profiles set email_notif=p_aktif where id=auth.uid() $$;

-- Setiap notifikasi baru juga dikirim ke email pengguna (kecuali dimatikan, atau melebihi 20 per hari)
create function kirim_email_notif() returns trigger language plpgsql security definer set search_path=public as $$
declare v_url text; v_rahasia text; v_ok boolean; v_n int; v_email text;
begin
 begin
  select coalesce(nilai,'') into v_url from pengaturan where kunci='email_url';
  select coalesce(nilai,'') into v_rahasia from pengaturan where kunci='email_rahasia';
  if coalesce(v_url,'')='' or coalesce(v_rahasia,'')='' then return new; end if;
  select email_notif into v_ok from profiles where id=new.user_id;
  if not coalesce(v_ok,true) then return new; end if;
  select count(*) into v_n from notifications where user_id=new.user_id and created_at>now()-interval '1 day';
  if v_n>20 then return new; end if;
  select email into v_email from auth.users where id=new.user_id;
  if v_email is null then return new; end if;
  perform net.http_post(
   url := v_url,
   body := jsonb_build_object('to',v_email,'judul',new.judul,'isi',new.isi,'tautan',new.tautan),
   headers := jsonb_build_object('Content-Type','application/json','x-rahasia',v_rahasia));
 exception when others then
  null; -- kegagalan email tidak boleh menggagalkan notifikasi
 end;
 return new;
end $$;

create trigger notif_email after insert on notifications for each row execute function kirim_email_notif();

grant execute on function atur_email_notif(boolean) to authenticated;

-- SETELAH Brevo dan Hostinger siap, jalankan dua baris ini (query terpisah, ganti rahasianya):
-- update pengaturan set nilai='https://muslimjob.rahmatan.id/api/notif-email' where kunci='email_url';
-- update pengaturan set nilai='ISI-RAHASIA-PANJANG-YANG-SAMA-DENGAN-HOSTINGER' where kunci='email_rahasia';
