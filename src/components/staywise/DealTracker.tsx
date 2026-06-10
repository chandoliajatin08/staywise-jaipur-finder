import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ShieldCheck, Lock, MapPin, Phone, ExternalLink, Loader2, CheckCircle2, Clock, AlertTriangle,
} from "lucide-react";
import {
  getMyLeadForListing, confirmBookingByRequester, type MyLeadStatus,
} from "@/lib/leads.functions";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  pending: { label: "Awaiting admin verification", tone: "bg-orange/10 text-orange ring-orange/30" },
  admin_verified: { label: "Verified by admin — owner contact unlocked", tone: "bg-mint/10 text-mint ring-mint/30" },
  visited: { label: "Visit logged", tone: "bg-indigo/10 text-indigo ring-indigo/30" },
  booked: { label: "Booked through StayWise", tone: "bg-mint/10 text-mint ring-mint/30" },
  cancelled: { label: "Cancelled", tone: "bg-muted text-muted-foreground ring-border" },
  closed: { label: "Closed", tone: "bg-muted text-muted-foreground ring-border" },
};

export function DealTracker({ listingId }: { listingId: string }) {
  const { user } = useAuth();
  const fetchMyLead = useServerFn(getMyLeadForListing);
  const confirmReq = useServerFn(confirmBookingByRequester);
  const qc = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const { data, isLoading } = useQuery<MyLeadStatus | null>({
    queryKey: ["my-lead", listingId, user?.id ?? "anon"],
    queryFn: () => (user ? fetchMyLead({ data: { listing_id: listingId } }) : Promise.resolve(null)),
    enabled: !!user,
  });

  if (!user || isLoading || !data?.lead) return null;
  const { lead, reveal } = data;
  const meta = STATUS_LABEL[lead.status] ?? STATUS_LABEL.pending;

  const handleConfirm = async (confirmed: boolean) => {
    setSubmitting(true);
    try {
      await confirmReq({ data: { lead_id: lead.id, confirmed } });
      toast.success(confirmed ? "Booking confirmation recorded." : "Confirmation withdrawn.");
      qc.invalidateQueries({ queryKey: ["my-lead", listingId] });
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to update");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white ring-1 ring-border p-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-navy flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-mint" /> Your Deal Tracker
          </h2>
          <div className="mt-1 text-xs text-muted-foreground">
            Deal ID: <span className="font-mono font-semibold text-navy">{lead.deal_id}</span>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${meta.tone}`}>
          {lead.status === "pending" ? <Clock className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
          {meta.label}
        </span>
      </div>

      {!reveal && (
        <div className="mt-4 rounded-lg bg-orange/10 text-orange ring-1 ring-orange/30 p-3 text-sm flex items-start gap-2">
          <Lock className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            StayWise admin is reviewing your request. Owner contact and exact address
            will appear here once your Deal ID is verified — usually within 2–3 hours.
          </div>
        </div>
      )}

      {reveal && (
        <div className="mt-4 space-y-3">
          {reveal.owner_phone && (
            <div className="rounded-lg bg-mint/10 ring-1 ring-mint/30 p-3 text-sm">
              <div className="text-[11px] uppercase tracking-wider text-mint font-semibold">Owner / Broker</div>
              <div className="mt-1 font-semibold text-navy">{reveal.owner_name ?? "Listed contact"}</div>
              <a href={`tel:${reveal.owner_phone}`} className="mt-1 inline-flex items-center gap-1.5 text-navy font-semibold hover:underline">
                <Phone className="w-4 h-4" /> {reveal.owner_phone}
              </a>
            </div>
          )}
          {(reveal.address || reveal.maps_url) && (
            <div className="rounded-lg bg-background ring-1 ring-border p-3 text-sm">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Exact address</div>
              <div className="mt-1 flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-indigo shrink-0" />
                <div className="text-navy">
                  {[reveal.address, reveal.pincode].filter(Boolean).join(" — ")}
                  {reveal.maps_url && (
                    <a href={reveal.maps_url} target="_blank" rel="noreferrer"
                      className="ml-2 inline-flex items-center gap-1 text-indigo hover:underline">
                      Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Booking confirmation — anti-fool mechanism */}
      <div className="mt-5 rounded-lg ring-1 ring-border bg-background p-4">
        <div className="text-sm font-semibold text-navy">Did you finalise this stay through StayWise?</div>
        <p className="mt-1 text-xs text-muted-foreground">
          Both you and the owner/broker must confirm. The booking is marked as closed only
          when both sides confirm — this protects both parties and StayWise's records.
        </p>
        <div className="mt-3 grid sm:grid-cols-2 gap-3 text-xs">
          <StatusPill ok={lead.requester_confirmed_booking} label="You confirmed" />
          <StatusPill ok={lead.owner_confirmed_booking} label="Owner/broker confirmed" />
        </div>
        {lead.booking_confirmed_at ? (
          <div className="mt-3 rounded-md bg-mint/10 text-mint ring-1 ring-mint/30 p-2.5 text-xs font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Booking confirmed on {new Date(lead.booking_confirmed_at).toLocaleDateString("en-IN")}
          </div>
        ) : (
          <>
            {!lead.requester_confirmed_booking ? (
              <>
                <label className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <Checkbox checked={agreed} onCheckedChange={(c) => setAgreed(!!c)} className="mt-0.5" />
                  <span>I confirm I booked this place through StayWise using Deal ID <span className="font-mono font-semibold text-navy">{lead.deal_id}</span>.</span>
                </label>
                <Button
                  onClick={() => handleConfirm(true)}
                  disabled={!agreed || submitting}
                  className="mt-3 bg-mint hover:bg-mint/90 text-white"
                >
                  {submitting && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                  I confirm the booking
                </Button>
              </>
            ) : (
              <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-orange" />
                  Waiting for the owner/broker to confirm from their dashboard.
                </div>
                <Button variant="outline" size="sm" disabled={submitting} onClick={() => handleConfirm(false)}>
                  Withdraw confirmation
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 ring-1 ${ok ? "bg-mint/10 text-mint ring-mint/30" : "bg-background text-muted-foreground ring-border"}`}>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
      <span className="font-medium">{label}</span>
    </div>
  );
}
