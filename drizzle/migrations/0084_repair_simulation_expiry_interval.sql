DO $$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.simulation_command(uuid,text,jsonb)'::regprocedure) INTO definition;
 IF position('make_interval(secs=60)' in definition)=0 THEN RAISE EXCEPTION 'Expected simulation expiry expression not found'; END IF;
 definition:=replace(definition,'make_interval(secs=60)', 'interval ''60 seconds''');
 EXECUTE definition;
END $$;
REVOKE EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.simulation_command(uuid,text,jsonb) TO service_role;