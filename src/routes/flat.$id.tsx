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
  OccupancyPricingTable, AgreementBlock, BhkPricingBlock,
} from "@/components/staywise/DetailParts";
import { getListing } from "@/lib/listings.functions";
import { DealTracker } from "@/components/staywise/DealTracker";
import type { Listing } from "@/lib/types";

export const Route = createFileRoute("/flat/$id")({
  head: () => ({
    meta: [
      { title: "Flat Details — StayWise Jaipur" },
      { name: "description", content: "Independent flat for rent in Jaipur on StayWise." },
    ],
  }),
  component: FlatDetail,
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

function FlatDetail() {
  const { id } = Route.useParams();
  const fetchListing = useServerFn(getListing);
  const { data, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => fetchListing({ data: { id } }),
  });
  if (isLoading) return <Shell><div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading…</div></Shell>;
  if (!data || (data.kind !== "flat" && data.kind !== "room")) return <Shell><NotFoundView backTo="/search" backLabel="Browse Flats" /></Shell>;
  return <View listing={data as unknown as Listing} />;
}

function View({ listing }: { listing: Listing }) {
  const f = listing.flat;
  const included = listing.included ?? [];
  const amenities = listing.amenities ?? [];
  const price = f?.rentPerMonth ?? listing.starting_price ?? undefined;

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Breadcrumb items={[
          { label: "Home", to: "/" },
          { label: "Flat", to: "/search" },
          ...(listing.locality ? [{ label: listing.locality }] : []),
          ...(listing.name ? [{ label: listing.name }] : []),
        ]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6 min-w-0">
            <PhotosBlock listing={listing} />
            <OverviewBlock listing={listing} kindLabel="Flat" kindToneClass="bg-orange/10 text-orange" />
            <DealTracker listingId={listing.id} />

            {f && (
              <Section title="Flat Details">
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  {f.bhk && <Field label="BHK" value={f.bhk} />}
                  {f.floorNumber != null && <Field label="Floor" value={f.totalFloors != null ? `${f.floorNumber} of ${f.totalFloors}` : String(f.floorNumber)} />}
                  {f.lift != null && <Field label="Lift" value={f.lift ? "Yes" : "No"} />}
                  {f.facing && <Field label="Facing" value={f.facing} />}
                  {f.balcony != null && <Field label="Balcony" value={f.balcony ? "Yes" : "No"} />}
                  {f.carpetArea != null && <Field label="Carpet area" value={`${f.carpetArea} sq ft`} />}
                  {f.furnishing && <Field label="Furnishing" value={f.furnishing} />}
                  {f.deposit != null && <Field label="Deposit" value={`₹${f.deposit.toLocaleString("en-IN")}`} />}
                </dl>
              </Section>
            )}
            {f?.bhkPricing && f.bhkPricing.length > 0 && (
              <Section title="Rent by BHK & Occupancy">
                <BhkPricingBlock bhkPricing={f.bhkPricing} />
              </Section>
            )}
            {(!f?.bhkPricing || f.bhkPricing.length === 0) && f?.pricingTiers && f.pricingTiers.length > 0 && (
              <Section title="Pricing by Occupancy">
                <OccupancyPricingTable tiers={f.pricingTiers} />
              </Section>
            )}

            {listing.rules && (
              <Section title="Agreement & Important Info">
                <AgreementBlock rules={listing.rules} />
              </Section>
            )}


            {included.length > 0 && (
              <Section title="Included in Rent">
                <div className="flex flex-wrap gap-2">
                  {included.map((o) => <span key={o} className="rounded-full bg-mint/10 text-mint px-3 py-1.5 text-sm font-medium ring-1 ring-mint/20">✓ {o}</span>)}
                </div>
              </Section>
            )}
            {amenities.length > 0 && (
              <Section title="Amenities">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {amenities.map((a) => <div key={a} className="rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy capitalize">{a}</div>)}
                </div>
              </Section>
            )}
          </div>
          <Sidebar listing={listing} startingPrice={price} seatsText={f?.available != null ? (f.available ? "Currently available" : "Not available") : undefined} />
        </div>
      </div>
    </Shell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-navy font-medium">{value}</dd>
    </div>
  );
}
