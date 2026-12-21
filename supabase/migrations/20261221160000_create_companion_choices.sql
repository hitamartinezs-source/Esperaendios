-- Identidad del compañero: una elección definitiva por miembro aprobado.
create table public.companion_choices (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  companion_id text not null,
  selected_at timestamptz not null default now(),
  constraint companion_choices_id_nonempty
    check (char_length(btrim(companion_id)) between 1 and 80)
);

alter table public.companion_choices enable row level security;

revoke all on table public.companion_choices from public, anon, authenticated;
grant select, insert on table public.companion_choices to authenticated;

create policy "Approved members can view companion choices"
on public.companion_choices
for select
to authenticated
using ((select private.is_approved_member()));

create policy "Members can record their companion once"
on public.companion_choices
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and (select private.is_approved_member())
);
