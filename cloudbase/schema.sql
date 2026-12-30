create table public.oasis_messages (
  id text primary key, name text not null check (char_length(name) between 1 and 18),
  body text not null check (char_length(body) between 1 and 200), created bigint not null
);
create table public.oasis_likes (
  id text references public.oasis_messages(id) on delete cascade, voter text, primary key(id,voter)
);
create table public.oasis_limits (ip_hash text primary key, next_time timestamptz not null);
alter table public.oasis_messages enable row level security;
alter table public.oasis_likes enable row level security;
alter table public.oasis_limits enable row level security;
revoke all on public.oasis_messages,public.oasis_likes,public.oasis_limits from public,anon,authenticated;
create function public.oasis_book(op text, args jsonb) returns jsonb
language plpgsql security definer set search_path = pg_catalog as $$
declare
  now_time timestamptz := clock_timestamp();
  mid text := args->>'id';
  result jsonb;
begin
  if op='list' then
    select coalesce(jsonb_agg(to_jsonb(m) order by m.id desc),'[]'::jsonb) into result
    from (select a.*,
      (select count(*) from public.oasis_likes l where l.id=a.id) as likes,
      exists(select 1 from public.oasis_likes l where l.id=a.id and l.voter=args->>'voter') as liked
      from public.oasis_messages a where args->>'cursor' is null or a.id < args->>'cursor'
      order by a.id desc limit 21) m;
    return result;
  elsif op='post' then
    insert into public.oasis_limits as r values(args->>'ip',now_time+interval '60 seconds')
    on conflict(ip_hash) do update set next_time=excluded.next_time where r.next_time<=now_time;
    if not found then
      return jsonb_build_object('wait',(select ceil(extract(epoch from next_time-clock_timestamp())) from public.oasis_limits where ip_hash=args->>'ip'));
    end if;
    insert into public.oasis_messages values(mid,args->>'name',args->>'body',floor(extract(epoch from now_time)*1000));
    return jsonb_build_object('id',mid);
  elsif op='like' then
    perform 1 from public.oasis_messages where id=mid for update;
    if not found then return jsonb_build_object('missing',true); end if;
    insert into public.oasis_likes values(mid,args->>'voter') on conflict do nothing;
    return jsonb_build_object('likes',(select count(*) from public.oasis_likes where id=mid),'liked',true);
  elsif op='delete' then
    delete from public.oasis_messages where id=mid;
    return jsonb_build_object('ok',true);
  end if;
  raise exception 'invalid operation';
end $$;
revoke all on function public.oasis_book(text,jsonb) from public,anon,authenticated;
grant execute on function public.oasis_book(text,jsonb) to service_role;
