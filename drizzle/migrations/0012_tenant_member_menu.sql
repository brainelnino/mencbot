ALTER TABLE public.tenant_bots ADD COLUMN IF NOT EXISTS private_replies boolean NOT NULL DEFAULT false;
ALTER TABLE public.tenant_bots ALTER COLUMN private_replies SET DEFAULT true;
ALTER TABLE public.tenant_members ADD COLUMN IF NOT EXISTS gender text CHECK (gender IN ('f','m'));
ALTER TABLE public.tenant_members ADD COLUMN IF NOT EXISTS gender_changes integer NOT NULL DEFAULT 0;
ALTER TABLE public.tenant_members ADD COLUMN IF NOT EXISTS nick text;
ALTER TABLE public.tenant_members ADD COLUMN IF NOT EXISTS silent boolean NOT NULL DEFAULT false;
ALTER TABLE public.tenant_members ADD COLUMN IF NOT EXISTS calc_at timestamptz;
ALTER TABLE public.tenant_messages ADD COLUMN IF NOT EXISTS is_private boolean NOT NULL DEFAULT false;
ALTER TABLE public.tenant_messages ADD COLUMN IF NOT EXISTS removed boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.tenant_message_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.tenant_members; b public.tenant_bots; target uuid;
BEGIN
 SELECT * INTO m FROM public.tenant_members WHERE id=NEW.sender_id AND bot_id=NEW.bot_id;
 SELECT * INTO b FROM public.tenant_bots WHERE id=NEW.bot_id;
 IF NEW.sender_label<>'Admin' THEN NEW.sender_label := coalesce(CASE m.gender WHEN 'f' THEN '🟢' WHEN 'm' THEN '🔴' END,'') || m.label || CASE WHEN m.nick IS NOT NULL THEN ' · ' || m.nick ELSE '' END; END IF;
 IF NEW.reply_id IS NOT NULL THEN
 SELECT sender_id INTO target FROM public.tenant_messages WHERE id=NEW.reply_id AND bot_id=NEW.bot_id AND NOT removed;
 IF target IS NULL THEN RAISE EXCEPTION 'Reply unavailable'; END IF;
 NEW.is_private := b.private_replies;
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER tenant_message_profile BEFORE INSERT ON public.tenant_messages FOR EACH ROW EXECUTE FUNCTION public.tenant_message_profile();
CREATE OR REPLACE FUNCTION public.tenant_delivery_scope() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE x public.tenant_messages; target uuid;
BEGIN
 SELECT * INTO x FROM public.tenant_messages WHERE id=NEW.message_id;
 IF x.is_private THEN
 SELECT sender_id INTO target FROM public.tenant_messages WHERE id=x.reply_id AND bot_id=x.bot_id;
 IF NEW.member_id<>target THEN RETURN NULL; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER tenant_delivery_scope BEFORE INSERT ON public.tenant_deliveries FOR EACH ROW EXECUTE FUNCTION public.tenant_delivery_scope();
CREATE OR REPLACE FUNCTION public.tenant_profile_action(_bot uuid,_user bigint,_action text,_value text DEFAULT '') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.tenant_members; b public.tenant_bots;
BEGIN
 SELECT * INTO b FROM public.tenant_bots WHERE id=_bot AND is_active AND NOT platform_suspended;
 IF NOT FOUND THEN RAISE EXCEPTION 'Bot inactive'; END IF;
 IF _action='private_replies' THEN
 IF b.owner_tg_user_id<>_user THEN RAISE EXCEPTION 'Not authorized'; END IF;
 UPDATE public.tenant_bots SET private_replies=NOT private_replies WHERE id=_bot RETURNING * INTO b;
 RETURN jsonb_build_object('private_replies',b.private_replies);
 END IF;
 SELECT * INTO m FROM public.tenant_members WHERE bot_id=_bot AND tg_user_id=_user AND status='active' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Member not active'; END IF;
 IF _action='gender' THEN
 IF _value NOT IN ('f','m') THEN RAISE EXCEPTION 'Invalid gender'; END IF;
 IF m.gender IS DISTINCT FROM _value THEN
 IF m.gender IS NOT NULL AND m.gender_changes>=2 THEN RAISE EXCEPTION 'Gender correction limit'; END IF;
 UPDATE public.tenant_members SET gender=_value,gender_changes=gender_changes+CASE WHEN gender IS NULL THEN 0 ELSE 1 END WHERE id=m.id;
 END IF;
 ELSIF _action='silent' THEN UPDATE public.tenant_members SET silent=NOT silent WHERE id=m.id;
 ELSIF _action='calc' THEN
 IF m.calc_at>now()-interval '1 second' THEN RETURN 'false'::jsonb; END IF;
 UPDATE public.tenant_members SET calc_at=now() WHERE id=m.id; RETURN 'true'::jsonb;
 ELSIF _action='nick' THEN
 IF _value<>'' AND (char_length(_value) NOT BETWEEN 2 AND 20 OR _value ~ '[[:digit:]@/:]' OR lower(_value) ~ 'admin|msimamizi' OR EXISTS(SELECT 1 FROM unnest(b.blocked_words) w WHERE position(lower(w) in lower(_value))>0)) THEN RAISE EXCEPTION 'Invalid nickname'; END IF;
 UPDATE public.tenant_members SET nick=nullif(_value,'') WHERE id=m.id;
 ELSE RAISE EXCEPTION 'Unknown action'; END IF;
 RETURN (SELECT to_jsonb(t) - 'tg_user_id' FROM public.tenant_members t WHERE t.id=m.id);
END $$;
REVOKE ALL ON FUNCTION public.tenant_profile_action(uuid,bigint,text,text),public.tenant_message_profile(),public.tenant_delivery_scope() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.tenant_profile_action(uuid,bigint,text,text) TO service_role;