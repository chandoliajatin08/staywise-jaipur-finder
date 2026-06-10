import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Home, Handshake, ImagePlus, Video, X, Loader2, CheckCircle2, Plus, Trash2,
} from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { createListing, registerPhotos, registerVideo } from "@/lib/listings.functions";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { PropertyKind, ListedByKind, RoomTypeRow } from "@/lib/types";

export const Route = createFileRoute("/list-property")({
  head: () => ({
    meta: [
      { title: "List Your Property — StayWise Jaipur" },
      { name: "description", content: "List your PG, Owner's House or Flat on StayWise." },
    ],
  }),
  component: ListPropertyGate,
});

function ListPropertyGate() {
  const { user, isAdmin, isOwnerOrBroker, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo" />
      </div>
    );
  }
  if (!user) {
    if (typeof window !== "undefined") navigate({ to: "/auth" as any });
    return null;
  }
  // Owners, brokers, and admins all submit through the same form.
  if (isAdmin || isOwnerOrBroker) return <ListPropertyPage />;
  if (typeof window !== "undefined") navigate({ to: "/" });
  return null;
}


const LOCALITIES = [
  "Vaishali Nagar", "Mansarovar", "Malviya Nagar", "C-Scheme", "Raja Park",
  "Sodala", "Jagatpura", "Pratap Nagar", "Shyam Nagar", "Tonk Road", "Ajmer Road", "Other",
];
const AMENITY_OPTIONS = ["wifi", "ac", "geyser", "parking", "cctv", "power", "ro", "lift", "gym", "balcony"];
const INCLUDED_OPTIONS = ["wifi", "water", "electricity", "meals", "cleaning", "bedding"];
const MAX_PHOTOS = 15;
const MIN_PHOTOS = 4;
const MAX_VIDEO_MB = 30;

interface OccupancyTierForm { people: string; rent: string }
interface BhkPricingForm { bhk: string; negotiable: boolean; deposit: string; tiers: OccupancyTierForm[] }

const BHK_PRESETS = ["1RK", "1BHK", "2BHK", "3BHK", "4BHK+"];
const emptyTier = (): OccupancyTierForm => ({ people: "", rent: "" });
const emptyBhk = (bhk = ""): BhkPricingForm => ({ bhk, negotiable: true, deposit: "", tiers: [emptyTier(), emptyTier()] });

interface FormState {
  role: ListedByKind | null;
  agency: string;
  rera: string;
  kind: PropertyKind | null;
  name: string;
  address: string;
  locality: string;
  pincode: string;
  audience: "" | "boys" | "girls" | "any";
  mapsUrl: string;
  startingPrice: string;
  ownerLivesHere: boolean;
  // flat / owners-house
  furnishing: string;
  bhkPricing: BhkPricingForm[];
  // pg
  roomTypes: RoomTypeRow[];
  included: string[];
  amenities: string[];
  // agreement
  agreementDuration: string;
  lockIn: string;
  noticePeriod: string;
  termsNotes: string;
  agreed: boolean;
  // media
  photos: File[];
  video: File | null;
}

const initialForm: FormState = {
  role: null, agency: "", rera: "", kind: null,
  name: "", address: "", locality: "", pincode: "", audience: "", mapsUrl: "",
  startingPrice: "", ownerLivesHere: false,
  furnishing: "",
  bhkPricing: [emptyBhk("1BHK"), emptyBhk("2BHK"), emptyBhk("3BHK")],
  roomTypes: [{}],
  included: [], amenities: [],
  agreementDuration: "", lockIn: "", noticePeriod: "", termsNotes: "",
  agreed: false,
  photos: [], video: null,
};

function ListPropertyPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState(false);
  const createFn = useServerFn(createListing);
  const registerPhotosFn = useServerFn(registerPhotos);
  const registerVideoFn = useServerFn(registerVideo);

  if (!loading && !user) {
    return (
      <Shell>
        <div className="mx-auto max-w-md py-20 text-center">
          <h1 className="text-xl font-semibold text-navy">Sign in to list a property</h1>
          <p className="text-sm text-muted-foreground mt-2">You need an account to list and manage properties.</p>
          <Button onClick={() => navigate({ to: "/auth" })} className="mt-4 bg-indigo hover:bg-indigo/90 text-white">Sign in</Button>
        </div>
      </Shell>
    );
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onPhotosSelect = (files: FileList | null) => {
    if (!files) return;
    const next = [...form.photos];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) continue;
      if (next.length >= MAX_PHOTOS) break;
      if (f.size > 8 * 1024 * 1024) { toast.error(`${f.name}: max 8MB per photo`); continue; }
      next.push(f);
    }
    set("photos", next);
  };

  const onVideoSelect = (file: File | null) => {
    if (!file) { set("video", null); return; }
    if (!file.type.startsWith("video/")) { toast.error("Video file required"); return; }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) { toast.error(`Video must be ≤ ${MAX_VIDEO_MB}MB`); return; }
    set("video", file);
  };

  const validate = (): string | null => {
    if (!form.role) return "Choose your role";
    if (!form.kind) return "Choose property type";
    if (form.kind === "owners-house" && form.role === "broker") return "Brokers cannot list Owner's House";
    if (!form.name.trim()) return "Property name is required";
    if (!form.locality) return "Locality is required";
    if (!form.pincode.match(/^\d{6}$/)) return "Valid 6-digit pincode required";
    if (form.role === "broker" && !form.agency.trim()) return "Agency name required for brokers";
    if (form.photos.length < MIN_PHOTOS) return `Upload at least ${MIN_PHOTOS} photos`;
    if (!form.agreed) return "Agree to ₹2,000 commission terms";
    return null;
  };

  const publish = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }
    if (!user) return;
    setSubmitting(true);
    try {
      const supportsBhk = form.kind === "flat" || form.kind === "owners-house" || form.kind === "room";
      const bhkPricing = supportsBhk
        ? form.bhkPricing
            .map((b) => ({
              bhk: b.bhk || undefined,
              negotiable: b.negotiable,
              deposit: b.deposit ? parseInt(b.deposit, 10) : undefined,
              tiers: b.tiers
                .filter((t) => t.people || t.rent)
                .map((t) => ({
                  people: t.people ? parseInt(t.people, 10) : undefined,
                  rentPerMonth: t.rent ? parseInt(t.rent, 10) : undefined,
                })),
            }))
            .filter((b) => b.bhk && b.tiers.length > 0)
        : [];

      // Derive a starting price from the cheapest tier across all BHKs.
      const allRents = bhkPricing.flatMap((b) => b.tiers.map((t) => t.rentPerMonth ?? 0)).filter((n) => n > 0);
      const minRent = allRents.length ? Math.min(...allRents) : null;

      const { id } = await createFn({ data: {
        kind: form.kind!,
        listed_by_kind: form.role!,
        name: form.name.trim(),
        address: form.address.trim() || null,
        locality: form.locality,
        pincode: form.pincode,
        audience: form.audience || null,
        maps_url: form.mapsUrl.trim() || null,
        starting_price: form.startingPrice ? parseInt(form.startingPrice, 10) : minRent,
        agency_name: form.role === "broker" ? form.agency.trim() : null,
        rera: form.role === "broker" && form.rera ? form.rera.trim() : null,
        owner_lives_here: form.kind === "owners-house" ? form.ownerLivesHere : null,
        flat: supportsBhk ? {
          furnishing: form.furnishing || undefined,
          available: true,
          bhkPricing,
        } as any : null,
        room_types: form.kind === "pg" ? form.roomTypes.filter((r) => r.type || r.rentPerMonth) as any : null,
        included: form.included.length ? form.included : null,
        amenities: form.amenities.length ? form.amenities : null,
        rules: (form.agreementDuration || form.lockIn || form.noticePeriod || form.termsNotes) ? {
          agreementDuration: form.agreementDuration || undefined,
          noticePeriod: form.noticePeriod || undefined,
          custom: [
            ...(form.lockIn ? [`Lock-in: ${form.lockIn}`] : []),
            ...(form.termsNotes ? [form.termsNotes] : []),
          ],
        } : null,
      } });

      // Upload photos
      const photoPaths: string[] = [];
      for (let i = 0; i < form.photos.length; i++) {
        const file = form.photos[i];
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${id}/photos/${Date.now()}-${i}.${ext}`;
        const { error } = await supabase.storage.from("listing-media").upload(path, file, { cacheControl: "3600", upsert: false });
        if (error) throw new Error(`Photo upload failed: ${error.message}`);
        photoPaths.push(path);
      }
      await registerPhotosFn({ data: { listing_id: id, paths: photoPaths } });

      if (form.video) {
        const ext = form.video.name.split(".").pop() || "mp4";
        const vpath = `${user.id}/${id}/video/${Date.now()}.${ext}`;
        const { error } = await supabase.storage.from("listing-media").upload(vpath, form.video, { upsert: false });
        if (error) throw new Error(`Video upload failed: ${error.message}`);
        await registerVideoFn({ data: { listing_id: id, path: vpath } });
      }

      setPublished(true);
      toast.success("Listing submitted! It will appear once verified.");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to publish");
    } finally { setSubmitting(false); }
  };

  if (published) {
    return (
      <Shell>
        <div className="mx-auto max-w-lg py-20 text-center">
          <CheckCircle2 className="w-14 h-14 mx-auto text-mint" />
          <h1 className="mt-4 text-2xl font-bold text-navy">Listing submitted!</h1>
          <p className="text-sm text-muted-foreground mt-2">Our team will verify it within 24 hours. You can manage it from your dashboard.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to={"/dashboard" as any}><Button className="bg-navy hover:bg-navy/90 text-white">Go to Dashboard</Button></Link>
            <Link to="/search"><Button variant="outline">Browse Stays</Button></Link>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 space-y-6">
        <h1 className="text-2xl font-bold text-navy">List Your Property</h1>
        <p className="text-sm text-muted-foreground">Free to list — only ₹2,000 when a tenant joins via StayWise.</p>

        <Card title="1. Who are you?">
          <div className="grid grid-cols-2 gap-3">
            <Tile active={form.role === "owner"} onClick={() => set("role", "owner")} icon={<Home className="w-5 h-5" />} label="Property Owner" />
            <Tile active={form.role === "broker"} onClick={() => set("role", "broker")} icon={<Handshake className="w-5 h-5" />} label="Broker / Agent" />
          </div>
          {form.role === "broker" && (
            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              <div><Label>Agency name *</Label><Input value={form.agency} onChange={(e) => set("agency", e.target.value)} className="mt-1.5" /></div>
              <div><Label>RERA (optional)</Label><Input value={form.rera} onChange={(e) => set("rera", e.target.value)} className="mt-1.5" /></div>
            </div>
          )}
        </Card>

        <Card title="2. Property type">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(["pg", "owners-house", "flat", "room"] as PropertyKind[]).map((k) => {
              const disabled = k === "owners-house" && form.role === "broker";
              return (
                <Tile key={k} active={form.kind === k} disabled={disabled}
                  onClick={() => !disabled && set("kind", k)}
                  icon={<Home className="w-5 h-5" />}
                  label={k === "pg" ? "PG" : k === "owners-house" ? "Owner's House" : k === "flat" ? "Flat" : "Room+Kitchen"}
                />
              );
            })}
          </div>
        </Card>

        <Card title="3. Basic details">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2"><Label>Property name *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-1.5" /></div>
            <div className="sm:col-span-2"><Label>Address</Label><Textarea value={form.address} onChange={(e) => set("address", e.target.value)} className="mt-1.5" rows={2} /></div>
            <div>
              <Label>Locality *</Label>
              <Select value={form.locality} onValueChange={(v) => set("locality", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{LOCALITIES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Pincode *</Label><Input value={form.pincode} maxLength={6} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))} className="mt-1.5" /></div>
            <div>
              <Label>For</Label>
              <Select value={form.audience} onValueChange={(v) => set("audience", v as any)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Any" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="boys">Boys</SelectItem><SelectItem value="girls">Girls</SelectItem><SelectItem value="any">Any</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Google Maps URL</Label><Input value={form.mapsUrl} onChange={(e) => set("mapsUrl", e.target.value)} className="mt-1.5" placeholder="https://maps.google.com/…" /></div>
          </div>
          {form.kind === "owners-house" && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <Checkbox checked={form.ownerLivesHere} onCheckedChange={(c) => set("ownerLivesHere", !!c)} /> Owner lives in this house
            </label>
          )}
        </Card>

        {(form.kind === "flat" || form.kind === "owners-house" || form.kind === "room") && (
          <Card title="4. Rent by BHK & occupancy">
            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              <div>
                <Label>Furnishing</Label>
                <Select value={form.furnishing} onValueChange={(v) => set("furnishing", v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{["Fully Furnished","Semi","Unfurnished"].map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mb-3">
              Set rent per BHK based on how many people will live there. Example: in a 3BHK with 6 people, rent ₹26,000; with 5 people, ₹25,000.
              You can mark each BHK as <strong>negotiable</strong> so users know they can discuss the price with you.
            </p>

            <div className="space-y-4">
              {form.bhkPricing.map((b, bi) => {
                const updateBhk = (patch: Partial<BhkPricingForm>) =>
                  set("bhkPricing", form.bhkPricing.map((x, j) => j === bi ? { ...x, ...patch } : x));
                const updateTier = (ti: number, patch: Partial<OccupancyTierForm>) =>
                  updateBhk({ tiers: b.tiers.map((t, j) => j === ti ? { ...t, ...patch } : t) });
                return (
                  <div key={bi} className="rounded-xl ring-1 ring-border bg-background p-4">
                    <div className="flex flex-wrap items-end gap-3 mb-3">
                      <div className="min-w-[140px]">
                        <Label className="text-xs">BHK / Unit</Label>
                        <Select value={b.bhk} onValueChange={(v) => updateBhk({ bhk: v })}>
                          <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>{BHK_PRESETS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="w-32">
                        <Label className="text-xs">Deposit (₹)</Label>
                        <Input type="number" value={b.deposit} onChange={(e) => updateBhk({ deposit: e.target.value })} className="mt-1" placeholder="50000" />
                      </div>
                      <label className="flex items-center gap-2 text-sm text-navy h-9">
                        <Checkbox checked={b.negotiable} onCheckedChange={(c) => updateBhk({ negotiable: !!c })} />
                        Price is negotiable
                      </label>
                      <Button type="button" variant="outline" size="icon" className="ml-auto"
                        onClick={() => set("bhkPricing", form.bhkPricing.filter((_, j) => j !== bi))}
                        disabled={form.bhkPricing.length === 1}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">Rent by number of people</div>
                    <div className="space-y-2">
                      {b.tiers.map((t, ti) => (
                        <div key={ti} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                          <div><Label className="text-xs">People</Label><Input type="number" min={1} value={t.people} onChange={(e) => updateTier(ti, { people: e.target.value })} className="mt-1" placeholder="e.g. 6" /></div>
                          <div><Label className="text-xs">Rent ₹/month</Label><Input type="number" value={t.rent} onChange={(e) => updateTier(ti, { rent: e.target.value })} className="mt-1" placeholder="26000" /></div>
                          <Button type="button" variant="outline" size="icon"
                            onClick={() => updateBhk({ tiers: b.tiers.filter((_, j) => j !== ti) })}
                            disabled={b.tiers.length === 1}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" size="sm" onClick={() => updateBhk({ tiers: [...b.tiers, emptyTier()] })}>
                        <Plus className="w-4 h-4 mr-1" /> Add occupancy tier
                      </Button>
                    </div>
                  </div>
                );
              })}
              <Button type="button" variant="outline" size="sm" onClick={() => set("bhkPricing", [...form.bhkPricing, emptyBhk()])}>
                <Plus className="w-4 h-4 mr-1" /> Add another BHK
              </Button>
            </div>
          </Card>
        )}

        {form.kind === "pg" && (
          <Card title="4. Room types & pricing">
            <div className="space-y-3">
              {form.roomTypes.map((r, i) => (
                <div key={i} className="rounded-xl bg-background p-3 grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                  <div>
                    <Label className="text-xs">Type</Label>
                    <Select value={r.type ?? ""} onValueChange={(v) => set("roomTypes", form.roomTypes.map((x, j) => j === i ? { ...x, type: v } : x))}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{["Single","Double","Triple","Dorm"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-xs">Rent ₹/mo</Label><Input type="number" value={r.rentPerMonth ?? ""} onChange={(e) => set("roomTypes", form.roomTypes.map((x, j) => j === i ? { ...x, rentPerMonth: e.target.value ? parseInt(e.target.value, 10) : undefined } : x))} className="mt-1" /></div>
                  <div><Label className="text-xs">Deposit</Label><Input type="number" value={r.deposit ?? ""} onChange={(e) => set("roomTypes", form.roomTypes.map((x, j) => j === i ? { ...x, deposit: e.target.value ? parseInt(e.target.value, 10) : undefined } : x))} className="mt-1" /></div>
                  <div><Label className="text-xs">Seats</Label><Input type="number" value={r.seatsAvailable ?? ""} onChange={(e) => set("roomTypes", form.roomTypes.map((x, j) => j === i ? { ...x, seatsAvailable: e.target.value ? parseInt(e.target.value, 10) : undefined } : x))} className="mt-1" /></div>
                  <Button type="button" variant="outline" size="icon" onClick={() => set("roomTypes", form.roomTypes.filter((_, j) => j !== i))} disabled={form.roomTypes.length === 1}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => set("roomTypes", [...form.roomTypes, {}])}><Plus className="w-4 h-4 mr-1" /> Add room type</Button>
            </div>
          </Card>
        )}

        <Card title="5. What's included & amenities">
          <div>
            <div className="text-sm font-semibold text-navy mb-2">Included in rent</div>
            <div className="flex flex-wrap gap-2">
              {INCLUDED_OPTIONS.map((o) => {
                const active = form.included.includes(o);
                return (
                  <button key={o} type="button"
                    onClick={() => set("included", active ? form.included.filter((x) => x !== o) : [...form.included, o])}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ring-1 ${active ? "bg-mint text-white ring-mint" : "bg-white text-navy ring-border"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm font-semibold text-navy mb-2">Amenities</div>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((o) => {
                const active = form.amenities.includes(o);
                return (
                  <button key={o} type="button"
                    onClick={() => set("amenities", active ? form.amenities.filter((x) => x !== o) : [...form.amenities, o])}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ring-1 ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <Card title={`6. Photos & video (${form.photos.length}/${MAX_PHOTOS})`}>
          <div>
            <label className="flex flex-col items-center justify-center rounded-xl ring-1 ring-dashed ring-border bg-background p-6 cursor-pointer hover:bg-muted">
              <ImagePlus className="w-7 h-7 text-indigo" />
              <span className="mt-2 text-sm font-medium text-navy">Upload photos</span>
              <span className="text-xs text-muted-foreground">Min {MIN_PHOTOS}, max {MAX_PHOTOS} · 8MB each</span>
              <input type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => { onPhotosSelect(e.target.files); e.currentTarget.value = ""; }} />
            </label>
            {form.photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                {form.photos.map((f, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden ring-1 ring-border aspect-square bg-muted">
                    <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => set("photos", form.photos.filter((_, j) => j !== i))}
                      className="absolute top-1 right-1 rounded-full bg-navy/80 text-white p-1 hover:bg-navy">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4">
            <Label className="flex items-center gap-2"><Video className="w-4 h-4 text-indigo" /> Video tour (optional, ≤ {MAX_VIDEO_MB}MB)</Label>
            {!form.video ? (
              <Input type="file" accept="video/*" className="mt-1.5" onChange={(e) => onVideoSelect(e.target.files?.[0] ?? null)} />
            ) : (
              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-background ring-1 ring-border p-3 text-sm">
                <span className="truncate">{form.video.name} · {(form.video.size / 1024 / 1024).toFixed(1)}MB</span>
                <Button variant="ghost" size="icon" onClick={() => set("video", null)}><X className="w-4 h-4" /></Button>
              </div>
            )}
          </div>
        </Card>

        <Card title="7. Agreement & important info">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <Label>Agreement duration</Label>
              <Input value={form.agreementDuration} onChange={(e) => set("agreementDuration", e.target.value)} className="mt-1.5" placeholder="11 months" />
            </div>
            <div>
              <Label>Lock-in period</Label>
              <Input value={form.lockIn} onChange={(e) => set("lockIn", e.target.value)} className="mt-1.5" placeholder="3 months" />
            </div>
            <div>
              <Label>Notice period</Label>
              <Input value={form.noticePeriod} onChange={(e) => set("noticePeriod", e.target.value)} className="mt-1.5" placeholder="1 month" />
            </div>
            <div className="sm:col-span-3">
              <Label>Other terms users must know</Label>
              <Textarea value={form.termsNotes} onChange={(e) => set("termsNotes", e.target.value)} className="mt-1.5" rows={4} placeholder="Police verification required, registered rent agreement, society NOC, maintenance charges, etc." />
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">This information will be visible to users on your listing page so they know the terms before contacting you.</p>
        </Card>

        <Card title="8. Confirm">
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={form.agreed} onCheckedChange={(c) => set("agreed", !!c)} className="mt-0.5" />
            <span>I agree to pay <strong>₹2,000 commission</strong> to StayWise only when a tenant joins through this listing. There is no fee for listing or for unsuccessful leads.</span>
          </label>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => navigate({ to: "/" })}>Cancel</Button>
          <Button onClick={publish} disabled={submitting} className="bg-orange hover:bg-orange/90 text-white">
            {submitting && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />} Publish Listing
          </Button>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white ring-1 ring-border p-5">
      <h2 className="text-base font-semibold text-navy">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Tile({ active, disabled, onClick, icon, label }: {
  active: boolean; disabled?: boolean; onClick: () => void; icon: React.ReactNode; label: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`flex flex-col items-center gap-1.5 rounded-xl p-4 ring-1 transition-all
        ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border hover:ring-indigo"}
        ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}>
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
