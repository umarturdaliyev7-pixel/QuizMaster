-- =====================================================================
--  QuizMaster — admin hisobini yaratish (admin panelga login + parol bilan kiriladi)
--
--  1) Pastdagi v_login, v_password va v_name qiymatlarini o'zgartiring.
--  2) Supabase Dashboard → SQL Editor → New query → shu faylni joylang → Run.
--
--  Admin panelda (/admin) shu login va parol bilan kiriladi.
--  Hisob bor bo'lsa, skript faqat parolni yangilaydi va admin huquqini beradi.
--  Parolni keyin admin panel → Sozlamalar bo'limida almashtirish mumkin.
--
--  Eslatma: haqiqiy parolni bu faylda saqlab qo'ymang — faqat SQL Editor'da yozing.
-- =====================================================================

do $$
declare
  v_login    text := 'LOGIN';    -- admin login (3–20 ta lotin harfi, raqam yoki _)
  v_password text := 'PAROL';    -- admin parol (kamida 6 ta belgi)
  v_name     text := 'Admin';    -- panelda ko'rinadigan ism

  v_username text := lower(btrim(v_login));
  v_email    text := lower(btrim(v_login)) || '@quizmaster.invalid';  -- texnik email: unga xat yuborilmaydi
  v_uid      uuid;
begin
  if v_username !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'Login 3–20 ta lotin harfi, raqam yoki _ belgisidan iborat bo''lsin';
  end if;
  if char_length(v_password) < 6 then
    raise exception 'Parol kamida 6 ta belgidan iborat bo''lsin';
  end if;

  select id into v_uid from auth.users where email = v_email;

  if v_uid is null then
    -- Saytdagi foydalanuvchi shu loginni olgan bo'lsa, admin profili boshqa taxallus oladi
    if exists (select 1 from public.profiles where username = v_username) then
      v_username := left(v_username, 14) || '_admin';
    end if;

    v_uid := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated', v_email,
      extensions.crypt(v_password, extensions.gen_salt('bf')), now(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      jsonb_build_object('username', v_username, 'name', v_name),
      now(), now(), '', '', '', ''
    );

    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      v_uid::text, v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
      'email', now(), now(), now()
    );
  else
    -- Hisob bor: parolni yangilash
    update auth.users
       set encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           updated_at = now()
     where id = v_uid;
  end if;

  -- Profil (ro'yxatdan o'tish triggeri yaratadi) → admin huquqi
  insert into public.profiles (id, username, name, role)
  values (v_uid, v_username, v_name, 'admin')
  on conflict (id) do update set role = 'admin';
end
$$;
