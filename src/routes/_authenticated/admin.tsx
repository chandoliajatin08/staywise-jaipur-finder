import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, XCircle, Trash2, Loader2, ShieldCheck, Clock, Eye, UserPlus, UserMinus, Users } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  adminListListings, adminSetListingStatus, adminDeleteListing,
  adminGrantRole, adminRevokeRole, adminListUsers,
} from "@/lib/listings.functions";
import { KIND_LABELS, KIND_PATHS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Verify Listings" }] }),
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/auth" });
    const { data } = await supabase
      .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!data) throw redirect({ to: "/" });
  },
  component: AdminPage,
});

type Status = "pending" | "verified" | "rejected" | "all";

function AdminPage() {
  const [status, setStatus] = useState<Status>("pending");
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo/10 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-indigo" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">Admin Verification</h1>
              <p className="text-sm text-muted-foreground">Approve listings before they appear in public search.</p>
            </div>
          </div>

          <Tabs value={status} onValueChange={(v) => setStatus(v as Status)} className="mt-6">
            <TabsList>
              <TabsTrigger value="pending"><Clock className="w-4 h-4 mr-1.5" />Pending</TabsTrigger>
              <TabsTrigger value="verified"><CheckCircle2 className="w-4 h-4 mr-1.5" />Verified</TabsTrigger>
              <TabsTrigger value="rejected"><XCircle className="w-4 h-4 mr-1.5" />Rejected</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
            <TabsContent value={status} className="mt-6">
              <ListingsTable status={status} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function ListingsTable({ status }: { status: Status }) {
  const qc = useQueryClient();
  const list = useServerFn(adminListListings);
  const setStatusFn = useServerFn(adminSetListingStatus);
  const del = useServerFn(adminDeleteListing);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-listings", status],
    queryFn: () => list({ data: { status } }),
  });

  const updateMut = useMutation({
    mutationFn: (vars: { id: string; status: "verified" | "rejected" | "pending" }) =>
      setStatusFn({ data: vars }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-listings"] });
      toast.success("Status updated");
    },
    onError: (e: any) => toast.error(e.message ?? "Update failed"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-listings"] });
      toast.success("Listing deleted");
    },
    onError: (e: any) => toast.error(e.message ?? "Delete failed"),
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-indigo" /></div>;
  if (!data?.length) return (
    <div className="text-center py-16 rounded-2xl bg-white ring-1 ring-border">
      <p className="text-muted-foreground">No {status} listings.</p>
    </div>
  );

  return (
    <div className="grid gap-4">
      {data.map((l) => (
        <div key={l.id} className="rounded-2xl bg-white ring-1 ring-border p-4 sm:p-5 flex gap-4">
          <div className="w-32 h-24 sm:w-40 sm:h-28 rounded-lg overflow-hidden bg-background flex-shrink-0">
            {l.cover_url ? (
              <img src={l.cover_url} alt={l.name ?? ""} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No photo</div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-xs">{KIND_LABELS[l.kind as keyof typeof KIND_LABELS] ?? l.kind}</Badge>
              <Badge className={
                l.status === "verified" ? "bg-mint/15 text-mint" :
                l.status === "rejected" ? "bg-destructive/15 text-destructive" :
                "bg-orange/15 text-orange"
              }>{l.status}</Badge>
              <span className="text-xs text-muted-foreground">{l.listed_by_kind}</span>
            </div>
            <h3 className="mt-1.5 font-semibold text-navy truncate">{l.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{l.locality} • {l.address ?? "—"}</p>
            <p className="text-xs text-muted-foreground mt-1">
              By: <span className="font-medium text-navy">{l.owner_name ?? "—"}</span>
              {l.owner_phone && <> • {l.owner_phone}</>}
              {l.starting_price && <> • from ₹{l.starting_price.toLocaleString("en-IN")}</>}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`${KIND_PATHS[l.kind as keyof typeof KIND_PATHS]}/${l.id}`} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline"><Eye className="w-3.5 h-3.5 mr-1.5" />Preview</Button>
              </a>
              {l.status !== "verified" && (
                <Button size="sm" className="bg-mint hover:bg-mint/90 text-white"
                  onClick={() => updateMut.mutate({ id: l.id, status: "verified" })}>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />Approve
                </Button>
              )}
              {l.status !== "rejected" && (
                <Button size="sm" variant="outline" className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                  onClick={() => updateMut.mutate({ id: l.id, status: "rejected" })}>
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />Reject
                </Button>
              )}
              {l.status !== "pending" && (
                <Button size="sm" variant="ghost"
                  onClick={() => updateMut.mutate({ id: l.id, status: "pending" })}>
                  Move to pending
                </Button>
              )}
              <Button size="sm" variant="ghost" className="text-destructive ml-auto"
                onClick={() => { if (confirm("Delete listing permanently?")) deleteMut.mutate(l.id); }}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
