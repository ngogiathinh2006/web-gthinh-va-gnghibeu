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
