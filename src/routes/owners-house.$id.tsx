import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Breadcrumb } from "@/components/staywise/Breadcrumb";
import {
  PhotosBlock, OverviewBlock, Section, Sidebar, NotFoundView,
  BhkPricingBlock, AgreementBlock,
} from "@/components/staywise/DetailParts";
import { getListing } from "@/lib/listings.functions";
import { DealTracker } from "@/components/staywise/DealTracker";
import type { Listing } from "@/lib/types";

export const Route = createFileRoute("/owners-house/$id")({
  head: () => ({
    meta: [
      { title: "Owner's House — StayWise Jaipur" },
      { name: "description", content: "Owner-managed accommodation in Jaipur on StayWise." },
    ],
  }),
  component: OwnersHouseDetail,
});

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

function OwnersHouseDetail() {
  const { id } = Route.useParams();
  const fetchListing = useServerFn(getListing);
  const { data, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => fetchListing({ data: { id } }),
  });
  if (isLoading) return <Shell><div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading…</div></Shell>;
  if (!data || data.kind !== "owners-house") return <Shell><NotFoundView backTo="/search" backLabel="Browse" /></Shell>;
  const listing = data as unknown as Listing;
  const spaces = listing.owner_spaces ?? [];
  const startingPrice = spaces.map((s) => s.rentPerMonth).filter((n): n is number => typeof n === "number").sort((a, b) => a - b)[0] ?? listing.starting_price ?? undefined;

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Breadcrumb items={[
          { label: "Home", to: "/" },
          { label: "Owner's House", to: "/search" },
          ...(listing.locality ? [{ label: listing.locality }] : []),
          ...(listing.name ? [{ label: listing.name }] : []),
        ]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6 min-w-0">
            <PhotosBlock listing={listing} />
            <OverviewBlock listing={listing} kindLabel="Owner's House" kindToneClass="bg-mint/10 text-mint" />
            <DealTracker listingId={listing.id} />
            {spaces.length > 0 && (
              <Section title="Available Spaces">
                <div className="space-y-3">
                  {spaces.map((s, i) => (
                    <div key={i} className="rounded-xl bg-background p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      {s.spaceType && <div><div className="text-xs text-muted-foreground">Space</div><div className="font-semibold text-navy">{s.spaceType}</div></div>}
                      {s.rentPerMonth != null && <div><div className="text-xs text-muted-foreground">Rent</div><div className="font-semibold text-navy">₹{s.rentPerMonth.toLocaleString("en-IN")}</div></div>}
                      {s.deposit != null && <div><div className="text-xs text-muted-foreground">Deposit</div><div className="font-semibold text-navy">₹{s.deposit.toLocaleString("en-IN")}</div></div>}
                      {s.available != null && <div><div className="text-xs text-muted-foreground">Available</div><div className="font-semibold text-navy">{s.available ? "Yes" : "No"}</div></div>}
                    </div>
                  ))}
                </div>
              </Section>
            )}
            {listing.flat?.bhkPricing && listing.flat.bhkPricing.length > 0 && (
              <Section title="Rent by BHK & Occupancy">
                <BhkPricingBlock bhkPricing={listing.flat.bhkPricing} />
              </Section>
            )}
            {(listing.amenities ?? []).length > 0 && (
              <Section title="Amenities">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {listing.amenities!.map((a) => <div key={a} className="rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy capitalize">{a}</div>)}
                </div>
              </Section>
            )}
            {listing.rules && (
              <Section title="Agreement & Important Info">
                <AgreementBlock rules={listing.rules} />
              </Section>
            )}
          </div>
          <Sidebar listing={listing} startingPrice={startingPrice} />
        </div>
      </div>
    </Shell>
  );
}
