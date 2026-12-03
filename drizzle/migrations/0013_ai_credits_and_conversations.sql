CREATE TABLE public.ai_credits (
  user_id uuid PRIMARY KEY,
  balance integer NOT NULL DEFAULT 20 CHECK (balance >= 0),
  credit_day date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Sao_Paulo')::date,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_credits TO authenticated;
GRANT ALL ON public.ai_credits TO service_role;
ALTER TABLE public.ai_credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own credits read" ON public.ai_credits FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.is_owner()));

CREATE TABLE public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT 'Nova conversa',
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_conversations_user_updated_idx ON public.ai_conversations (user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own conversations select" ON public.ai_conversations FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own conversations insert" ON public.ai_conversations FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own conversations update" ON public.ai_conversations FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own conversations delete" ON public.ai_conversations FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

-- Current balance with daily reset applied (reset to 20, not cumulative).
CREATE OR REPLACE FUNCTION public.ai_credit_status(_user_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE today date := (now() AT TIME ZONE 'America/Sao_Paulo')::date; b integer;
BEGIN
  INSERT INTO public.ai_credits (user_id, balance, credit_day) VALUES (_user_id, 20, today)
  ON CONFLICT (user_id) DO UPDATE SET balance = 20, credit_day = today, updated_at = now()
    WHERE public.ai_credits.credit_day < today;
  SELECT balance INTO b FROM public.ai_credits WHERE user_id = _user_id;
  RETURN b;
END; $$;

CREATE OR REPLACE FUNCTION public.consume_ai_credit(_user_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b integer;
BEGIN
  PERFORM public.ai_credit_status(_user_id);
  UPDATE public.ai_credits SET balance = balance - 1, updated_at = now()
    WHERE user_id = _user_id AND balance >= 1 RETURNING balance INTO b;
  RETURN coalesce(b, -1);
END; $$;

CREATE OR REPLACE FUNCTION public.refund_ai_credit(_user_id uuid, _day date)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b integer;
BEGIN
  UPDATE public.ai_credits SET balance = least(balance + 1, 20), updated_at = now()
    WHERE user_id = _user_id AND credit_day = _day RETURNING balance INTO b;
  RETURN b;
END; $$;

CREATE OR REPLACE FUNCTION public.my_ai_credits()
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT public.ai_credit_status((select auth.uid()));
$$;

CREATE OR REPLACE FUNCTION public.owner_set_ai_credits(_email text, _balance integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE uid uuid;
BEGIN
  IF NOT public.is_owner() THEN RAISE EXCEPTION 'owner access required' USING ERRCODE = '42501'; END IF;
  IF _balance IS NULL OR _balance < 0 OR _balance > 10000 THEN RAISE EXCEPTION 'invalid balance' USING ERRCODE = '22023'; END IF;
  SELECT id INTO uid FROM auth.users WHERE lower(email) = lower(trim(_email));
  IF uid IS NULL THEN RAISE EXCEPTION 'user not found' USING ERRCODE = 'P0002'; END IF;
  PERFORM public.ai_credit_status(uid);
  UPDATE public.ai_credits SET balance = _balance, updated_at = now() WHERE user_id = uid;
  INSERT INTO public.admin_activity(actor_id, action, target_user_id, details)
    VALUES ((select auth.uid()), 'ai_credits.set', uid, jsonb_build_object('balance', _balance));
  RETURN _balance;
END; $$;

REVOKE EXECUTE ON FUNCTION public.ai_credit_status(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.consume_ai_credit(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.refund_ai_credit(uuid, date) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_status(uuid), public.consume_ai_credit(uuid), public.refund_ai_credit(uuid, date) TO service_role;
REVOKE EXECUTE ON FUNCTION public.my_ai_credits() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_ai_credits() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.owner_set_ai_credits(text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.owner_set_ai_credits(text, integer) TO authenticated;