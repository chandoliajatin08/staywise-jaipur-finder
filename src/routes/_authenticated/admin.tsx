import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, XCircle, Trash2, Loader2, ShieldCheck, Clock, Eye, UserPlus, UserMinus, Users, Handshake, Phone, MessageSquare } from "lucide-react";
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
  adminListLeads, adminUpdateLead,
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
  const [tab, setTab] = useState<"listings" | "users">("listings");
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
              <h1 className="text-2xl font-bold text-navy">Admin Console</h1>
              <p className="text-sm text-muted-foreground">Verify listings and manage owner/broker access.</p>
            </div>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="mt-6">
            <TabsList>
              <TabsTrigger value="listings"><ShieldCheck className="w-4 h-4 mr-1.5" />Listings</TabsTrigger>
              <TabsTrigger value="users"><Users className="w-4 h-4 mr-1.5" />Users & Roles</TabsTrigger>
            </TabsList>

            <TabsContent value="listings" className="mt-6">
              <Tabs value={status} onValueChange={(v) => setStatus(v as Status)}>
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
            </TabsContent>

            <TabsContent value="users" className="mt-6">
              <UsersPanel />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function UsersPanel() {
  const qc = useQueryClient();
  const listUsers = useServerFn(adminListUsers);
  const grant = useServerFn(adminGrantRole);
  const revoke = useServerFn(adminRevokeRole);

  const { data, isLoading } = useQuery({ queryKey: ["admin-users"], queryFn: () => listUsers() });

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"owner" | "broker" | "admin">("owner");

  const grantMut = useMutation({
    mutationFn: (vars: { email: string; role: "owner" | "broker" | "admin" }) => grant({ data: vars }),
    onSuccess: () => { toast.success("Role granted"); setEmail(""); qc.invalidateQueries({ queryKey: ["admin-users"] }); },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });
  const revokeMut = useMutation({
    mutationFn: (vars: { email: string; role: "owner" | "broker" | "admin" }) => revoke({ data: vars }),
    onSuccess: () => { toast.success("Role revoked"); qc.invalidateQueries({ queryKey: ["admin-users"] }); },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white ring-1 ring-border p-5">
        <h3 className="font-semibold text-navy flex items-center gap-2"><UserPlus className="w-4 h-4 text-indigo" />Grant role</h3>
        <p className="text-xs text-muted-foreground mt-1">User must sign in once before you can grant them a role.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
          <div>
            <Label htmlFor="grant-email" className="text-xs">Email</Label>
            <Input id="grant-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as any)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="broker">Broker</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            className="self-end bg-indigo hover:bg-indigo/90 text-white"
            disabled={!email.trim() || grantMut.isPending}
            onClick={() => grantMut.mutate({ email: email.trim(), role })}
          >
            {grantMut.isPending && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}Grant
          </Button>
        </div>
      </div>

      <div className="rounded-2xl bg-white ring-1 ring-border overflow-hidden">
        <div className="p-4 border-b border-border font-semibold text-navy">All users ({data?.length ?? 0})</div>
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-indigo" /></div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-background text-xs uppercase text-muted-foreground">
              <tr><th className="text-left p-3">Email</th><th className="text-left p-3">Roles</th><th className="text-left p-3">Joined</th><th className="text-right p-3">Actions</th></tr>
            </thead>
            <tbody>
              {(data ?? []).map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="p-3 text-navy">{u.email}</td>
                  <td className="p-3">
                    {u.roles.length === 0
                      ? <span className="text-xs text-muted-foreground">user</span>
                      : u.roles.map((r) => (
                          <Badge key={r} variant="outline" className="mr-1 text-xs">{r}</Badge>
                        ))}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN") : "—"}</td>
                  <td className="p-3 text-right space-x-1">
                    {(["owner", "broker", "admin"] as const).map((r) =>
                      u.roles.includes(r) ? (
                        <Button key={r} size="sm" variant="ghost" className="text-destructive h-7 px-2 text-xs"
                          onClick={() => { if (confirm(`Revoke ${r} from ${u.email}?`)) revokeMut.mutate({ email: u.email, role: r }); }}>
                          <UserMinus className="w-3 h-3 mr-1" />{r}
                        </Button>
                      ) : null,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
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
