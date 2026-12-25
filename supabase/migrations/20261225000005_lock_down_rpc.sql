-- Signed-out visitors may not call any Msimbo Lab function; the sign-up trigger is never callable directly.
revoke execute on function public.my_role(), public.my_school(), public.is_staff(), public.teaches(uuid),
  public.teaches_class(uuid), public.in_class(uuid), public.register_school(text, text),
  public.join_school_as_teacher(text), public.join_class(text), public.set_role(uuid, public.user_role),
  public.record_run(text, text), public.record_hint(text, integer),
  public.override_level(uuid, text, public.cbc_level, text), public.class_overview(uuid),
  public.record_quiz(text, numeric, jsonb)
  from public, anon;
grant execute on function public.my_role(), public.my_school(), public.is_staff(), public.teaches(uuid),
  public.teaches_class(uuid), public.in_class(uuid), public.register_school(text, text),
  public.join_school_as_teacher(text), public.join_class(text), public.set_role(uuid, public.user_role),
  public.record_run(text, text), public.record_hint(text, integer),
  public.override_level(uuid, text, public.cbc_level, text), public.class_overview(uuid),
  public.record_quiz(text, numeric, jsonb)
  to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
