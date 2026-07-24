create extension if not exists pgcrypto;

create table locations (id uuid primary key default gen_random_uuid(), name text not null, jurisdiction text not null, created_at timestamptz not null default now());
create table staff (id uuid primary key references auth.users(id), location_id uuid not null references locations(id), role text not null check (role in ('owner_gm','shift_manager','line_staff','kitchen_staff')), weekly_availability jsonb not null default '[]', is_minor boolean not null default false, created_at timestamptz not null default now());
create table equipment (id uuid primary key default gen_random_uuid(), location_id uuid not null references locations(id), name text not null, equipment_type text not null check (equipment_type in ('cold_holding','hot_holding','freezer')), safe_min_f numeric(5,2) not null, safe_max_f numeric(5,2) not null, status text not null default 'due' check (status in ('safe','blocked','due')), created_at timestamptz not null default now());
create table menu_items (id uuid primary key default gen_random_uuid(), location_id uuid not null references locations(id), name text not null, station text not null, requires_equipment_id uuid references equipment(id), service_blocked boolean not null default false, block_reason text, created_at timestamptz not null default now());
create table temp_logs (id uuid primary key default gen_random_uuid(), equipment_id uuid not null references equipment(id), logged_by uuid not null references auth.users(id), reading_f numeric(5,2) not null, in_range boolean not null, corrective_action_note text, evidence_hash text not null, logged_at timestamptz not null default now());
create table shifts (id uuid primary key default gen_random_uuid(), staff_id uuid not null references staff(id), location_id uuid not null references locations(id), starts_at timestamptz not null, ends_at timestamptz not null, break_minutes integer not null default 0, status text not null default 'draft' check (status in ('draft','published','completed')), created_at timestamptz not null default now());
create table inventory_items (id uuid primary key default gen_random_uuid(), location_id uuid not null references locations(id), name text not null, unit text not null, current_quantity numeric(10,2) not null default 0, reorder_threshold numeric(10,2) not null, par_level numeric(10,2) not null, velocity_per_day numeric(10,2) not null default 0, created_at timestamptz not null default now());
create table inventory_movements (id uuid primary key default gen_random_uuid(), inventory_item_id uuid not null references inventory_items(id), quantity_delta numeric(10,2) not null check (quantity_delta <> 0), reason text not null, recorded_by uuid not null references auth.users(id), recorded_at timestamptz not null default now());
create table audit_events (id uuid primary key default gen_random_uuid(), location_id uuid not null references locations(id), event_type text not null, summary text not null, actor_id uuid references auth.users(id), previous_hash text not null, evidence_hash text not null unique, solana_signature text, created_at timestamptz not null default now());

create or replace function log_temperature_and_enforce_service(p_equipment_id uuid, p_reading_f numeric, p_corrective_action_note text, p_evidence_hash text)
returns table(log_id uuid, in_range boolean, affected_item_ids uuid[])
language plpgsql security definer set search_path=public as $$
declare v_equipment equipment%rowtype; v_in_range boolean; v_was_blocked boolean; v_log_id uuid; v_ids uuid[];
begin
  select * into v_equipment from equipment where id=p_equipment_id for update;
  if not found then raise exception 'equipment_not_found'; end if;
  if not exists(select 1 from staff where id=auth.uid() and location_id=v_equipment.location_id) then raise exception 'forbidden'; end if;
  v_was_blocked := v_equipment.status='blocked';
  v_in_range := p_reading_f between v_equipment.safe_min_f and v_equipment.safe_max_f;
  if v_was_blocked and v_in_range and coalesce(trim(p_corrective_action_note),'')='' then raise exception 'corrective_action_required'; end if;
  insert into temp_logs(equipment_id,logged_by,reading_f,in_range,corrective_action_note,evidence_hash) values(p_equipment_id,auth.uid(),p_reading_f,v_in_range,nullif(trim(p_corrective_action_note),''),p_evidence_hash) returning id into v_log_id;
  update equipment set status=case when v_in_range then 'safe' else 'blocked' end where id=p_equipment_id;
  update menu_items set service_blocked=not v_in_range, block_reason=case when v_in_range then null else format('%s logged %s°F; safe range is %s–%s°F.',v_equipment.name,p_reading_f,v_equipment.safe_min_f,v_equipment.safe_max_f) end where requires_equipment_id=p_equipment_id returning array_agg(id) into v_ids;
  return query select v_log_id,v_in_range,coalesce(v_ids,'{}'::uuid[]);
end; $$;

alter table staff enable row level security; alter table equipment enable row level security; alter table menu_items enable row level security; alter table temp_logs enable row level security; alter table shifts enable row level security; alter table inventory_items enable row level security; alter table inventory_movements enable row level security; alter table audit_events enable row level security;
create policy same_location_equipment on equipment for select using (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=equipment.location_id));
create policy same_location_menu on menu_items for select using (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=menu_items.location_id));
create policy same_location_logs on temp_logs for select using (exists(select 1 from equipment e join staff s on s.location_id=e.location_id where e.id=temp_logs.equipment_id and s.id=auth.uid()));
create policy same_location_staff on staff for select using (exists(select 1 from staff viewer where viewer.id=auth.uid() and viewer.location_id=staff.location_id));
create policy management_shifts on shifts for all using (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=shifts.location_id and s.role in ('owner_gm','shift_manager'))) with check (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=shifts.location_id and s.role in ('owner_gm','shift_manager')));
create policy same_location_inventory on inventory_items for select using (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=inventory_items.location_id));
create policy same_location_audit on audit_events for select using (exists(select 1 from staff s where s.id=auth.uid() and s.location_id=audit_events.location_id));
revoke update,delete on temp_logs from authenticated;
revoke update(service_blocked,block_reason) on menu_items from authenticated;
grant execute on function log_temperature_and_enforce_service(uuid,numeric,text,text) to authenticated;
