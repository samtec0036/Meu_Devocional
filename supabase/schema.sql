-- Rodar no SQL Editor do Supabase

create table notes (
  id uuid default gen_random_uuid() primary key,
  folder text not null,
  title text default 'Sem título',
  content text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table notes enable row level security;
create policy "allow_all" on notes for all using (true) with check (true);

create table pdfs (
  id uuid default gen_random_uuid() primary key,
  folder text not null,
  name text not null,
  display_name text not null,
  storage_path text not null,
  created_at timestamptz default now()
);

alter table pdfs enable row level security;
create policy "allow_all" on pdfs for all using (true) with check (true);
