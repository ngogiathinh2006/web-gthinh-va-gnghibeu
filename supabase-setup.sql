-- =====================================================================
-- Cài đặt cơ sở dữ liệu cho web "Anh và Em"
-- Cách dùng: Supabase > SQL Editor > New query > dán toàn bộ file này > Run
-- =====================================================================

-- 1) Bảng nhật ký
create table if not exists public.entries (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('anh', 'em')),
  body        text not null default '',
  photo_path  text,
  entry_date  date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2) Bảng ảnh chung (ảnh đang dùng = ảnh có selected_at mới nhất)
create table if not exists public.covers (
  id          uuid primary key default gen_random_uuid(),
  photo_path  text not null,
  added_by    text check (added_by in ('anh', 'em')),
  created_at  timestamptz not null default now(),
  selected_at timestamptz not null default now()
);

-- 2b) Tưới cây: mỗi người tưới một lần mỗi ngày
create table if not exists public.waterings (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('anh', 'em')),
  water_date  date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  created_at  timestamptz not null default now(),
  unique (author, water_date)
);

-- 2c) Lời nhắn treo trên cây
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('anh', 'em')),
  body        text not null check (char_length(body) between 1 and 120),
  created_at  timestamptz not null default now()
);

-- 3) Quyền truy cập: ai mở web cũng xem và viết được (đúng như yêu cầu "không khoá")
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.entries, public.covers, public.waterings, public.notes to anon, authenticated;
alter table public.entries enable row level security;
alter table public.covers  enable row level security;
alter table public.waterings enable row level security;
alter table public.notes   enable row level security;

drop policy if exists "public all entries" on public.entries;
create policy "public all entries" on public.entries
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "public all covers" on public.covers;
create policy "public all covers" on public.covers
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "public all waterings" on public.waterings;
create policy "public all waterings" on public.waterings
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "public all notes" on public.notes;
create policy "public all notes" on public.notes
  for all to anon, authenticated using (true) with check (true);

-- 4) Đồng bộ trực tiếp: máy này viết, máy kia thấy ngay
do $$ begin
  alter publication supabase_realtime add table public.entries;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.covers;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.waterings;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.notes;
exception when duplicate_object then null; end $$;

-- 5) Kho ảnh (công khai để hiện ảnh trên web), tối đa 10 MB/ảnh
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "photos read"   on storage.objects;
drop policy if exists "photos upload" on storage.objects;
drop policy if exists "photos delete" on storage.objects;
create policy "photos read"   on storage.objects for select to anon, authenticated using (bucket_id = 'photos');
create policy "photos upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'photos');
create policy "photos delete" on storage.objects for delete to anon, authenticated using (bucket_id = 'photos');

-- =====================================================================
-- Nâng cấp bản 2: thêm MỘT bảng mới cho tâm trạng, câu hỏi mỗi ngày,
-- danh sách muốn làm, chọn giúp, hộp thời gian, thả tim và trả lời nhật ký.
-- Không đụng tới dữ liệu cũ. Chạy lại nhiều lần cũng không sao.
-- Cách dùng: Supabase > SQL Editor > New query > dán toàn bộ file này > Run
-- =====================================================================
create table if not exists public.extras (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('mood','answer','plan','pick','capsule','like','reply')),
  author      text not null check (author in ('anh', 'em')),
  day         date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  body        text not null default '' check (char_length(body) <= 5000),
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- Mỗi người chỉ có một tâm trạng và một câu trả lời cho mỗi ngày
create unique index if not exists extras_one_per_day
  on public.extras (kind, author, day) where kind in ('mood', 'answer');

grant select, insert, update, delete on public.extras to anon, authenticated;
alter table public.extras enable row level security;
do $$ begin
  create policy "public all extras" on public.extras
    for all to anon, authenticated using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.extras;
exception when duplicate_object then null; end $$;
