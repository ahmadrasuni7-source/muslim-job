-- Jalankan di Supabase: SQL Editor > New query > Run
create table profiles(
 id uuid primary key references auth.users on delete cascade,
 role text not null default 'ustadz' check (role in ('ustadz','yayasan')),
 nama text, koin int not null default 5 check (koin >= 0),
 verified boolean not null default false, created_at timestamptz default now());
create table jobs(
 id bigint generated always as identity primary key,
 owner uuid not null references profiles(id) on delete cascade,
 judul text not null, kategori text not null, daerah text not null,
 gaji text, syarat text, aktif boolean default true,
 expires_at timestamptz default now() + interval '30 days', created_at timestamptz default now());
create table job_contacts(job_id bigint primary key references jobs(id) on delete cascade, wa text not null);
create table unlocks(user_id uuid references profiles(id), job_id bigint references jobs(id) on delete cascade,
 jenis text check (jenis in ('apply','wa')), created_at timestamptz default now(), primary key(user_id,job_id,jenis));
create table coin_log(id bigint generated always as identity primary key, user_id uuid references profiles(id),
 jumlah int not null, ket text, created_at timestamptz default now());

-- profil otomatis saat daftar (5 koin gratis)
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into profiles(id,role,nama) values(new.id, coalesce(new.raw_user_meta_data->>'role','ustadz'), new.raw_user_meta_data->>'nama');
 insert into coin_log(user_id,jumlah,ket) values(new.id,5,'Bonus pendaftaran');
 return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- lowongan publik (tanpa nomor WA)
create view jobs_public as
 select j.id,j.judul,j.kategori,j.daerah,j.gaji,j.syarat,j.created_at,p.nama as yayasan,p.verified
 from jobs j join profiles p on p.id=j.owner where j.aktif and j.expires_at>now();

-- pasang lowongan (khusus yayasan)
create function buat_lowongan(p_judul text,p_kategori text,p_daerah text,p_gaji text,p_syarat text,p_wa text)
returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='yayasan') then raise exception 'Hanya akun yayasan'; end if;
 insert into jobs(owner,judul,kategori,daerah,gaji,syarat) values(auth.uid(),p_judul,p_kategori,p_daerah,p_gaji,p_syarat) returning id into v;
 insert into job_contacts values(v,p_wa);
 return v;
end $$;

-- lamar / buka WA: potong 1 koin, atomik, tidak dobel potong
create function pakai_koin(p_job bigint,p_jenis text) returns text language plpgsql security definer set search_path=public as $$
declare v_wa text;
begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 if not exists(select 1 from unlocks where user_id=auth.uid() and job_id=p_job and jenis=p_jenis) then
  update profiles set koin=koin-1 where id=auth.uid() and koin>=1;
  if not found then raise exception 'Koin tidak cukup'; end if;
  insert into unlocks(user_id,job_id,jenis) values(auth.uid(),p_job,p_jenis);
  insert into coin_log(user_id,jumlah,ket) values(auth.uid(),-1,p_jenis||' lowongan #'||p_job);
 end if;
 if p_jenis='wa' then select wa into v_wa from job_contacts where job_id=p_job; end if;
 return v_wa;
end $$;

-- keamanan (RLS)
alter table profiles enable row level security; alter table jobs enable row level security;
alter table job_contacts enable row level security; alter table unlocks enable row level security; alter table coin_log enable row level security;
create policy "profil sendiri" on profiles for select using (id=auth.uid());
create policy "log sendiri" on coin_log for select using (user_id=auth.uid());
create policy "unlock sendiri" on unlocks for select using (user_id=auth.uid());
grant select on jobs_public to anon, authenticated;
-- jobs & job_contacts tanpa policy select = tertutup; akses hanya lewat fungsi/view.
