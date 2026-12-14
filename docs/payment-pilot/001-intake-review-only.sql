-- REVIEW ONLY: install exclusively in a disposable sandbox DB. Not a migration.
begin;
create schema lisiaro_payment_pilot;
revoke all on schema lisiaro_payment_pilot from public, anon, authenticated, service_role;
create table lisiaro_payment_pilot.attempt (
  order_id uuid primary key,
  session_id text not null unique check (session_id ~ '^cs_test_[a-zA-Z0-9]+$'),
  payment_intent_id text not null unique check (payment_intent_id ~ '^pi_[a-zA-Z0-9]+$'),
  expected_minor bigint not null check (expected_minor between 1 and 99999999),
  currency text not null check (currency = 'eur'),
  state text not null default 'pending' check (state in ('pending','failed','paid'))
);
create table lisiaro_payment_pilot.event (
  event_id text primary key check (event_id ~ '^evt_[a-zA-Z0-9]+$'),
  order_id uuid not null references lisiaro_payment_pilot.attempt(order_id),
  incoming_state text not null check (incoming_state in ('pending','failed','paid')),
  received_at timestamptz not null default statement_timestamp()
);
create table lisiaro_payment_pilot.review_queue (
  order_id uuid primary key references lisiaro_payment_pilot.attempt(order_id),
  queued_at timestamptz not null default statement_timestamp()
);
alter table lisiaro_payment_pilot.attempt enable row level security;
alter table lisiaro_payment_pilot.event enable row level security;
alter table lisiaro_payment_pilot.review_queue enable row level security;
revoke all on all tables in schema lisiaro_payment_pilot from public, anon, authenticated, service_role;

create function public.lisiaro_pilot_ingest_test(
  p_event text, p_order uuid, p_session text, p_payment_intent text,
  p_minor bigint, p_currency text, p_state text
) returns text language plpgsql security definer set search_path = '' as $$
declare
  a lisiaro_payment_pilot.attempt%rowtype;
  e lisiaro_payment_pilot.event%rowtype;
begin
  if p_state is null or p_state not in ('pending','failed','paid') then
    raise exception 'unsupported state';
  end if;
  select * into strict a from lisiaro_payment_pilot.attempt where order_id = p_order for update;
  if a.session_id is distinct from p_session or a.payment_intent_id is distinct from p_payment_intent
     or a.expected_minor is distinct from p_minor or a.currency is distinct from p_currency then
    raise exception 'attempt mismatch';
  end if;
  insert into lisiaro_payment_pilot.event(event_id, order_id, incoming_state)
  values (p_event, p_order, p_state)
  on conflict (event_id) do nothing;
  if not found then
    select * into strict e from lisiaro_payment_pilot.event where event_id = p_event;
    if e.order_id is distinct from p_order or e.incoming_state is distinct from p_state then
      raise exception 'event mismatch';
    end if;
    return 'duplicate';
  end if;
  if p_state = 'paid' then
    update lisiaro_payment_pilot.attempt set state = 'paid' where order_id = p_order and state <> 'paid';
    insert into lisiaro_payment_pilot.review_queue(order_id) values (p_order) on conflict do nothing;
  elsif p_state = 'failed' then
    update lisiaro_payment_pilot.attempt set state = 'failed' where order_id = p_order and state = 'pending';
  end if;
  return 'recorded';
end
$$;
revoke all on function public.lisiaro_pilot_ingest_test(text,uuid,text,text,bigint,text,text) from public, anon, authenticated;
grant execute on function public.lisiaro_pilot_ingest_test(text,uuid,text,text,bigint,text,text) to service_role;
commit;
