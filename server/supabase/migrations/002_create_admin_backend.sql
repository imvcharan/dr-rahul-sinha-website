create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  role text not null default 'admin' check (role in ('superadmin', 'admin')),
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.seo_pages (
  route text primary key check (route like '/%'),
  title text not null check (char_length(title) between 10 and 70),
  description text not null check (char_length(description) between 50 and 170),
  keywords text not null,
  og_image text not null,
  schema_type text not null,
  is_indexed boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_users(id)
);

create table if not exists public.content_blocks (
  key text primary key,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_users(id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.admin_users(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

alter table public.appointment_requests
  add column if not exists status text not null default 'new'
    check (status in ('new', 'confirmed', 'contacted', 'completed', 'cancelled')),
  add column if not exists admin_notes text,
  add column if not exists assigned_to uuid references public.admin_users(id),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_admin_sessions_user on public.admin_sessions(admin_user_id);
create index if not exists idx_admin_sessions_expiry on public.admin_sessions(expires_at);
create index if not exists idx_appointment_requests_status on public.appointment_requests(status);
create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);

alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.seo_pages enable row level security;
alter table public.content_blocks enable row level security;
alter table public.audit_logs enable row level security;
