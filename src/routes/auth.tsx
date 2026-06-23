import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — StayWise" },
      { name: "description", content: "Sign in or create your StayWise account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, isAdmin, isOwnerOrBroker, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  // form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const sendReset = async () => {
    if (!forgotEmail) return toast.error("Enter your email first.");
    setLoadingForm(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("Password reset email sent. Check your inbox.");
      setForgotOpen(false);
    } catch (e: any) {
      toast.error(e.message ?? "Could not send reset email.");
    } finally { setLoadingForm(false); }
  };

  useEffect(() => {
    if (!user || loading) return;
    const params = new URLSearchParams(window.location.search);
    const explicit = params.get("redirect");
    if (explicit) { navigate({ to: explicit as any }); return; }
    // Role-aware default: owners/brokers/admin → dashboard, regular users → home
    if (isAdmin) navigate({ to: "/admin" as any });
    else if (isOwnerOrBroker) navigate({ to: "/dashboard" as any });
    else navigate({ to: "/" });
  }, [user, loading, isAdmin, isOwnerOrBroker, navigate]);

  const handleEmail = async () => {
    setLoadingForm(true);
    try {
      if (tab === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { display_name: displayName },
          },
        });
        if (error) throw error;
        toast.success("Account created. Check your email if confirmation is required.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in.");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Sign in failed");
    } finally { setLoadingForm(false); }
  };

  const sendOtp = async () => {
    setLoadingForm(true);
    try {
      const fullPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const { error } = await supabase.auth.signInWithOtp({ phone: fullPhone });
      if (error) throw error;
      setOtpSent(true);
      toast.success("OTP sent to your phone.");
    } catch (e: any) {
      toast.error(e.message ?? "Could not send OTP");
    } finally { setLoadingForm(false); }
  };

  const verifyOtp = async () => {
    setLoadingForm(true);
    try {
      const fullPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const { error } = await supabase.auth.verifyOtp({ phone: fullPhone, token: otp, type: "sms" });
      if (error) throw error;
      toast.success("Signed in.");
    } catch (e: any) {
      toast.error(e.message ?? "Invalid OTP");
    } finally { setLoadingForm(false); }
  };

  const google = async () => {
    setLoadingForm(true);
    try {
      const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
    } finally { setLoadingForm(false); }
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
          <Button
            onClick={google}
            disabled={loadingForm}
            className="w-full h-11 bg-white text-navy border border-border hover:bg-background gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18A10.99 10.99 0 0 0 1 12c0 1.78.43 3.46 1.18 4.93l3.66-2.83z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83C6.71 7.31 9.14 5.38 12 5.38z"/>
            </svg>
            Continue with Google
          </Button>
          </Button>

          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-medium mb-1">Seeing "Request access is blocked"?</p>
            <p className="leading-relaxed">
              That message comes from the Lovable preview iframe's security sandbox — it can block
              Google's sign-in popup, especially in Safari. Your auth is set up correctly. Test it on
              the live site instead:{" "}
              <a
                href="https://staywise-jaipur-finder.lovable.app/auth"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline hover:no-underline"
              >
                open published site
              </a>
              .
            </p>
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
          </div>


          <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-6 space-y-4">
              <ModeSwitch mode={mode} setMode={setMode} />
              {mode === "email" ? (
                <>
                  <EmailForm tab="signin" {...{ email, setEmail, password, setPassword, loading: loadingForm, onSubmit: handleEmail }} />
                  {!forgotOpen ? (
                    <button type="button" onClick={() => { setForgotEmail(email); setForgotOpen(true); }}
                      className="text-xs text-indigo hover:underline">
                      Forgot password?
                    </button>
                  ) : (
                    <div className="rounded-lg bg-background p-3 space-y-2">
                      <Label className="text-xs">Send reset link to</Label>
                      <Input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@example.com" />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={sendReset} disabled={loadingForm} className="bg-indigo hover:bg-indigo/90 text-white">
                          Send reset email
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setForgotOpen(false)}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <PhoneForm {...{ phone, setPhone, otp, setOtp, otpSent, loading: loadingForm, sendOtp, verifyOtp }} />
              )}
            </TabsContent>

            <TabsContent value="signup" className="mt-6 space-y-4">
              <ModeSwitch mode={mode} setMode={setMode} />
              {mode === "email" ? (
                <>
                  <div>
                    <Label>Full name</Label>
                    <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1.5" />
                  </div>
                  <EmailForm tab="signup" {...{ email, setEmail, password, setPassword, loading: loadingForm, onSubmit: handleEmail }} />
                </>
              ) : (
                <PhoneForm {...{ phone, setPhone, otp, setOtp, otpSent, loading: loadingForm, sendOtp, verifyOtp }} />
              )}
            </TabsContent>
          </Tabs>
        </div>

        <p className="mt-4 text-xs text-center text-muted-foreground">
          By continuing you agree to StayWise's terms. We protect your data with strict access controls.
        </p>
      </div>
    </div>
  );
}

function ModeSwitch({ mode, setMode }: { mode: "email" | "phone"; setMode: (m: "email" | "phone") => void }) {
  return (
    <div className="inline-flex rounded-lg bg-background p-1 text-xs font-medium">
      {(["email", "phone"] as const).map((m) => (
        <button key={m} onClick={() => setMode(m)}
          className={`px-3 py-1.5 rounded-md ${mode === m ? "bg-white shadow-sm text-navy" : "text-muted-foreground"}`}>
          {m === "email" ? "Email" : "Phone OTP"}
        </button>
      ))}
    </div>
  );
}

function EmailForm({ tab, email, setEmail, password, setPassword, loading: loadingForm, onSubmit }: any) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-3">
      <div>
        <Label>Email</Label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1.5" />
      </div>
      <div>
        <Label>Password</Label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="mt-1.5" />
      </div>
      <Button type="submit" className="w-full bg-indigo hover:bg-indigo/90 text-white" disabled={loadingForm}>
        {tab === "signin" ? "Sign in" : "Create account"}
      </Button>
    </form>
  );
}

function PhoneForm({ phone, setPhone, otp, setOtp, otpSent, loading: loadingForm, sendOtp, verifyOtp }: any) {
  return (
    <div className="space-y-3">
      <div>
        <Label>Phone number</Label>
        <div className="mt-1.5 flex gap-2">
          <span className="inline-flex items-center px-3 rounded-md bg-background text-sm text-muted-foreground">+91</span>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
        </div>
      </div>
      {otpSent && (
        <div>
          <Label>Enter OTP</Label>
          <Input value={otp} onChange={(e) => setOtp(e.target.value)} className="mt-1.5" />
        </div>
      )}
      <Button className="w-full bg-indigo hover:bg-indigo/90 text-white"
        onClick={otpSent ? verifyOtp : sendOtp} disabled={loadingForm}>
        {otpSent ? "Verify & continue" : "Send OTP"}
      </Button>
    </div>
  );
}
