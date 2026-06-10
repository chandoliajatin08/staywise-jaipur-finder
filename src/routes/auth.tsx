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

export const Route = createFileRoute("/auth" as any)({
  head: () => ({
    meta: [
      { title: "Sign in — StayWise" },
      { name: "description", content: "Sign in or create your StayWise account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user } = useAuth();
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
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect") || "/dashboard";
      navigate({ to: redirect as any });
    }
  }, [user, navigate]);

  const handleEmail = async () => {
    setLoading(true);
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
    } finally { setLoading(false); }
  };

  const sendOtp = async () => {
    setLoading(true);
    try {
      const fullPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const { error } = await supabase.auth.signInWithOtp({ phone: fullPhone });
      if (error) throw error;
      setOtpSent(true);
      toast.success("OTP sent to your phone.");
    } catch (e: any) {
      toast.error(e.message ?? "Could not send OTP");
    } finally { setLoading(false); }
  };

  const verifyOtp = async () => {
    setLoading(true);
    try {
      const fullPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const { error } = await supabase.auth.verifyOtp({ phone: fullPhone, token: otp, type: "sms" });
      if (error) throw error;
      toast.success("Signed in.");
    } catch (e: any) {
      toast.error(e.message ?? "Invalid OTP");
    } finally { setLoading(false); }
  };

  const google = async () => {
    setLoading(true);
    try {
      const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
    } finally { setLoading(false); }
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
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-6 space-y-4">
              <ModeSwitch mode={mode} setMode={setMode} />
              {mode === "email" ? (
                <EmailForm tab="signin" {...{ email, setEmail, password, setPassword, loading, onSubmit: handleEmail }} />
              ) : (
                <PhoneForm {...{ phone, setPhone, otp, setOtp, otpSent, loading, sendOtp, verifyOtp }} />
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
                  <EmailForm tab="signup" {...{ email, setEmail, password, setPassword, loading, onSubmit: handleEmail }} />
                </>
              ) : (
                <PhoneForm {...{ phone, setPhone, otp, setOtp, otpSent, loading, sendOtp, verifyOtp }} />
              )}
            </TabsContent>
          </Tabs>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
          </div>
          <Button variant="outline" className="w-full" onClick={google} disabled={loading}>
            Continue with Google
          </Button>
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

function EmailForm({ tab, email, setEmail, password, setPassword, loading, onSubmit }: any) {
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
      <Button type="submit" className="w-full bg-indigo hover:bg-indigo/90 text-white" disabled={loading}>
        {tab === "signin" ? "Sign in" : "Create account"}
      </Button>
    </form>
  );
}

function PhoneForm({ phone, setPhone, otp, setOtp, otpSent, loading, sendOtp, verifyOtp }: any) {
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
        onClick={otpSent ? verifyOtp : sendOtp} disabled={loading}>
        {otpSent ? "Verify & continue" : "Send OTP"}
      </Button>
    </div>
  );
}
