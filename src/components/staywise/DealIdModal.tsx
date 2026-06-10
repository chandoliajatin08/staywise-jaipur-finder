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
  open, onOpenChange, listingId, intent = "contact",
}: { open: boolean; onOpenChange: (v: boolean) => void; listingId: string; intent?: "contact" | "visit" }) {
  const isVisit = intent === "visit";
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
      const finalMessage = isVisit
        ? `[VISIT REQUEST] ${message.trim() || "I'd like to schedule a property visit before booking."}`
        : message.trim() || undefined;
      const res = await submit({ data: {
        listing_id: listingId,
        name: name.trim(),
        phone: phone.trim(),
        message: finalMessage,
      } });
      setDealId(res.deal_id);
      toast.success(isVisit
        ? "Visit request sent to StayWise admin. They'll arrange a verified visit slot."
        : "Sent to StayWise admin. They'll connect you with the owner.");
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
            <DialogHeader><DialogTitle>{isVisit ? "Request a Visit via StayWise" : "Contact via StayWise Admin"}</DialogTitle></DialogHeader>
            <div className="rounded-lg bg-indigo/10 text-indigo p-3 text-xs flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                {isVisit
                  ? "For your safety, visit timing and the exact address are coordinated by the StayWise admin — never shared directly. This prevents off-platform deals, fake listings, and unsafe walk-ins, and keeps a record if anything goes wrong."
                  : "For your safety, your details and message are sent to the StayWise admin, who connects you with the owner or broker. No direct email is sent."}
              </span>
            </div>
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
              <div>
                <Label htmlFor="dm">{isVisit ? "Preferred visit date/time (optional)" : "Message to owner/broker (optional)"}</Label>
                <Textarea id="dm" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 1000))}
                  rows={3} className="mt-1.5" placeholder={isVisit
                    ? "e.g. Saturday afternoon, or any weekday after 6pm. Any questions to ask during the visit?"
                    : "When do you want to move in? Any questions about rent, deposit, food, visit timing…"} />
                <div className="mt-1 text-[11px] text-muted-foreground text-right">{message.length}/1000</div>
              </div>
              <label className="flex items-start gap-2 text-sm text-muted-foreground">
                <Checkbox checked={agreed} onCheckedChange={(c) => setAgreed(!!c)} className="mt-0.5" />
                <span>I agree this {isVisit ? "visit request" : "contact and message"} is recorded and routed through StayWise admin.</span>
              </label>
            </div>
            <DialogFooter>
              <Button onClick={onSubmit} disabled={!name.trim() || !phone.trim() || !agreed || loading}
                className="bg-orange hover:bg-orange/90 text-white w-full sm:w-auto">
                {loading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                {isVisit ? "Send Visit Request & Get Deal ID" : "Send to Admin & Get Deal ID"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Lock className="w-4 h-4 text-mint" /> Request sent to Admin</DialogTitle>
            </DialogHeader>
            <div className="mt-2 space-y-4">
              <div className="rounded-xl bg-navy text-white p-5 text-center">
                <div className="text-xs uppercase tracking-wider text-white/60">Your Deal ID</div>
                <div className="mt-1 text-2xl font-bold tracking-wider">{dealId}</div>
              </div>
              <div className="rounded-lg bg-mint/10 text-mint p-3 text-sm flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Your request{message.trim() ? " and message" : ""} has been routed to the StayWise admin. The owner or broker will contact you within 2–3 hours. Quote this Deal ID in any conversation.</span>
              </div>
              <div className="rounded-lg bg-orange/10 text-orange p-3 text-xs font-medium">₹2,000 commission applies only if you finalise this stay through StayWise.</div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={copy}>
                {copied ? <><Check className="w-4 h-4 mr-1.5" /> Copied</> : <><Copy className="w-4 h-4 mr-1.5" /> Copy Deal ID</>}
              </Button>
              <Button onClick={() => handleClose(false)} className="bg-navy hover:bg-navy/90 text-white">Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
