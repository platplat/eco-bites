-- =============================================================================
-- TABLES
-- =============================================================================

-- Campus food provider profiles linked 1:1 with Supabase auth.users
CREATE TABLE public.providers (
  id            uuid                        NOT NULL,
  created_at    timestamp with time zone    NOT NULL DEFAULT now(),
  provider_name character varying           NOT NULL,
  location      character varying           NOT NULL,
  closing_time  time with time zone,
  CONSTRAINT providers_pkey    PRIMARY KEY (id),
  CONSTRAINT providers_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);

-- Student profile details shown to providers on each claim
CREATE TABLE public.students (
  id             uuid NOT NULL,
  first_name     text,
  last_name      text,
  student_number text,
  CONSTRAINT students_pkey    PRIMARY KEY (id),
  CONSTRAINT students_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);

-- Surplus food listings posted by providers
CREATE TABLE public.food_drops (
  id           bigint                   GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at   timestamp with time zone NOT NULL DEFAULT now(),
  title        character varying        NOT NULL DEFAULT ''::character varying,
  quantity     bigint                   NOT NULL,
  dietary_tags text[],
  expiry       timestamp with time zone,
  provider_id  uuid                     NOT NULL DEFAULT auth.uid(),
  -- NEW: photo file name stored in the public Storage bucket "food-photos"
  image_path   text,
  CONSTRAINT food_drops_pkey             PRIMARY KEY (id),
  CONSTRAINT food_drops_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id)
);

-- Student pickup claims referencing a food drop and the claiming user
CREATE TABLE public.claims (
  id          bigint                   GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at  timestamp with time zone NOT NULL DEFAULT now(),
  drop_id     bigint                   NOT NULL,
  student_id  uuid                     NOT NULL DEFAULT auth.uid(),
  provider_id uuid,
  -- NEW: set to true when a provider marks the claim as collected
  collected   boolean                  NOT NULL DEFAULT false,
  CONSTRAINT claims_pkey             PRIMARY KEY (id),
  CONSTRAINT claims_drop_id_fkey     FOREIGN KEY (drop_id)     REFERENCES public.food_drops(id),
  CONSTRAINT claims_student_id_fkey  FOREIGN KEY (student_id)  REFERENCES auth.users(id),
  CONSTRAINT claims_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES auth.users(id)
);

-- =============================================================================
-- STORAGE 
-- =============================================================================
-- A public Storage bucket named "food-photos" is created in the Supabase
-- dashboard (Storage > New bucket). Food photos are uploaded there and
-- food_drops.image_path stores the file name.

-- =============================================================================
-- FUNCTIONS
-- =============================================================================
-- Atomically claims one unit of a food drop for the authenticated student,
-- enforcing a daily limit of one claim per student (Europe/Dublin timezone).
CREATE OR REPLACE FUNCTION public.claim_food_drop(p_drop_id bigint)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
AS $function$
BEGIN
  -- Check that the student is logged in
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please log in first';
  END IF;

  -- Prevent simultaneous claims by the same student
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(auth.uid()::text, 0)
  );

  -- Allow only one claim per student per day (Irish time)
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
$function$;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

ALTER TABLE public.claims     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.providers  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_drops ENABLE ROW LEVEL SECURITY;

-- Claims: students can insert their own claims
CREATE POLICY "Enable insert for authenticated students based on user_id"
  ON public.claims AS PERMISSIVE FOR INSERT TO authenticated
  WITH CHECK (((auth.uid() = student_id) AND (((auth.jwt() -> 'user_metadata'::text) ->> 'role'::text) = 'student'::text)));

-- Claims: students and providers can read claims associated with their user ID
CREATE POLICY "Enable read access for authenticated users based on user_id"
  ON public.claims AS PERMISSIVE FOR SELECT TO authenticated
  USING (((( SELECT auth.uid() AS uid) = student_id) OR (( SELECT auth.uid() AS uid) = provider_id)));

-- Providers: any authenticated user can read provider details (name, location, closing time)
CREATE POLICY "Enable read access for authenticated users"
  ON public.providers AS PERMISSIVE FOR SELECT TO authenticated
  USING (true);

-- Food drops: only authenticated providers can insert new food drops
CREATE POLICY "Enable insert for authenticated providers"
  ON public.food_drops AS PERMISSIVE FOR INSERT TO authenticated
  WITH CHECK ((((auth.jwt() -> 'user_metadata'::text) ->> 'role'::text) = 'provider'::text));

-- Food drops: providers can only view their own food drops
CREATE POLICY "Enable providers to view their own data only"
  ON public.food_drops AS PERMISSIVE FOR SELECT TO authenticated
  USING ((( SELECT auth.uid() AS uid) = provider_id));

-- Food drops: students can read all available food drops
CREATE POLICY "Enable read access for authenticated students"
  ON public.food_drops AS PERMISSIVE FOR SELECT TO authenticated
  USING ((((auth.jwt() -> 'user_metadata'::text) ->> 'role'::text) = 'student'::text));