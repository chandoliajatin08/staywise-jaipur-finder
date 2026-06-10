import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { DealIdModal } from "./DealIdModal";
import {
  MapPin, Home, Handshake, Video, Calendar, Heart, Flag, Lock, ExternalLink,
} from "lucide-react";
import type { Listing } from "@/lib/listings";

export function ListedByStrip({ listing }: { listing: Listing }) {
  const lb = listing.listedBy;
  if (!lb) return null;
  const isOwner = lb.kind === "owner";
  return (
    <div className={`rounded-xl p-4 ring-1 ${isOwner ? "bg-mint/10 ring-mint/30" : "bg-indigo/10 ring-indigo/30"}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isOwner ? "bg-mint text-white" : "bg-indigo text-white"}`}>
          {isOwner ? <Home className="w-5 h-5" /> : <Handshake className="w-5 h-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wider {isOwner ? 'text-mint' : 'text-indigo'}">
            <span className={isOwner ? "text-mint" : "text-indigo"}>
              {isOwner ? "Owner" : "Broker"}
            </span>
          </div>
          {lb.name && <div className="text-base font-semibold text-navy">{lb.name}</div>}
          {!isOwner && lb.agency && <div className="text-sm text-muted-foreground">{lb.agency}</div>}
          {!isOwner && (
            <div className="text-xs text-muted-foreground mt-0.5">
              {lb.rera ? `RERA: ${lb.rera}` : "No RERA provided"}
            </div>
          )}
          {isOwner && lb.ownerLivesHere && (
            <div className="text-xs text-navy/70 mt-0.5 font-medium">Owner lives here</div>
          )}
          {lb.memberSince && (
            <div className="text-xs text-muted-foreground mt-1">
              Member since {new Date(lb.memberSince).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PhotosBlock({ listing }: { listing: Listing }) {
  const photos = listing.photos ?? [];
  if (photos.length === 0) return null;
  const [hero, ...rest] = photos;
  const visibleRest = rest.slice(0, 4);
  const extra = photos.length - 5;
  return (
    <div>
      <div className="rounded-2xl overflow-hidden ring-1 ring-border bg-white">
        <img src={hero} alt={listing.name ?? "Listing photo"} className="w-full h-[280px] sm:h-[400px] object-cover" />
      </div>
      {visibleRest.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {visibleRest.map((p, i) => (
            <div key={i} className="relative rounded-xl overflow-hidden ring-1 ring-border bg-white">
              <img src={p} alt="" className="w-full h-32 sm:h-40 object-cover" />
              {i === visibleRest.length - 1 && extra > 0 && (
                <button className="absolute inset-0 bg-navy/60 text-white font-semibold flex items-center justify-center">
                  View all {photos.length} photos
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        {listing.photosUploadedAt && (
          <span>Photos uploaded on {new Date(listing.photosUploadedAt).toLocaleDateString("en-IN")}</span>
        )}
        {listing.videoUrl && (
          <a href={listing.videoUrl} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-3 py-1 font-medium">
            <Video className="w-3.5 h-3.5" /> Watch Video Tour
          </a>
        )}
      </div>
    </div>
  );
}

export function OverviewBlock({ listing, kindLabel, kindToneClass }: {
  listing: Listing; kindLabel: string; kindToneClass: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 flex-wrap">
        {listing.name && (
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">{listing.name}</h1>
        )}
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${kindToneClass}`}>
          {kindLabel}
        </span>
      </div>
      {(listing.address || listing.locality) && (
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 mt-0.5 text-indigo flex-shrink-0" />
          <div>
            {[listing.address, listing.locality, "Jaipur"].filter(Boolean).join(", ")}
            {listing.mapsUrl && (
              <a href={listing.mapsUrl} target="_blank" rel="noreferrer"
                className="ml-2 inline-flex items-center gap-1 text-indigo hover:underline">
                View on Maps <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}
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

export function Sidebar({ listing, startingPrice, seatsText }: {
  listing: Listing;
  startingPrice?: number;
  seatsText?: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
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
        <Button
          onClick={() => setModalOpen(true)}
          className="mt-5 w-full h-12 bg-orange hover:bg-orange/90 text-white font-semibold"
        >
          <Lock className="w-4 h-4 mr-2" />
          Request Contact — Protected by StayWise
        </Button>
        <div className="mt-4 space-y-2">
          <button className="w-full flex items-center gap-2 rounded-lg ring-1 ring-border px-4 py-2.5 text-sm font-medium text-navy hover:bg-background">
            <Calendar className="w-4 h-4 text-indigo" /> Schedule a Visit
          </button>
          <button className="w-full flex items-center gap-2 rounded-lg ring-1 ring-border px-4 py-2.5 text-sm font-medium text-navy hover:bg-background">
            <Heart className="w-4 h-4 text-indigo" /> Save to Wishlist
          </button>
        </div>
        <div className="mt-4 text-center">
          <button className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
            <Flag className="w-3 h-3" /> Report this Listing
          </button>
        </div>
      </div>
      <DealIdModal open={modalOpen} onOpenChange={setModalOpen} />
      {/* Suppress unused param */}
      <span className="hidden">{listing.id}</span>
    </aside>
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
        This property may have been removed, or no listing has been uploaded for this link yet.
      </p>
      <Link to={backTo} className="inline-flex mt-6">
        <Button className="bg-indigo hover:bg-indigo/90 text-white">{backLabel}</Button>
      </Link>
    </div>
  );
}
