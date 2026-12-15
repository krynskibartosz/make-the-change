-- REVIEW ONLY: install exclusively in a disposable sandbox DB. Not a migration.
begin;
create schema lisiaro_payment_pilot;
revoke all on schema lisiaro_payment_pilot from public, anon, authenticated, service_role;
create table lisiaro_payment_pilot.attempt (
  order_id uuid primary key,
  session_id text unique check (session_id ~ '^cs_test_[a-zA-Z0-9]+$'),
  payment_intent_id text unique check (payment_intent_id ~ '^pi_[a-zA-Z0-9]+$'),
  expected_minor bigint not null check (expected_minor between 1 and 99999999),
  currency text not null check (currency = 'eur'),
  created_at timestamptz not null default statement_timestamp(),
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
  if a.session_id is null or a.session_id is distinct from p_session
     or (a.payment_intent_id is not null and a.payment_intent_id is distinct from p_payment_intent)
     or a.expected_minor is distinct from p_minor or a.currency is distinct from p_currency then
    raise exception 'attempt mismatch';
  end if;
  if p_payment_intent is null or p_payment_intent !~ '^pi_[a-zA-Z0-9]+$' then raise exception 'missing intent'; end if;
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
  if a.payment_intent_id is null then
    update lisiaro_payment_pilot.attempt set payment_intent_id = p_payment_intent where order_id = p_order;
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

-- Only a private operator starts or reads a fixture. The SKU/price are server-side constants.
create function public.lisiaro_pilot_prepare_test(p_order uuid, p_create boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a lisiaro_payment_pilot.attempt%rowtype;
begin
  if p_create is true then
    insert into lisiaro_payment_pilot.attempt(order_id,expected_minor,currency)
    values (p_order,1350,'eur') on conflict (order_id) do nothing;
  end if;
  select * into a from lisiaro_payment_pilot.attempt where order_id = p_order;
  if not found then return null; end if;
  return jsonb_build_object('session', a.session_id, 'minor', a.expected_minor, 'currency', a.currency,
    'state', a.state, 'expires', extract(epoch from (a.created_at + interval '1 hour'))::bigint);
end
$$;

create function public.lisiaro_pilot_bind_test(p_order uuid,p_session text)
returns text language plpgsql security definer set search_path = '' as $$
declare a lisiaro_payment_pilot.attempt%rowtype;
begin
  select * into strict a from lisiaro_payment_pilot.attempt where order_id = p_order for update;
  if p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9]+$' or
     (a.session_id is not null and a.session_id is distinct from p_session) then
    raise exception 'session mismatch';
  end if;
  update lisiaro_payment_pilot.attempt set session_id = p_session where order_id = p_order and session_id is null;
  return 'bound';
end
$$;

-- An operator may reconcile a missing webhook only from Stripe's server-read state.
-- The application never supplies a browser-asserted session, intent, or amount.
create function public.lisiaro_pilot_reconcile_test(
  p_order uuid,p_session text,p_payment_intent text,p_minor bigint,p_currency text
) returns text language plpgsql security definer set search_path = '' as $$
declare a lisiaro_payment_pilot.attempt%rowtype;
begin
  select * into strict a from lisiaro_payment_pilot.attempt where order_id = p_order for update;
  if a.session_id is null or a.session_id is distinct from p_session or p_payment_intent is null or
     p_payment_intent !~ '^pi_[a-zA-Z0-9]+$' or
     (a.payment_intent_id is not null and a.payment_intent_id is distinct from p_payment_intent) or
     a.expected_minor is distinct from p_minor or a.currency is distinct from p_currency then
    raise exception 'reconciliation mismatch';
  end if;
  update lisiaro_payment_pilot.attempt set payment_intent_id = p_payment_intent, state = 'paid' where order_id = p_order;
  insert into lisiaro_payment_pilot.review_queue(order_id) values (p_order) on conflict do nothing;
  return 'paid';
end
$$;
revoke all on function public.lisiaro_pilot_prepare_test(uuid,boolean), public.lisiaro_pilot_bind_test(uuid,text),
  public.lisiaro_pilot_reconcile_test(uuid,text,text,bigint,text) from public, anon, authenticated;
grant execute on function public.lisiaro_pilot_prepare_test(uuid,boolean), public.lisiaro_pilot_bind_test(uuid,text),
  public.lisiaro_pilot_reconcile_test(uuid,text,text,bigint,text) to service_role;

commit;
