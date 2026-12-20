begin;
create table public.lessons (
 day date primary key,
 cards jsonb not null check (jsonb_typeof(cards)='array' and jsonb_array_length(cards)=25)
);
alter table public.lessons enable row level security;
revoke all on public.lessons from anon,authenticated;
grant select on public.lessons to anon;
grant all on public.lessons to service_role;
create policy readable on public.lessons for select to anon using (day <= (now() at time zone 'Asia/Tokyo')::date);
insert into storage.buckets(id,name,public) values ('media','media',true);
commit;
