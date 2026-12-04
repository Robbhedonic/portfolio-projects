create table if not exists public.portfolio_stats (
  id text primary key,
  visit_count bigint not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.portfolio_stats (id, visit_count)
values ('portfolio', 0)
on conflict (id) do nothing;

alter table public.portfolio_stats enable row level security;

create policy "Public can read portfolio stats"
on public.portfolio_stats
for select
to anon, authenticated
using (true);

grant select on public.portfolio_stats to anon, authenticated;

create or replace function public.increment_portfolio_visits()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count bigint;
begin
  update public.portfolio_stats
  set visit_count = visit_count + 1,
      updated_at = timezone('utc', now())
  where id = 'portfolio'
  returning visit_count into new_count;

  if new_count is null then
    insert into public.portfolio_stats (id, visit_count)
    values ('portfolio', 1)
    on conflict (id) do update
    set visit_count = public.portfolio_stats.visit_count + 1,
        updated_at = timezone('utc', now())
    returning visit_count into new_count;
  end if;

  return new_count;
end;
$$;

revoke all on function public.increment_portfolio_visits() from public;
grant execute on function public.increment_portfolio_visits() to anon, authenticated;
