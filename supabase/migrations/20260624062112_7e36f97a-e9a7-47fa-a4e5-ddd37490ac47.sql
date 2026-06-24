
-- Grant admin to existing user
INSERT INTO public.user_roles (user_id, role)
VALUES ('1d132eac-d7a0-439c-8028-fb66d5274590', 'admin'::public.app_role)
ON CONFLICT (user_id, role) DO NOTHING;

-- Ensure the auto-admin trigger is actually attached to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_admin_role();

-- Ensure profile auto-creation trigger is attached too
DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
