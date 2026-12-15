CREATE OR REPLACE FUNCTION public.claim_food_drop(p_drop_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Check that the user is logged in
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please log in first';
  END IF;

  -- Prevent simultaneous claims by the same user
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(auth.uid()::text, 0)
  );

  -- Allow only one claim per user per day (Irish time)
  IF EXISTS (
    SELECT 1
    FROM public.claims
    WHERE student_id = auth.uid()
      AND (created_at AT TIME ZONE 'Europe/Dublin')::date
          = (now() AT TIME ZONE 'Europe/Dublin')::date
  ) THEN
    RAISE EXCEPTION 'You can only claim one food drop per day';
  END IF;

  -- Decrease available quantity
  UPDATE public.food_drops
  SET quantity = quantity - 1
  WHERE id = p_drop_id
    AND quantity > 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Food is out of stock';
  END IF;

  -- Save the claim
  INSERT INTO public.claims (student_id, drop_id)
  VALUES (auth.uid(), p_drop_id);
END;
$$;

REVOKE ALL ON FUNCTION public.claim_food_drop(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_food_drop(bigint) TO authenticated;
