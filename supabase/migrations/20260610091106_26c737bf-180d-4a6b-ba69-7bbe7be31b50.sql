
-- Add tracking fields to leads
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS admin_verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS requester_confirmed_booking boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS owner_confirmed_booking boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS booking_confirmed_at timestamptz,
  ADD COLUMN IF NOT EXISTS admin_notes text;

ALTER TABLE public.leads
  ADD CONSTRAINT leads_status_check
  CHECK (status IN ('pending','admin_verified','visited','booked','cancelled','closed'));

-- Helper: does the current viewer have an admin-verified lead for this listing
CREATE OR REPLACE FUNCTION public.viewer_has_verified_lead(_listing_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.leads
    WHERE listing_id = _listing_id
      AND requester_id = auth.uid()
      AND admin_verified_at IS NOT NULL
  );
$$;

-- Allow requester / owner / admin to update leads (write-scope enforced by trigger)
DROP POLICY IF EXISTS "Requester updates own lead" ON public.leads;
CREATE POLICY "Requester updates own lead" ON public.leads
  FOR UPDATE TO authenticated
  USING (auth.uid() = requester_id)
  WITH CHECK (auth.uid() = requester_id);

DROP POLICY IF EXISTS "Owner updates listing lead" ON public.leads;
CREATE POLICY "Owner updates listing lead" ON public.leads
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = leads.listing_id AND l.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = leads.listing_id AND l.owner_id = auth.uid()));

DROP POLICY IF EXISTS "Admin updates leads" ON public.leads;
CREATE POLICY "Admin updates leads" ON public.leads
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Guard: only allow each role to mutate their own fields; auto-stamp booking_confirmed_at
CREATE OR REPLACE FUNCTION public.tg_leads_guard_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  is_admin boolean := public.has_role(auth.uid(), 'admin'::app_role);
  is_requester boolean := (auth.uid() = OLD.requester_id);
  is_owner boolean := EXISTS (SELECT 1 FROM public.listings l WHERE l.id = OLD.listing_id AND l.owner_id = auth.uid());
BEGIN
  IF NOT is_admin THEN
    -- Protected fields nobody but admin can change
    IF NEW.deal_id IS DISTINCT FROM OLD.deal_id
       OR NEW.listing_id IS DISTINCT FROM OLD.listing_id
       OR NEW.requester_id IS DISTINCT FROM OLD.requester_id
       OR NEW.name IS DISTINCT FROM OLD.name
       OR NEW.phone IS DISTINCT FROM OLD.phone
       OR COALESCE(NEW.message,'') IS DISTINCT FROM COALESCE(OLD.message,'')
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.admin_verified_at IS DISTINCT FROM OLD.admin_verified_at
       OR COALESCE(NEW.admin_notes,'') IS DISTINCT FROM COALESCE(OLD.admin_notes,'') THEN
      RAISE EXCEPTION 'Only admin can modify protected lead fields';
    END IF;

    IF is_requester AND NOT is_owner THEN
      IF NEW.owner_confirmed_booking IS DISTINCT FROM OLD.owner_confirmed_booking THEN
        RAISE EXCEPTION 'Requester cannot set owner confirmation';
      END IF;
    ELSIF is_owner AND NOT is_requester THEN
      IF NEW.requester_confirmed_booking IS DISTINCT FROM OLD.requester_confirmed_booking THEN
        RAISE EXCEPTION 'Owner cannot set requester confirmation';
      END IF;
    ELSIF NOT (is_owner OR is_requester) THEN
      RAISE EXCEPTION 'Not authorized to update this lead';
    END IF;
  END IF;

  IF NEW.requester_confirmed_booking AND NEW.owner_confirmed_booking
     AND OLD.booking_confirmed_at IS NULL THEN
    NEW.booking_confirmed_at := now();
    IF NEW.status IN ('pending','admin_verified','visited') THEN
      NEW.status := 'booked';
    END IF;
  END IF;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS tg_leads_guard_update ON public.leads;
CREATE TRIGGER tg_leads_guard_update
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.tg_leads_guard_update();
