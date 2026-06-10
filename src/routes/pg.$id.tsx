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
} from "@/components/staywise/DetailParts";
import { getListing } from "@/lib/listings.functions";
import { DealTracker } from "@/components/staywise/DealTracker";
import type { Listing } from "@/lib/types";

export const Route = createFileRoute("/pg/$id")({
  head: () => ({
    meta: [
      { title: "PG Details — StayWise Jaipur" },
      { name: "description", content: "Verified PG listing in Jaipur on StayWise." },
    ],
  }),
  component: PgDetail,
});

function PgDetail() {
  const { id } = Route.useParams();
  const fetchListing = useServerFn(getListing);
  const { data, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => fetchListing({ data: { id } }),
  });

  if (isLoading) {
    return (
      <Shell>
        <div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading…</div>
      </Shell>
    );
  }
  if (!data || data.kind !== "pg") return <Shell><NotFoundView backTo="/search" backLabel="Browse PGs" /></Shell>;
  return <PgDetailView listing={data as unknown as Listing} />;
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

function PgDetailView({ listing }: { listing: Listing }) {
  const rooms = listing.room_types ?? [];
  const startingPrice = rooms
    .map((r) => r.rentPerMonth).filter((n): n is number => typeof n === "number")
    .sort((a, b) => a - b)[0] ?? listing.starting_price ?? undefined;
  const totalSeats = rooms.map((r) => r.seatsAvailable).filter((n): n is number => typeof n === "number").reduce((a, b) => a + b, 0);
  const amenities = listing.amenities ?? [];
  const included = listing.included ?? [];

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Breadcrumb items={[
          { label: "Home", to: "/" },
          { label: "PGs", to: "/search" },
          ...(listing.locality ? [{ label: listing.locality }] : []),
          ...(listing.name ? [{ label: listing.name }] : []),
        ]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6 min-w-0">
            <PhotosBlock listing={listing} />
            <OverviewBlock listing={listing} kindLabel="PG" kindToneClass="bg-indigo/10 text-indigo" />
            <DealTracker listingId={listing.id} />
            {rooms.length > 0 && (
              <Section title="Room Types & Pricing">
                <div className="space-y-3">
                  {rooms.map((r, i) => (
                    <div key={i} className="rounded-xl bg-background p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      {r.type && <div><div className="text-xs text-muted-foreground">Type</div><div className="font-semibold text-navy">{r.type}</div></div>}
                      {r.occupancy && <div><div className="text-xs text-muted-foreground">Occupancy</div><div className="font-semibold text-navy">{r.occupancy}</div></div>}
                      {r.rentPerMonth != null && <div><div className="text-xs text-muted-foreground">Rent</div><div className="font-semibold text-navy">₹{r.rentPerMonth.toLocaleString("en-IN")}</div></div>}
                      {r.deposit != null && <div><div className="text-xs text-muted-foreground">Deposit</div><div className="font-semibold text-navy">₹{r.deposit.toLocaleString("en-IN")}</div></div>}
                    </div>
                  ))}
                </div>
              </Section>
            )}
            {included.length > 0 && (
              <Section title="Included in Rent">
                <div className="flex flex-wrap gap-2">
                  {included.map((o) => (
                    <span key={o} className="rounded-full bg-mint/10 text-mint px-3 py-1.5 text-sm font-medium ring-1 ring-mint/20">✓ {o}</span>
                  ))}
                </div>
              </Section>
            )}
            {amenities.length > 0 && (
              <Section title="Amenities">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {amenities.map((a) => (
                    <div key={a} className="rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy capitalize">{a}</div>
                  ))}
                </div>
              </Section>
            )}
          </div>
          <Sidebar listing={listing} startingPrice={startingPrice} seatsText={totalSeats > 0 ? `${totalSeats} seat${totalSeats === 1 ? "" : "s"} available` : undefined} />
        </div>
      </div>
    </Shell>
  );
}
