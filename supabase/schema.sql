-- plane-model-archive v1 数据结构
-- 用法：Supabase 控制台 → SQL Editor → 粘贴全文 → Run（可重复执行）

create table if not exists public.models (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity,
  category text not null default 'airliner' check (category in ('airliner', 'military', 'other')),
  scale text not null,
  brand text not null,
  aircraft_type text,
  operator text,
  registration text,
  livery text,
  special_livery boolean not null default false,
  item_no text,
  story text,
  note text,
  photo_path text,
  thumb_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists models_seq_idx on public.models (seq desc);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists models_touch_updated_at on public.models;
create trigger models_touch_updated_at
before update on public.models
for each row execute function public.touch_updated_at();

-- 权限：所有人可读，只有登录账号可写
alter table public.models enable row level security;

drop policy if exists models_public_read on public.models;
create policy models_public_read on public.models
  for select using (true);

drop policy if exists models_auth_write on public.models;
create policy models_auth_write on public.models
  for all to authenticated using (true) with check (true);

-- 包装盒照片：公开可读的存储桶，只有登录账号能上传 / 覆盖 / 删除
insert into storage.buckets (id, name, public)
values ('box-photos', 'box-photos', true)
on conflict (id) do nothing;

drop policy if exists photos_public_read on storage.objects;
create policy photos_public_read on storage.objects
  for select using (bucket_id = 'box-photos');

drop policy if exists photos_auth_insert on storage.objects;
create policy photos_auth_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'box-photos');

drop policy if exists photos_auth_update on storage.objects;
create policy photos_auth_update on storage.objects
  for update to authenticated using (bucket_id = 'box-photos');

drop policy if exists photos_auth_delete on storage.objects;
create policy photos_auth_delete on storage.objects
  for delete to authenticated using (bucket_id = 'box-photos');
