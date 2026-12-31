-- Lets a signed-in person delete their own account from My page. Run once in Supabase > SQL Editor; running it again is safe.
create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Projects connected through the OAuth server hold tokens for the same person. Only this site may delete.
  if auth.uid() is null or (auth.jwt() ->> 'client_id') is not null then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  -- Identities, sessions and consents go with it.
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
