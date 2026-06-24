import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — StayWise" },
      { name: "description", content: "Set a new password for your StayWise account." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);

  // Supabase redirects to this page with a recovery session already established.
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setHasRecoverySession(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setHasRecoverySession(true);
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
      toast.success("Password updated. You're signed in.");
      setTimeout(() => navigate({ to: "/" }), 1500);
    } catch (err: any) {
      toast.error(err.message ?? "Could not update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-2xl font-bold text-navy">StayWise</span>
        </Link>

        <div className="bg-white rounded-2xl ring-1 ring-border p-6 shadow-sm">
          {done ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-12 h-12 mx-auto text-mint" />
              <h1 className="mt-3 text-xl font-semibold text-navy">Password updated</h1>
              <p className="text-sm text-muted-foreground mt-1">Redirecting to home…</p>
            </div>
          ) : hasRecoverySession === false ? (
            <div className="text-center py-4">
              <h1 className="text-xl font-semibold text-navy">Reset link expired or invalid</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Please request a new reset link.
              </p>
              <Link to="/forgot-password">
                <Button className="mt-4 bg-indigo hover:bg-indigo/90 text-white">Request new link</Button>
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold text-navy">Set a new password</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Choose a strong password you haven't used before.
              </p>
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                  <Label>New password</Label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Confirm password</Label>
                  <Input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    minLength={8}
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-indigo hover:bg-indigo/90 text-white">
                  {loading ? "Updating…" : "Update password"}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
