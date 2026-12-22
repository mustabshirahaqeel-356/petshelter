-- Pet Shelter: run this once in Supabase -> SQL Editor
create table if not exists pets (
  id           bigint generated always as identity primary key,
  name         text not null check (length(trim(name)) > 0),
  species      text not null check (species in ('Cat','Dog','Rabbit','Bird')),
  age          integer check (age between 0 and 30),
  arrival_date date,
  status       text not null default 'Available' check (status in ('Available','Adopted')),
  notes        text default '',
  created_at   timestamptz not null default now()
);

-- Only the API (service key) talks to this table, so lock out direct public access.
alter table pets enable row level security;

insert into pets (name, species, age, arrival_date, status, notes) values
  ('Mishu',  'Cat',    2, '2026-09-12', 'Available', 'Loves fish'),
  ('Tommy',  'Dog',    4, '2026-08-01', 'Adopted',   'Very loyal'),
  ('Coco',   'Rabbit', 1, '2026-10-02', 'Available', ''),
  ('Mitthu', 'Bird',   3, '2026-07-20', 'Available', 'Talks a lot');
