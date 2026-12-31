-- Jalankan sekali di Supabase SQL Editor (seluruhnya sekaligus). Syarat: v15 sudah sukses.
-- Hanya MENAMBAH kolom/tabel/fungsi; data yang ada tidak dihapus.

-- 1. Daftar dengan Google: peran dipilih setelah masuk pertama kali
alter table profiles add column peran_dikonfirmasi boolean not null default true;

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare v_role text := new.raw_user_meta_data->>'role';
begin
 insert into profiles(id,role,nama,peran_dikonfirmasi) values(new.id,
  case when v_role in ('ustadz','yayasan') then v_role else 'ustadz' end,
  coalesce(new.raw_user_meta_data->>'nama',new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),
  coalesce(v_role in ('ustadz','yayasan'),false));
 insert into coin_log(user_id,jumlah,ket) values(new.id,5,'Bonus pendaftaran');
 return new;
end $$;

create function atur_peran(p_role text) returns void language plpgsql security definer set search_path=public as $$
begin
 if p_role not in ('ustadz','yayasan') then raise exception 'Peran tidak valid'; end if;
 update profiles set role=p_role, peran_dikonfirmasi=true where id=auth.uid() and not peran_dikonfirmasi;
 if not found then raise exception 'Peran sudah ditetapkan'; end if;
end $$;

-- 2. Pantauan kesalahan sendiri (tanpa layanan pihak ketiga)
create table error_log(
 id bigint generated always as identity primary key,
 pesan text not null, halaman text, detail text,
 jumlah int not null default 1,
 pertama timestamptz default now(), terakhir timestamptz default now());
alter table error_log enable row level security;

create function catat_error(p_pesan text,p_halaman text,p_detail text) returns void language plpgsql security definer set search_path=public as $$
declare v_id bigint; v_pesan text := left(coalesce(p_pesan,''),300); v_hal text := left(coalesce(p_halaman,''),200);
begin
 if v_pesan='' then return; end if;
 select id into v_id from error_log where pesan=v_pesan and halaman=v_hal and terakhir>now()-interval '1 hour' limit 1;
 if v_id is not null then update error_log set jumlah=jumlah+1,terakhir=now() where id=v_id; return; end if;
 if (select count(*) from error_log where pertama>now()-interval '1 hour')>=100 then return; end if;
 insert into error_log(pesan,halaman,detail) values(v_pesan,v_hal,left(coalesce(p_detail,''),1500));
end $$;

create function admin_error() returns table(id bigint,pesan text,halaman text,detail text,jumlah int,terakhir timestamptz)
language sql security definer set search_path=public as $$
 select e.id,e.pesan,e.halaman,e.detail,e.jumlah,e.terakhir from error_log e where is_admin() order by e.terakhir desc limit 100 $$;

create function admin_bersihkan_error() returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'Bukan admin'; end if;
 delete from error_log where true;
end $$;

grant execute on function atur_peran(text) to authenticated;
grant execute on function catat_error(text,text,text) to anon, authenticated;
grant execute on function admin_error() to authenticated;
grant execute on function admin_bersihkan_error() to authenticated;
