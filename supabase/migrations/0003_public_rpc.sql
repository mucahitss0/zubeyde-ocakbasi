-- ZÜBEYDE OCAKBAŞI: 0003_public_rpc.sql

create or replace function private.verify_secret(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex') = (
      select secret_hash from private.app_secrets where name = 'rpc'
    ),
    false
  );
$$;

create or replace function private.resolve_business_day(
  b public.branches,
  p_local timestamp
)
returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  v_today date := p_local::date;
  v_yesterday date := (p_local - interval '1 day')::date;
  v_dow_y int := extract(isodow from v_yesterday)::int;
  v_cfg jsonb;
  v_open time;
  v_close time;
begin
  v_cfg := b.opening_hours -> (v_dow_y::text);
  if v_cfg is not null and coalesce((v_cfg->>'closed')::boolean, false) = false then
    v_open := (v_cfg->>'open')::time;
    v_close := (v_cfg->>'close')::time;
    if v_close <= v_open then
      if p_local >= (v_yesterday + v_open) and p_local <= ((v_yesterday + interval '1 day') + v_close) then
        return v_yesterday;
      end if;
    end if;
  end if;
  return v_today;
end;
$$;

create or replace function private.is_open_at(
  b public.branches,
  p_at timestamptz,
  p_apply_last_seating boolean
)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
declare
  v_local timestamp := p_at at time zone 'Europe/Istanbul';
  v_bday date;
  v_dow int;
  v_cfg jsonb;
  v_open time;
  v_close time;
  v_open_ts timestamp;
  v_close_ts timestamp;
  v_end_ts timestamp;
begin
  v_bday := private.resolve_business_day(b, v_local);

  if exists (
    select 1 from public.closed_days cd
    where cd.branch_id = b.id and cd.day = v_bday
  ) then
    return false;
  end if;

  v_dow := extract(isodow from v_bday)::int;
  v_cfg := b.opening_hours -> (v_dow::text);
  if v_cfg is null or coalesce((v_cfg->>'closed')::boolean, false) = true then
    return false;
  end if;

  v_open := (v_cfg->>'open')::time;
  v_close := (v_cfg->>'close')::time;

  v_open_ts := v_bday + v_open;
  if v_close <= v_open then
    v_close_ts := (v_bday + interval '1 day') + v_close;
  else
    v_close_ts := v_bday + v_close;
  end if;

  if p_apply_last_seating then
    v_end_ts := v_close_ts - make_interval(mins => b.last_seating_minutes);
    return v_local >= v_open_ts and v_local <= v_end_ts;
  else
    return v_local >= v_open_ts and v_local < v_close_ts;
  end if;
end;
$$;

create or replace function private.generate_reservation_code()
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_chars constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text;
  v_i int;
begin
  loop
    v_code := '';
    for v_i in 1..8 loop
      v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.reservations where code = v_code);
  end loop;
  return v_code;
end;
$$;

create or replace function public.create_reservation(
  p_secret text,
  p_client_hash text,
  p_guest_name text,
  p_phone text,
  p_email text,
  p_party_size int,
  p_reserved_at timestamptz,
  p_area text,
  p_note text,
  p_consent boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_branch public.branches%rowtype;
  v_name text := trim(coalesce(p_guest_name, ''));
  v_phone text := trim(coalesce(p_phone, ''));
  v_email text := nullif(trim(coalesce(p_email, '')), '');
  v_area text := nullif(trim(coalesce(p_area, '')), '');
  v_note text := trim(coalesce(p_note, ''));
  v_local timestamp;
  v_bday date;
  v_today_ist date := (now() at time zone 'Europe/Istanbul')::date;
  v_slot_covers int;
  v_code text;
  v_status text;
  v_confirmed_at timestamptz;
  v_recent_count int;
begin
  if not private.verify_secret(p_secret) then
    raise exception 'Unauthorized';
  end if;

  if p_consent is distinct from true
     or char_length(v_name) < 2 or char_length(v_name) > 80
     or v_phone !~ '^\+90[0-9]{10}$'
     or (v_email is not null and v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
     or p_party_size is null or p_party_size < 1 or p_party_size > 50
     or p_reserved_at is null
     or char_length(v_note) > 500
     or coalesce(trim(p_client_hash), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;

  select * into v_branch from public.branches where is_primary = true limit 1;
  if not found or not v_branch.reservations_enabled then
    return jsonb_build_object('ok', false, 'error', 'reservations_disabled');
  end if;

  select count(*) into v_recent_count
  from public.reservations
  where client_hash = p_client_hash
    and created_at > now() - interval '1 hour';

  if v_recent_count >= 3 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  if p_party_size > v_branch.max_party_online then
    return jsonb_build_object('ok', false, 'error', 'party_too_large');
  end if;

  if p_reserved_at < now() + make_interval(mins => v_branch.lead_minutes) then
    return jsonb_build_object('ok', false, 'error', 'too_soon');
  end if;

  v_local := p_reserved_at at time zone 'Europe/Istanbul';
  v_bday := private.resolve_business_day(v_branch, v_local);

  if v_bday > (v_today_ist + v_branch.max_days_ahead) then
    return jsonb_build_object('ok', false, 'error', 'too_far');
  end if;

  if exists (
    select 1 from public.closed_days cd
    where cd.branch_id = v_branch.id and cd.day = v_bday
  ) then
    return jsonb_build_object('ok', false, 'error', 'closed_day');
  end if;

  if extract(second from v_local) <> 0
     or (extract(minute from v_local)::int % v_branch.slot_minutes) <> 0
     or not private.is_open_at(v_branch, p_reserved_at, true) then
    return jsonb_build_object('ok', false, 'error', 'outside_hours');
  end if;

  if v_branch.max_covers_per_slot is not null then
    perform pg_advisory_xact_lock(
      hashtext(v_branch.id::text || '|' || to_char(p_reserved_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI'))
    );
    select coalesce(sum(party_size), 0) into v_slot_covers
    from public.reservations
    where branch_id = v_branch.id
      and status in ('pending', 'confirmed')
      and reserved_at >= p_reserved_at
      and reserved_at < p_reserved_at + make_interval(mins => v_branch.slot_minutes);

    if v_slot_covers + p_party_size > v_branch.max_covers_per_slot then
      return jsonb_build_object('ok', false, 'error', 'slot_full');
    end if;
  end if;

  v_code := private.generate_reservation_code();
  v_status := case when v_branch.auto_confirm then 'confirmed' else 'pending' end;
  v_confirmed_at := case when v_branch.auto_confirm then now() else null end;

  insert into public.reservations (
    branch_id, code, guest_name, phone, email, party_size,
    reserved_at, area, note, source, status, consent_kvkk,
    client_hash, confirmed_at
  ) values (
    v_branch.id, v_code, v_name, v_phone, v_email, p_party_size,
    p_reserved_at, v_area, v_note, 'web', v_status, true,
    p_client_hash, v_confirmed_at
  );

  return jsonb_build_object('ok', true, 'code', v_code, 'status', v_status);
end;
$$;

create or replace function public.get_reservation_status(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row record;
  v_words text[];
  v_w text;
  v_masked text := '';
begin
  select r.code, r.status, r.reserved_at, r.party_size, r.guest_name, r.area
  into v_row
  from public.reservations r
  where r.code = upper(trim(coalesce(p_code, '')))
  limit 1;

  if not found then
    return null;
  end if;

  v_words := regexp_split_to_array(trim(v_row.guest_name), '\s+');
  foreach v_w in array v_words loop
    if length(v_w) > 0 then
      v_masked := trim(v_masked || ' ' || left(v_w, 1) || '***');
    end if;
  end loop;

  return jsonb_build_object(
    'code', v_row.code,
    'status', v_row.status,
    'reserved_at', v_row.reserved_at,
    'party_size', v_row.party_size,
    'area', v_row.area,
    'guest_initial', v_masked
  );
end;
$$;

create or replace function public.submit_review(
  p_secret text,
  p_client_hash text,
  p_table_code text,
  p_overall smallint,
  p_food smallint,
  p_service smallint,
  p_cleanliness smallint,
  p_value smallint,
  p_atmosphere smallint,
  p_nps smallint,
  p_comment text,
  p_guest_name text,
  p_contact text,
  p_consent_kvkk boolean,
  p_consent_contact boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_branch public.branches%rowtype;
  v_table_id uuid := null;
  v_tcode text := nullif(lower(trim(coalesce(p_table_code, ''))), '');
  v_comment text := trim(coalesce(p_comment, ''));
  v_recent int;
begin
  if not private.verify_secret(p_secret) then
    raise exception 'Unauthorized';
  end if;

  if p_consent_kvkk is distinct from true
     or p_overall is null or p_overall < 1 or p_overall > 5
     or (p_food is not null and (p_food < 1 or p_food > 5))
     or (p_service is not null and (p_service < 1 or p_service > 5))
     or (p_cleanliness is not null and (p_cleanliness < 1 or p_cleanliness > 5))
     or (p_value is not null and (p_value < 1 or p_value > 5))
     or (p_atmosphere is not null and (p_atmosphere < 1 or p_atmosphere > 5))
     or (p_nps is not null and (p_nps < 0 or p_nps > 10))
     or char_length(v_comment) > 1000
     or coalesce(trim(p_client_hash), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;

  select * into v_branch from public.branches where is_primary = true limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;

  select count(*) into v_recent
  from public.reviews
  where client_hash = p_client_hash
    and created_at > now() - interval '12 hours';

  if v_recent >= 1 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  if v_tcode is not null then
    select id into v_table_id
    from public.restaurant_tables
    where branch_id = v_branch.id
      and code = v_tcode
      and is_active = true
    limit 1;
  end if;

  insert into public.reviews (
    branch_id, table_id, overall, food, service, cleanliness,
    value, atmosphere, nps, comment, guest_name, contact,
    consent_kvkk, consent_contact, client_hash
  ) values (
    v_branch.id, v_table_id, p_overall, p_food, p_service, p_cleanliness,
    p_value, p_atmosphere, p_nps, v_comment,
    nullif(trim(coalesce(p_guest_name, '')), ''),
    nullif(trim(coalesce(p_contact, '')), ''),
    true, coalesce(p_consent_contact, false), p_client_hash
  );

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.log_qr_scan(
  p_secret text,
  p_client_hash text,
  p_code text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_branch_id uuid;
  v_code text := lower(trim(coalesce(p_code, 'menu')));
  v_table_id uuid := null;
  v_table_code text := null;
begin
  if not private.verify_secret(p_secret) then
    raise exception 'Unauthorized';
  end if;

  if v_code = '' then
    v_code := 'menu';
  end if;

  select id into v_branch_id from public.branches where is_primary = true limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'table_code', null);
  end if;

  if v_code <> 'menu' then
    select id, code into v_table_id, v_table_code
    from public.restaurant_tables
    where branch_id = v_branch_id
      and code = v_code
      and is_active = true
    limit 1;
  end if;

  if not exists (
    select 1 from public.qr_scans
    where branch_id = v_branch_id
      and client_hash = p_client_hash
      and code = v_code
      and scanned_at > now() - interval '10 minutes'
  ) then
    insert into public.qr_scans (branch_id, table_id, code, client_hash)
    values (v_branch_id, v_table_id, v_code, p_client_hash);
  end if;

  return jsonb_build_object('ok', true, 'table_code', v_table_code);
end;
$$;

create or replace function public.get_notification_settings(p_secret text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_res jsonb;
begin
  if not private.verify_secret(p_secret) then
    raise exception 'Unauthorized';
  end if;

  select jsonb_build_object(
    'branch_name', b.name,
    'recipients', ns.recipients,
    'notify_new_reservation', ns.notify_new_reservation,
    'notify_low_review', ns.notify_low_review,
    'low_review_threshold', ns.low_review_threshold
  )
  into v_res
  from public.branches b
  left join public.notification_settings ns on ns.branch_id = b.id
  where b.is_primary = true
  limit 1;

  return v_res;
end;
$$;

revoke all on function private.verify_secret(text) from public;
revoke all on function private.resolve_business_day(public.branches, timestamp) from public;
revoke all on function private.is_open_at(public.branches, timestamptz, boolean) from public;
revoke all on function private.generate_reservation_code() from public;

revoke all on function public.create_reservation(text, text, text, text, text, int, timestamptz, text, text, boolean) from public;
grant execute on function public.create_reservation(text, text, text, text, text, int, timestamptz, text, text, boolean) to anon, authenticated;

revoke all on function public.get_reservation_status(text) from public;
grant execute on function public.get_reservation_status(text) to anon, authenticated;

revoke all on function public.submit_review(text, text, text, smallint, smallint, smallint, smallint, smallint, smallint, smallint, text, text, text, boolean, boolean) from public;
grant execute on function public.submit_review(text, text, text, smallint, smallint, smallint, smallint, smallint, smallint, smallint, text, text, text, boolean, boolean) to anon, authenticated;

revoke all on function public.log_qr_scan(text, text, text) from public;
grant execute on function public.log_qr_scan(text, text, text) to anon, authenticated;

revoke all on function public.get_notification_settings(text) from public;
grant execute on function public.get_notification_settings(text) to anon, authenticated;
