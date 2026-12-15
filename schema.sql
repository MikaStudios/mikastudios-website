create table bookings (id uuid primary key, details jsonb not null, total numeric not null, deposit numeric not null,
  status text not null default 'pending', created_at timestamptz default now());
create table slots (slot text primary key, booking_id uuid not null references bookings, expires_at timestamptz);
alter table bookings enable row level security;
alter table slots enable row level security;
insert into storage.buckets (id, name, public) values ('inspo', 'inspo', false);
