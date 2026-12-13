create table if not exists public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 8 and 20),
  service text not null check (
    service in (
      'Hernia surgery',
      'Gallbladder care',
      'Laparoscopic surgery',
      'Bariatric surgery',
      'General consultation'
    )
  ),
  preferred_date date,
  created_at timestamptz not null default now()
);

alter table public.appointment_requests enable row level security;
