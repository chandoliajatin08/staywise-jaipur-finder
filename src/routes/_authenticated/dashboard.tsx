import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Home, Trash2, Plus, Users, ListChecks, User as UserIcon, Loader2,
  CheckCircle2, Clock, ShieldCheck, AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getMyListings, getMyIncomingLeads, deleteMyListing } from "@/lib/listings.functions";
import { confirmBookingByOwner } from "@/lib/leads.functions";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { KIND_LABELS, KIND_PATHS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — StayWise" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-bold text-navy">My Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Signed in as {user?.email ?? user?.phone}</p>

          <Tabs defaultValue="listings" className="mt-6">
            <TabsList>
              <TabsTrigger value="listings"><ListChecks className="w-4 h-4 mr-1.5" />My Listings</TabsTrigger>
              <TabsTrigger value="leads"><Users className="w-4 h-4 mr-1.5" />Leads</TabsTrigger>
              <TabsTrigger value="profile"><UserIcon className="w-4 h-4 mr-1.5" />Profile</TabsTrigger>
            </TabsList>
            <TabsContent value="listings" className="mt-6"><MyListings /></TabsContent>
            <TabsContent value="leads" className="mt-6"><MyLeads /></TabsContent>
            <TabsContent value="profile" className="mt-6"><MyProfile /></TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function MyListings() {
  const fetchListings = useServerFn(getMyListings);
  const fetchDelete = useServerFn(deleteMyListing);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["my-listings"],
    queryFn: () => fetchListings(),
  });
  const del = useMutation({
    mutationFn: (id: string) => fetchDelete({ data: { id } }),
    onSuccess: () => { toast.success("Listing deleted"); qc.invalidateQueries({ queryKey: ["my-listings"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>;
  const listings = data ?? [];
  if (!listings.length) {
    return (
      <div className="rounded-2xl bg-white ring-1 ring-border p-10 text-center">
        <Home className="w-10 h-10 mx-auto text-indigo" />
        <h3 className="mt-3 font-semibold text-navy">No listings yet</h3>
        <p className="text-sm text-muted-foreground mt-1">Start by listing your first property.</p>
        <Link to="/list-property" className="inline-flex mt-4">
          <Button className="bg-orange hover:bg-orange/90 text-white"><Plus className="w-4 h-4 mr-1.5" />List a Property</Button>
        </Link>
      </div>
    );
  }
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {listings.map((l) => (
        <div key={l.id} className="rounded-2xl bg-white ring-1 ring-border overflow-hidden">
          <div className="aspect-[4/3] bg-muted">
            {l.cover_url ? (
              <img src={l.cover_url} alt={l.name ?? ""} className="w-full h-full object-cover" />
            ) : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No photo</div>}
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-navy truncate">{l.name ?? "Untitled"}</div>
                <div className="text-xs text-muted-foreground">{l.locality} · {KIND_LABELS[l.kind as keyof typeof KIND_LABELS]}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${l.status === "verified" ? "bg-mint/10 text-mint" : "bg-orange/10 text-orange"}`}>
                {l.status === "verified" ? <><CheckCircle2 className="inline w-3 h-3 mr-0.5" />Verified</> : <><Clock className="inline w-3 h-3 mr-0.5" />Pending</>}
              </span>
            </div>
            {l.starting_price && <div className="mt-2 text-sm text-navy font-semibold">₹{l.starting_price.toLocaleString("en-IN")}/mo</div>}
            <div className="mt-2 text-xs text-muted-foreground">{l.leads_count} lead{l.leads_count === 1 ? "" : "s"}</div>
            <div className="mt-3 flex items-center gap-2">
              {l.status === "verified" && (
                <Link to={`${KIND_PATHS[l.kind as keyof typeof KIND_PATHS]}/$id` as any} params={{ id: l.id } as any} className="flex-1">
                  <Button variant="outline" className="w-full">View</Button>
                </Link>
              )}
              <Button variant="outline" size="icon" onClick={() => { if (confirm("Delete this listing?")) del.mutate(l.id); }} disabled={del.isPending}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MyLeads() {
  const fetchLeads = useServerFn(getMyIncomingLeads);
  const ownerConfirm = useServerFn(confirmBookingByOwner);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["my-leads"], queryFn: () => fetchLeads() });
  const confirmMut = useMutation({
    mutationFn: (vars: { lead_id: string; confirmed: boolean }) => ownerConfirm({ data: vars }),
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["my-leads"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  if (isLoading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>;
  const leads = data ?? [];
  if (!leads.length) {
    return (
      <div className="rounded-2xl bg-white ring-1 ring-border p-10 text-center">
        <Users className="w-10 h-10 mx-auto text-indigo" />
        <h3 className="mt-3 font-semibold text-navy">No leads yet</h3>
        <p className="text-sm text-muted-foreground mt-1">Verified listings receive Deal IDs from interested seekers.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-indigo/10 text-indigo ring-1 ring-indigo/30 p-3 text-xs">
        Once the admin verifies a Deal ID, the seeker can see your contact details. If you finalise a stay through StayWise, both you and the seeker must confirm here — this protects everyone and lets StayWise close the deal cleanly.
      </div>
      {leads.map((l: any) => {
        const verified = !!l.admin_verified_at;
        const both = l.requester_confirmed_booking && l.owner_confirmed_booking;
        return (
          <div key={l.id} className="rounded-2xl bg-white ring-1 ring-border p-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-semibold text-navy">{l.deal_id}</span>
                  <Badge className={verified ? "bg-mint/15 text-mint" : "bg-orange/15 text-orange"}>
                    {verified ? <><ShieldCheck className="w-3 h-3 mr-1 inline" />{l.status}</> : <><Clock className="w-3 h-3 mr-1 inline" />awaiting admin</>}
                  </Badge>
                </div>
                <div className="mt-1 text-sm text-navy font-medium">{l.listings?.name}</div>
              </div>
              <div className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("en-IN")}</div>
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Seeker</div>
                <div className="mt-0.5 text-navy">{l.name}</div>
                {verified ? (
                  <a href={`tel:${l.phone}`} className="text-indigo hover:underline">{l.phone}</a>
                ) : (
                  <div className="text-xs text-muted-foreground">Phone hidden until admin verifies</div>
                )}
              </div>
              {l.message && (
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Message</div>
                  <p className="mt-0.5 text-navy whitespace-pre-wrap">{l.message}</p>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-lg ring-1 ring-border bg-background p-3">
              <div className="text-sm font-semibold text-navy">Booking confirmation</div>
              <div className="mt-2 grid sm:grid-cols-2 gap-2 text-xs">
                <div className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 ring-1 ${l.requester_confirmed_booking ? "bg-mint/10 text-mint ring-mint/30" : "bg-background text-muted-foreground ring-border"}`}>
                  {l.requester_confirmed_booking ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  Seeker confirmed
                </div>
                <div className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 ring-1 ${l.owner_confirmed_booking ? "bg-mint/10 text-mint ring-mint/30" : "bg-background text-muted-foreground ring-border"}`}>
                  {l.owner_confirmed_booking ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  You confirmed
                </div>
              </div>
              {both ? (
                <div className="mt-3 rounded-md bg-mint/10 text-mint ring-1 ring-mint/30 p-2.5 text-xs font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Booked on {l.booking_confirmed_at ? new Date(l.booking_confirmed_at).toLocaleDateString("en-IN") : "—"}
                </div>
              ) : !l.owner_confirmed_booking ? (
                <Button size="sm" className="mt-3 bg-mint hover:bg-mint/90 text-white" disabled={!verified || confirmMut.isPending}
                  onClick={() => { if (confirm(`Confirm this seeker booked through StayWise (Deal ID ${l.deal_id})?`)) confirmMut.mutate({ lead_id: l.id, confirmed: true }); }}>
                  I confirm — they booked through StayWise
                </Button>
              ) : (
                <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-orange" /> Waiting for the seeker to confirm.
                  </div>
                  <Button size="sm" variant="outline" disabled={confirmMut.isPending}
                    onClick={() => confirmMut.mutate({ lead_id: l.id, confirmed: false })}>
                    Withdraw confirmation
                  </Button>
                </div>
              )}
              {!verified && (
                <div className="mt-2 text-[11px] text-muted-foreground">Admin must verify this Deal ID before either side can confirm.</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MyProfile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useState(() => {
    if (!user) return;
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data?.display_name) setName(data.display_name);
    });
  });

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", user.id);
    setSaving(false);
    if (error) toast.error(error.message); else toast.success("Profile updated");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="max-w-lg rounded-2xl bg-white ring-1 ring-border p-6 space-y-4">
      <div>
        <Label>Email / Phone</Label>
        <div className="text-sm text-navy mt-1">{user?.email ?? user?.phone ?? "—"}</div>
      </div>
      <div>
        <Label htmlFor="dn">Display name</Label>
        <Input id="dn" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={save} disabled={saving || !name.trim()} className="bg-navy hover:bg-navy/90 text-white">
          {saving && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}Save
        </Button>
        <Button variant="outline" onClick={handleSignOut}>Sign out</Button>
      </div>
    </div>
  );
}
