import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, ShieldCheck, Clock, Handshake, CheckCircle2, AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getMyDeals } from "@/lib/wishlist.functions";
import { confirmBookingByRequester } from "@/lib/leads.functions";
import { KIND_LABELS, KIND_PATHS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/my-deals")({
  head: () => ({ meta: [{ title: "My Deals — StayWise" }] }),
  component: MyDealsPage,
});

const TONE: Record<string, string> = {
  pending: "bg-orange/15 text-orange",
  admin_verified: "bg-mint/15 text-mint",
  visited: "bg-indigo/15 text-indigo",
  booked: "bg-mint/20 text-mint",
  cancelled: "bg-muted text-muted-foreground",
  closed: "bg-muted text-muted-foreground",
};

function MyDealsPage() {
  const fetchDeals = useServerFn(getMyDeals);
  const confirm = useServerFn(confirmBookingByRequester);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["my-deals"], queryFn: () => fetchDeals() });
  const confirmMut = useMutation({
    mutationFn: (vars: { lead_id: string; confirmed: boolean }) => confirm({ data: vars }),
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["my-deals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mint/10 flex items-center justify-center">
              <Handshake className="w-6 h-6 text-mint" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">My Deals</h1>
              <p className="text-sm text-muted-foreground">Every contact request you've sent through StayWise. Owner contact and exact address appear here once admin verifies your Deal ID.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo" /></div>
          ) : !data?.length ? (
            <div className="mt-8 rounded-2xl bg-white ring-1 ring-border p-10 text-center">
              <Handshake className="w-10 h-10 mx-auto text-indigo" />
              <h3 className="mt-3 font-semibold text-navy">No deals yet</h3>
              <p className="text-sm text-muted-foreground mt-1">Find a place you like and request the contact through StayWise.</p>
              <Link to="/search" className="inline-flex mt-4">
                <Button className="bg-orange hover:bg-orange/90 text-white">Browse listings</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-3">
              {data.map((d: any) => (
                <DealRow key={d.id} d={d} onConfirm={(confirmed) => confirmMut.mutate({ lead_id: d.id, confirmed })} loading={confirmMut.isPending} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function DealRow({ d, onConfirm, loading }: { d: any; onConfirm: (c: boolean) => void; loading: boolean }) {
  const [agreed, setAgreed] = useState(false);
  const verified = !!d.admin_verified_at;
  const both = d.requester_confirmed_booking && d.owner_confirmed_booking;
  const kind = d.listings?.kind as keyof typeof KIND_PATHS | undefined;
  const href = kind ? `${KIND_PATHS[kind]}/${d.listing_id}` : "#";

  return (
    <div className="rounded-2xl bg-white ring-1 ring-border p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={TONE[d.status] ?? TONE.pending}>
              {verified ? <ShieldCheck className="w-3 h-3 mr-1 inline" /> : <Clock className="w-3 h-3 mr-1 inline" />}
              {d.status}
            </Badge>
            <span className="font-mono font-semibold text-navy">{d.deal_id}</span>
            {kind && <Badge variant="outline" className="text-xs">{KIND_LABELS[kind]}</Badge>}
          </div>
          <div className="mt-1.5">
            <a href={href} className="font-semibold text-navy hover:underline">
              {d.listings?.name ?? "Listing"} <span className="text-muted-foreground font-normal">· {d.listings?.locality ?? "Jaipur"}</span>
            </a>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Sent {new Date(d.created_at).toLocaleString("en-IN")}</p>
        </div>
        <a href={href}><Button size="sm" variant="outline">Open listing</Button></a>
      </div>

      {!verified && (
        <div className="mt-3 rounded-md bg-orange/10 text-orange ring-1 ring-orange/30 p-2.5 text-xs">
          Admin is verifying your Deal ID. Owner contact and exact address unlock once verified (usually 2–3 hours).
        </div>
      )}
      {verified && !both && (
        <div className="mt-3 rounded-md bg-mint/10 text-mint ring-1 ring-mint/30 p-2.5 text-xs">
          Verified. Open the listing to see owner contact and exact address, then come back here to confirm if you finalised the booking.
        </div>
      )}

      <div className="mt-3 rounded-lg ring-1 ring-border bg-background p-3">
        <div className="text-xs font-semibold text-navy">Booking confirmation</div>
        <div className="mt-2 grid sm:grid-cols-2 gap-2 text-xs">
          <Pill ok={d.requester_confirmed_booking} label="You confirmed" />
          <Pill ok={d.owner_confirmed_booking} label="Owner confirmed" />
        </div>
        {both ? (
          <div className="mt-3 rounded-md bg-mint/10 text-mint ring-1 ring-mint/30 p-2.5 text-xs font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Booked on {d.booking_confirmed_at ? new Date(d.booking_confirmed_at).toLocaleDateString("en-IN") : "—"}
          </div>
        ) : !d.requester_confirmed_booking ? (
          <>
            <label className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
              <Checkbox checked={agreed} onCheckedChange={(c) => setAgreed(!!c)} className="mt-0.5" />
              <span>I confirm I booked this place through StayWise using Deal ID <span className="font-mono font-semibold text-navy">{d.deal_id}</span>.</span>
            </label>
            <Button size="sm" disabled={!agreed || !verified || loading}
              onClick={() => onConfirm(true)}
              className="mt-3 bg-mint hover:bg-mint/90 text-white">
              I confirm the booking
            </Button>
          </>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-orange" /> Waiting for the owner to confirm.
            </div>
            <Button size="sm" variant="outline" disabled={loading} onClick={() => onConfirm(false)}>
              Withdraw confirmation
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Pill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 ring-1 ${ok ? "bg-mint/10 text-mint ring-mint/30" : "bg-background text-muted-foreground ring-border"}`}>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
      <span className="font-medium">{label}</span>
    </div>
  );
}
