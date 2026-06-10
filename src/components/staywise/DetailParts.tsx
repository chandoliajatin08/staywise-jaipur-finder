import { useState, useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { DealIdModal } from "./DealIdModal";
import {
  MapPin, Home, Handshake, Video, Heart, Lock, Loader2, ShieldCheck,
} from "lucide-react";
import { toggleWishlist, isInWishlist } from "@/lib/wishlist.functions";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import type { Listing } from "@/lib/types";

export function ListedByStrip({ listing }: { listing: Listing }) {
  const isOwner = listing.listed_by_kind === "owner";
  return (
    <div className={`rounded-xl p-4 ring-1 ${isOwner ? "bg-mint/10 ring-mint/30" : "bg-indigo/10 ring-indigo/30"}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isOwner ? "bg-mint text-white" : "bg-indigo text-white"}`}>
          {isOwner ? <Home className="w-5 h-5" /> : <Handshake className="w-5 h-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className={`text-xs font-semibold uppercase tracking-wider ${isOwner ? "text-mint" : "text-indigo"}`}>
            {isOwner ? "Owner" : "Broker"}
          </div>
          {listing.owner_display_name && <div className="text-base font-semibold text-navy">{listing.owner_display_name}</div>}
          {!isOwner && listing.agency_name && <div className="text-sm text-muted-foreground">{listing.agency_name}</div>}
          {!isOwner && (
            <div className="text-xs text-muted-foreground mt-0.5">
              {listing.rera ? `RERA: ${listing.rera}` : "No RERA provided"}
            </div>
          )}
          {isOwner && listing.owner_lives_here && (
            <div className="text-xs text-navy/70 mt-0.5 font-medium">Owner lives here</div>
          )}
          <div className="text-xs text-muted-foreground mt-1">
            Member since {new Date(listing.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhotosBlock({ listing }: { listing: Listing }) {
  const photos = (listing.photos ?? []).filter((p) => p.signed_url);
  if (photos.length === 0) return null;
  const [hero, ...rest] = photos;
  const visibleRest = rest.slice(0, 4);
  const extra = photos.length - 5;
  const video = listing.videos?.[0];
  return (
    <div>
      <div className="rounded-2xl overflow-hidden ring-1 ring-border bg-white">
        <img src={hero.signed_url} alt={listing.name ?? "Listing photo"} className="w-full h-[280px] sm:h-[400px] object-cover" />
      </div>
      {visibleRest.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {visibleRest.map((p, i) => (
            <div key={p.id} className="relative rounded-xl overflow-hidden ring-1 ring-border bg-white">
              <img src={p.signed_url} alt="" className="w-full h-32 sm:h-40 object-cover" />
              {i === visibleRest.length - 1 && extra > 0 && (
                <div className="absolute inset-0 bg-navy/60 text-white font-semibold flex items-center justify-center">
                  +{extra} more
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {video?.signed_url && (
        <div className="mt-3">
          <a href={video.signed_url} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-3 py-1.5 text-sm font-medium">
            <Video className="w-3.5 h-3.5" /> Watch Video Tour
          </a>
        </div>
      )}
    </div>
  );
}

export function OverviewBlock({ listing, kindLabel, kindToneClass }: {
  listing: Listing; kindLabel: string; kindToneClass: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 flex-wrap">
        {listing.name && <h1 className="text-2xl sm:text-3xl font-bold text-navy">{listing.name}</h1>}
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${kindToneClass}`}>
          {kindLabel}
        </span>
      </div>
      <div className="flex items-start gap-2 text-sm text-muted-foreground">
        <MapPin className="w-4 h-4 mt-0.5 text-indigo flex-shrink-0" />
        <div>
          {[listing.locality, "Jaipur"].filter(Boolean).join(", ")}
          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-orange/10 text-orange ring-1 ring-orange/30 px-2 py-0.5 text-[11px] font-semibold">
            <Lock className="w-3 h-3" /> Exact address hidden
          </span>
          <div className="mt-1 text-xs text-muted-foreground">
            For your safety and the owner's, the exact address and map link are revealed only after StayWise admin verifies your Deal ID.
          </div>
        </div>
      </div>

      <ListedByStrip listing={listing} />
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white ring-1 ring-border p-6">
      <h2 className="text-lg font-semibold text-navy">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function OccupancyPricingTable({ tiers }: { tiers: NonNullable<Listing["flat"]>["pricingTiers"] }) {
  if (!tiers || tiers.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
            <th className="py-2 pr-4">People</th>
            <th className="py-2">Rent / month</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((t, i) => (
            <tr key={i} className="border-b border-border/60 last:border-0">
              <td className="py-2.5 pr-4 font-semibold text-navy">{t.people ?? "—"}</td>
              <td className="py-2.5 text-navy">{t.rentPerMonth != null ? `₹${t.rentPerMonth.toLocaleString("en-IN")}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BhkPricingBlock({ bhkPricing }: { bhkPricing: NonNullable<Listing["flat"]>["bhkPricing"] }) {
  if (!bhkPricing || bhkPricing.length === 0) return null;
  return (
    <div className="space-y-4">
      {bhkPricing.map((b, i) => (
        <div key={i} className="rounded-xl ring-1 ring-border bg-background p-4">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-indigo text-white px-3 py-1 text-xs font-semibold">{b.bhk ?? "Unit"}</span>
            {b.negotiable && (
              <span className="rounded-full bg-mint/10 text-mint ring-1 ring-mint/30 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
                Negotiable
              </span>
            )}
            {b.deposit != null && (
              <span className="text-xs text-muted-foreground ml-auto">
                Deposit: <span className="font-semibold text-navy">₹{b.deposit.toLocaleString("en-IN")}</span>
              </span>
            )}
          </div>
          <OccupancyPricingTable tiers={b.tiers} />
          {b.negotiable && (
            <p className="mt-3 text-xs text-muted-foreground">
              Owner is open to discussing the price — mention your offer in the contact message.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}


export function AgreementBlock({ rules }: { rules: Listing["rules"] }) {
  if (!rules) return null;
  const hasAny = rules.agreementDuration || rules.noticePeriod || (rules.custom && rules.custom.length > 0);
  if (!hasAny) return null;
  return (
    <dl className="grid sm:grid-cols-3 gap-4 text-sm">
      {rules.agreementDuration && (
        <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Agreement</dt><dd className="mt-0.5 font-medium text-navy">{rules.agreementDuration}</dd></div>
      )}
      {rules.noticePeriod && (
        <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Notice period</dt><dd className="mt-0.5 font-medium text-navy">{rules.noticePeriod}</dd></div>
      )}
      {rules.custom && rules.custom.length > 0 && (
        <div className="sm:col-span-3">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Important terms</dt>
          <dd className="space-y-1">
            {rules.custom.map((c, i) => (
              <div key={i} className="text-navy whitespace-pre-wrap rounded-lg bg-background ring-1 ring-border px-3 py-2">{c}</div>
            ))}
          </dd>
        </div>
      )}
    </dl>
  );
}

export function Sidebar({ listing, startingPrice, seatsText }: {
  listing: Listing;
  startingPrice?: number | null;
  seatsText?: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  return (
    <aside className="lg:sticky lg:top-20 space-y-4">
      <div className="rounded-2xl bg-white ring-1 ring-border p-6">
        <div>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price</div>
          {startingPrice ? (
            <div className="mt-1">
              <div className="text-2xl font-bold text-navy">
                Starting from ₹{startingPrice.toLocaleString("en-IN")}
                <span className="text-sm font-medium text-muted-foreground"> /month</span>
              </div>
            </div>
          ) : (
            <div className="mt-1 text-base font-semibold text-navy">Contact for pricing</div>
          )}
        </div>
        {seatsText && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Availability</div>
            <div className="mt-1 text-sm text-navy">{seatsText}</div>
          </div>
        )}
        <Button onClick={() => setModalOpen(true)} className="mt-5 w-full h-12 bg-orange hover:bg-orange/90 text-white font-semibold">
          <Lock className="w-4 h-4 mr-2" />
          Request Contact — Protected by StayWise
        </Button>
        <Button onClick={() => setVisitOpen(true)} variant="outline"
          className="mt-2 w-full h-11 border-indigo/30 text-indigo hover:bg-indigo/10 font-semibold">
          <ShieldCheck className="w-4 h-4 mr-2" />
          Request a Visit First
        </Button>
        <p className="mt-2 text-[11px] text-muted-foreground leading-snug">
          Want to see the place before booking? Visits are arranged through the StayWise admin so the address stays private until a verified slot is set — protects you from fake listings and unsafe walk-ins.
        </p>
        <div className="mt-4">
          <WishlistButton listingId={listing.id} />
        </div>
      </div>
      <DealIdModal open={modalOpen} onOpenChange={setModalOpen} listingId={listing.id} />
      <DealIdModal open={visitOpen} onOpenChange={setVisitOpen} listingId={listing.id} intent="visit" />
    </aside>
  );
}

function WishlistButton({ listingId }: { listingId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toggle = useServerFn(toggleWishlist);
  const check = useServerFn(isInWishlist);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { setSaved(false); return; }
    check({ data: { listing_id: listingId } }).then((r) => setSaved(r.saved)).catch(() => {});
  }, [user, listingId]);

  const onClick = async () => {
    if (!user) { navigate({ to: "/auth" }); return; }
    setLoading(true);
    try {
      const res = await toggle({ data: { listing_id: listingId } });
      setSaved(res.saved);
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed");
    } finally { setLoading(false); }
  };

  return (
    <button onClick={onClick} disabled={loading}
      className={`w-full flex items-center justify-center gap-2 rounded-lg ring-1 px-4 py-2.5 text-sm font-medium transition ${
        saved ? "bg-orange/10 ring-orange/30 text-orange" : "ring-border text-navy hover:bg-background"
      }`}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className={`w-4 h-4 ${saved ? "fill-orange" : "text-indigo"}`} />}
      {saved ? "Saved to Wishlist" : "Save to Wishlist"}
    </button>
  );
}

export function NotFoundView({ backTo, backLabel }: { backTo: string; backLabel: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-orange/10 flex items-center justify-center">
        <Home className="w-7 h-7 text-orange" />
      </div>
      <h1 className="mt-5 text-2xl font-semibold text-navy">Listing not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This property may have been removed, or is awaiting verification.
      </p>
      <Link to={backTo} className="inline-flex mt-6">
        <Button className="bg-indigo hover:bg-indigo/90 text-white">{backLabel}</Button>
      </Link>
    </div>
  );
}
