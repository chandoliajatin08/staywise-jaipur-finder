-- Lock down SECURITY DEFINER functions from direct API execution
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.viewer_has_verified_lead(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_admin_role() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_leads_guard_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_set_updated_at() FROM PUBLIC, anon, authenticated;

-- RLS policy evaluation does not require EXECUTE grants for SECURITY DEFINER
-- helpers, so has_role / viewer_has_verified_lead still work inside policies.

-- DELETE policy on leads: requester can withdraw their own lead, admin can clean up
CREATE POLICY "Requester or admin can delete lead"
ON public.leads
FOR DELETE
TO authenticated
USING (auth.uid() = requester_id OR public.has_role(auth.uid(), 'admin'::app_role));

-- DELETE policy on user_roles: only admins can revoke roles
CREATE POLICY "Admins can delete user roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
