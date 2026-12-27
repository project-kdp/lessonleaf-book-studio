-- Create a customer profile row automatically when a new account signs up.
-- The display name comes from the sign-up form metadata (display_name);
-- falls back to the part of the email before '@'.
-- SECURITY DEFINER so the insert bypasses RLS (profiles intentionally has
-- no client INSERT policy — rows are created only by this trigger).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
