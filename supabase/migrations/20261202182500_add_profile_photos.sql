alter table public.profiles
  add column if not exists avatar_url text;

grant select (avatar_url)
  on table public.profiles to authenticated;
grant update (avatar_url)
  on table public.profiles to authenticated;

drop policy if exists "Users update own profile photo" on public.profiles;
create policy "Users update own profile photo"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Profile photos are publicly readable" on storage.objects;
drop policy if exists "Users upload own profile photos" on storage.objects;
drop policy if exists "Users update own profile photos" on storage.objects;
drop policy if exists "Users delete own profile photos" on storage.objects;

create policy "Profile photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'profile-photos');

create policy "Users upload own profile photos"
  on storage.objects for insert
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users update own profile photos"
  on storage.objects for update
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own profile photos"
  on storage.objects for delete
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
