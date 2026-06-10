import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Lock, Copy, Check, Loader2, ShieldCheck } from "lucide-react";
import { submitLead } from "@/lib/leads.functions";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function DealIdModal({
  open, onOpenChange, listingId,
}: { open: boolean; onOpenChange: (v: boolean) => void; listingId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const submit = useServerFn(submitLead);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [dealId, setDealId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const reset = () => { setName(""); setPhone(""); setMessage(""); setAgreed(false); setDealId(null); setCopied(false); };

  const onSubmit = async () => {
    if (!user) { navigate({ to: "/auth" }); return; }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) { toast.error("Enter a valid 10-digit Indian mobile"); return; }
    setLoading(true);
    try {
      const res = await submit({ data: {
        listing_id: listingId,
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim() || undefined,
      } });
      setDealId(res.deal_id);
      toast.success("Sent to StayWise admin. They'll connect you with the owner.");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to submit");
    } finally { setLoading(false); }
  };

  const copy = async () => { if (!dealId) return; try { await navigator.clipboard.writeText(dealId); setCopied(true); } catch {} };
  const handleClose = (v: boolean) => { if (!v) reset(); onOpenChange(v); };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {!dealId ? (
          <>
            <DialogHeader><DialogTitle>Connecting You Safely</DialogTitle></DialogHeader>
            {!user && (
              <div className="rounded-lg bg-orange/10 text-orange p-3 text-sm">
                You'll be asked to sign in first. <button onClick={() => navigate({ to: "/auth" })} className="underline font-medium">Sign in now</button>
              </div>
            )}
            <div className="space-y-4 mt-2">
              <div>
                <Label htmlFor="dn">Your Name</Label>
                <Input id="dn" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="dp">Your Phone (10 digits)</Label>
                <Input id="dp" type="tel" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="mt-1.5" />
              </div>
              <label className="flex items-start gap-2 text-sm text-muted-foreground">
                <Checkbox checked={agreed} onCheckedChange={(c) => setAgreed(!!c)} className="mt-0.5" />
                <span>I agree this contact is recorded by StayWise.</span>
              </label>
            </div>
            <DialogFooter>
              <Button onClick={onSubmit} disabled={!name.trim() || !phone.trim() || !agreed || loading}
                className="bg-orange hover:bg-orange/90 text-white w-full sm:w-auto">
                {loading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                Generate My Deal ID
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Lock className="w-4 h-4 text-mint" /> Deal ID Generated</DialogTitle>
            </DialogHeader>
            <div className="mt-2 space-y-4">
              <div className="rounded-xl bg-navy text-white p-5 text-center">
                <div className="text-xs uppercase tracking-wider text-white/60">Your Deal ID</div>
                <div className="mt-1 text-2xl font-bold tracking-wider">{dealId}</div>
              </div>
              <p className="text-sm text-muted-foreground">Save this ID. Owner or broker will contact you within 2-3 hours.</p>
              <div className="rounded-lg bg-orange/10 text-orange p-3 text-xs font-medium">₹2,000 commission applies to this lead.</div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={copy}>
                {copied ? <><Check className="w-4 h-4 mr-1.5" /> Copied</> : <><Copy className="w-4 h-4 mr-1.5" /> Copy Deal ID</>}
              </Button>
              <Button onClick={() => handleClose(false)} className="bg-navy hover:bg-navy/90 text-white">Close</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
