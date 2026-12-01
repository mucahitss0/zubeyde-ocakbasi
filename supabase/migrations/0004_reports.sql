-- ZÜBEYDE OCAKBAŞI: 0004_reports.sql

create or replace function public.admin_review_report(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_from date := coalesce(p_from, ((now() at time zone 'Europe/Istanbul')::date - 29));
  v_to date := coalesce(p_to, (now() at time zone 'Europe/Istanbul')::date);
  v_summary jsonb;
  v_dist jsonb;
  v_trend jsonb;
  v_tags jsonb;
  v_areas jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  with filtered as (
    select r.*,
      (r.created_at at time zone 'Europe/Istanbul')::date as ist_day,
      coalesce(t.area, 'Genel') as area_name,
      coalesce(t.label, 'Masa Belirtilmedi') as table_label
    from public.reviews r
    left join public.restaurant_tables t on t.id = r.table_id
    where (r.created_at at time zone 'Europe/Istanbul')::date between v_from and v_to
  )
  select jsonb_build_object(
    'total', count(*),
    'avg_overall', round(avg(overall)::numeric, 2),
    'avg_food', round(avg(food)::numeric, 2),
    'avg_service', round(avg(service)::numeric, 2),
    'avg_cleanliness', round(avg(cleanliness)::numeric, 2),
    'avg_value', round(avg(value)::numeric, 2),
    'avg_atmosphere', round(avg(atmosphere)::numeric, 2),
    'low_count', count(*) filter (where overall <= 2),
    'nps_count', count(nps),
    'nps', case
      when count(nps) = 0 then null
      else round(
        (
          (count(*) filter (where nps >= 9)::numeric / count(nps)) -
          (count(*) filter (where nps <= 6)::numeric / count(nps))
        ) * 100
      )
    end
  ) into v_summary from filtered;

  select coalesce(jsonb_agg(jsonb_build_object('score', s.score, 'count', coalesce(c.cnt, 0)) order by s.score), '[]'::jsonb)
  into v_dist
  from generate_series(1, 5) as s(score)
  left join (
    select overall, count(*) as cnt
    from public.reviews
    where (created_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by overall
  ) c on c.overall = s.score;

  select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'count', d.cnt, 'avg', d.avg_score) order by d.day), '[]'::jsonb)
  into v_trend
  from (
    select (created_at at time zone 'Europe/Istanbul')::date as day,
           count(*) as cnt,
           round(avg(overall)::numeric, 2) as avg_score
    from public.reviews
    where (created_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by 1
  ) d;

  select coalesce(jsonb_agg(jsonb_build_object('tag', t.tag, 'count', t.cnt) order by t.cnt desc), '[]'::jsonb)
  into v_tags
  from (
    select unnest(tags) as tag, count(*) as cnt
    from public.reviews
    where (created_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by 1
    limit 12
  ) t;

  select coalesce(jsonb_agg(jsonb_build_object('area', a.area_name, 'count', a.cnt, 'avg', a.avg_score) order by a.cnt desc), '[]'::jsonb)
  into v_areas
  from (
    select coalesce(rt.area, 'Genel') as area_name,
           count(*) as cnt,
           round(avg(r.overall)::numeric, 2) as avg_score
    from public.reviews r
    left join public.restaurant_tables rt on rt.id = r.table_id
    where (r.created_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by 1
  ) a;

  return jsonb_build_object(
    'summary', v_summary,
    'distribution', v_dist,
    'trend', v_trend,
    'tags', v_tags,
    'areas', v_areas
  );
end;
$$;

create or replace function public.admin_reservation_report(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_from date := coalesce(p_from, ((now() at time zone 'Europe/Istanbul')::date - 29));
  v_to date := coalesce(p_to, (now() at time zone 'Europe/Istanbul')::date);
  v_summary jsonb;
  v_daily jsonb;
  v_statuses jsonb;
  v_sources jsonb;
  v_heatmap jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  with filtered as (
    select *,
      (reserved_at at time zone 'Europe/Istanbul')::date as ist_day,
      extract(isodow from (reserved_at at time zone 'Europe/Istanbul'))::int as dow,
      extract(hour from (reserved_at at time zone 'Europe/Istanbul'))::int as hr
    from public.reservations
    where (reserved_at at time zone 'Europe/Istanbul')::date between v_from and v_to
  )
  select jsonb_build_object(
    'total', count(*),
    'total_covers', coalesce(sum(party_size), 0),
    'confirmed_rate', case
      when count(*) = 0 then null
      else round((count(*) filter (where status in ('confirmed', 'completed'))::numeric / count(*)) * 100, 1)
    end,
    'no_show_rate', case
      when count(*) filter (where status in ('completed', 'no_show')) = 0 then null
      else round((count(*) filter (where status = 'no_show')::numeric / count(*) filter (where status in ('completed', 'no_show'))) * 100, 1)
    end
  ) into v_summary from filtered;

  select coalesce(jsonb_agg(jsonb_build_object('day', d.ist_day, 'count', d.cnt, 'covers', d.covers) order by d.ist_day), '[]'::jsonb)
  into v_daily
  from (
    select (reserved_at at time zone 'Europe/Istanbul')::date as ist_day,
           count(*) as cnt,
           coalesce(sum(party_size), 0) as covers
    from public.reservations
    where (reserved_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by 1
  ) d;

  select coalesce(jsonb_agg(jsonb_build_object('status', s.status, 'count', s.cnt)), '[]'::jsonb)
  into v_statuses
  from (
    select status, count(*) as cnt
    from public.reservations
    where (reserved_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by status
  ) s;

  select coalesce(jsonb_agg(jsonb_build_object('source', s.source, 'count', s.cnt)), '[]'::jsonb)
  into v_sources
  from (
    select source, count(*) as cnt
    from public.reservations
    where (reserved_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by source
  ) s;

  select coalesce(jsonb_agg(jsonb_build_object('dow', h.dow, 'hour', h.hr, 'count', h.cnt) order by h.cnt desc), '[]'::jsonb)
  into v_heatmap
  from (
    select extract(isodow from (reserved_at at time zone 'Europe/Istanbul'))::int as dow,
           extract(hour from (reserved_at at time zone 'Europe/Istanbul'))::int as hr,
           count(*) as cnt
    from public.reservations
    where (reserved_at at time zone 'Europe/Istanbul')::date between v_from and v_to
      and status in ('pending', 'confirmed', 'completed')
    group by 1, 2
    limit 24
  ) h;

  return jsonb_build_object(
    'summary', v_summary,
    'daily', v_daily,
    'statuses', v_statuses,
    'sources', v_sources,
    'peak_hours', v_heatmap
  );
end;
$$;

create or replace function public.admin_qr_report(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_from date := coalesce(p_from, ((now() at time zone 'Europe/Istanbul')::date - 29));
  v_to date := coalesce(p_to, (now() at time zone 'Europe/Istanbul')::date);
  v_total bigint;
  v_daily jsonb;
  v_tables jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  select count(*) into v_total
  from public.qr_scans
  where (scanned_at at time zone 'Europe/Istanbul')::date between v_from and v_to;

  select coalesce(jsonb_agg(jsonb_build_object('day', d.ist_day, 'count', d.cnt) order by d.ist_day), '[]'::jsonb)
  into v_daily
  from (
    select (scanned_at at time zone 'Europe/Istanbul')::date as ist_day,
           count(*) as cnt
    from public.qr_scans
    where (scanned_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by 1
  ) d;

  select coalesce(jsonb_agg(jsonb_build_object('code', t.code, 'label', t.label, 'area', t.area, 'count', t.cnt) order by t.cnt desc), '[]'::jsonb)
  into v_tables
  from (
    select qs.code,
           coalesce(rt.label, case when qs.code = 'menu' then 'Genel Menü' else qs.code end) as label,
           coalesce(rt.area, '-') as area,
           count(*) as cnt
    from public.qr_scans qs
    left join public.restaurant_tables rt on rt.id = qs.table_id
    where (qs.scanned_at at time zone 'Europe/Istanbul')::date between v_from and v_to
    group by qs.code, rt.label, rt.area
  ) t;

  return jsonb_build_object(
    'total', v_total,
    'daily', v_daily,
    'tables', v_tables
  );
end;
$$;

revoke all on function public.admin_review_report(date, date) from public;
grant execute on function public.admin_review_report(date, date) to authenticated;

revoke all on function public.admin_reservation_report(date, date) from public;
grant execute on function public.admin_reservation_report(date, date) to authenticated;

revoke all on function public.admin_qr_report(date, date) from public;
grant execute on function public.admin_qr_report(date, date) to authenticated;
