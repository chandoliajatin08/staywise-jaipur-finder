import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Breadcrumb } from "@/components/staywise/Breadcrumb";
import {
  PhotosBlock, OverviewBlock, Section, Sidebar, NotFoundView,
} from "@/components/staywise/DetailParts";
import { getListing, type Listing } from "@/lib/listings";

export const Route = createFileRoute("/flat/$id")({
  head: () => ({
    meta: [
      { title: "Flat Details — StayWise Jaipur" },
      { name: "description", content: "Flat details on StayWise — independent flat in Jaipur." },
    ],
  }),
  component: FlatDetail,
});

const FLAT_INCLUDED = [
  { v: "wifi", label: "WiFi" },
  { v: "water", label: "Water" },
  { v: "electricity", label: "Electricity" },
  { v: "parking", label: "Parking" },
];

const FLAT_AMENITY_GRID = [
  { v: "wifi", label: "WiFi", icon: "📶" },
  { v: "ac", label: "AC", icon: "❄️" },
  { v: "geyser", label: "Geyser", icon: "🚿" },
  { v: "parking", label: "Parking", icon: "🅿️" },
  { v: "cctv", label: "CCTV", icon: "📷" },
  { v: "power", label: "Power Backup", icon: "⚡" },
  { v: "gym", label: "Gym", icon: "🏋️" },
  { v: "lift", label: "Lift", icon: "🛗" },
  { v: "ro", label: "RO Water", icon: "💧" },
  { v: "modular", label: "Modular Kitchen", icon: "🍳" },
  { v: "balcony", label: "Balcony", icon: "🌿" },
];

function FlatDetail() {
  const { id } = Route.useParams();
  const listing = getListing(id);

  if (!listing || listing.kind !== "flat") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <NotFoundView backTo="/search" backLabel="Browse Flats" />
        </main>
        <Footer />
        <WhatsAppFab />
      </div>
    );
  }

  return <View listing={listing} />;
}

function View({ listing }: { listing: Listing }) {
  const f = listing.flat;
  const hasFlatDetails = !!(f && (
    f.bhk || f.floorNumber != null || f.totalFloors != null ||
    f.lift != null || f.facing || f.balcony != null ||
    f.carpetArea != null || f.furnishing
  ));

  const included = FLAT_INCLUDED.filter((o) => listing.included?.includes(o.v));
  const amenities = FLAT_AMENITY_GRID.filter((a) => listing.amenities?.includes(a.v));

  const r = listing.rules;
  const hasRules = !!(r && (
    r.petsAllowed != null || r.guestsOvernight != null ||
    r.parkingType || r.powerBackupHours || r.societyRules
  ));

  const ag = listing.agreement;
  const hasAgreement = !!(ag && (ag.minimumStay || ag.noticePeriod || ag.type || ag.depositRefundTimeline));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
          <Breadcrumb
            items={[
              { label: "Home", to: "/" },
              { label: "Flat", to: "/search" },
              ...(listing.locality ? [{ label: listing.locality }] : []),
              ...(listing.name ? [{ label: listing.name }] : []),
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6 min-w-0">
              <PhotosBlock listing={listing} />
              <OverviewBlock
                listing={listing}
                kindLabel="Flat"
                kindToneClass="bg-orange/10 text-orange"
              />

              {hasFlatDetails && (
                <Section title="Flat Details">
                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                    {f!.bhk && <Field label="BHK" value={f!.bhk} />}
                    {f!.floorNumber != null && (
                      <Field
                        label="Floor"
                        value={f!.totalFloors != null ? `${f!.floorNumber} of ${f!.totalFloors}` : String(f!.floorNumber)}
                      />
                    )}
                    {f!.lift != null && <Field label="Lift" value={f!.lift ? "Yes" : "No"} />}
                    {f!.facing && <Field label="Facing" value={f!.facing} />}
                    {f!.balcony != null && <Field label="Balcony" value={f!.balcony ? "Yes" : "No"} />}
                    {f!.carpetArea != null && <Field label="Carpet area" value={`${f!.carpetArea} sq ft`} />}
                    {f!.furnishing && <Field label="Furnishing" value={f!.furnishing} />}
                  </dl>
                </Section>
              )}

              {(f?.rentPerMonth != null || f?.deposit != null || included.length > 0 || (listing.extraCharges?.length ?? 0) > 0) && (
                <Section title="Pricing">
                  <div className="grid sm:grid-cols-2 gap-4">
                    {f?.rentPerMonth != null && (
                      <div className="rounded-xl bg-background p-4">
                        <div className="text-xs text-muted-foreground">Rent / month</div>
                        <div className="mt-1 text-2xl font-bold text-navy">₹{f.rentPerMonth.toLocaleString("en-IN")}</div>
                      </div>
                    )}
                    {f?.deposit != null && (
                      <div className="rounded-xl bg-background p-4">
                        <div className="text-xs text-muted-foreground">Security deposit</div>
                        <div className="mt-1 text-2xl font-bold text-navy">₹{f.deposit.toLocaleString("en-IN")}</div>
                      </div>
                    )}
                  </div>
                  {included.length > 0 && (
                    <div className="mt-4">
                      <div className="text-sm font-medium text-navy mb-2">Included in rent</div>
                      <div className="flex flex-wrap gap-2">
                        {included.map((o) => (
                          <span key={o.v} className="inline-flex items-center gap-1.5 rounded-full bg-mint/10 text-mint px-3 py-1.5 text-sm font-medium ring-1 ring-mint/20">
                            ✓ {o.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {(listing.extraCharges?.length ?? 0) > 0 && (
                    <div className="mt-4">
                      <div className="text-sm font-medium text-navy mb-2">Extra charges</div>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {listing.extraCharges!.map((c, i) => <li key={i}>• {c}</li>)}
                      </ul>
                    </div>
                  )}
                </Section>
              )}

              {hasAgreement && (
                <Section title="Agreement Info">
                  <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                    {ag!.minimumStay && <Field label="Minimum stay" value={ag!.minimumStay} />}
                    {ag!.noticePeriod && <Field label="Notice period" value={ag!.noticePeriod} />}
                    {ag!.type && <Field label="Agreement type" value={ag!.type} />}
                    {ag!.depositRefundTimeline && <Field label="Deposit refund" value={ag!.depositRefundTimeline} />}
                  </dl>
                </Section>
              )}

              {hasRules && (
                <Section title="Society & Building Rules">
                  <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                    {r!.petsAllowed != null && <li>🐾 Pets: <span className="text-navy font-medium">{r!.petsAllowed ? "Allowed" : "Not allowed"}</span></li>}
                    {r!.guestsOvernight != null && <li>👥 Overnight guests: <span className="text-navy font-medium">{r!.guestsOvernight ? "Yes" : "No"}</span></li>}
                    {r!.parkingType && <li>🅿️ Parking: <span className="text-navy font-medium">{r!.parkingType}</span></li>}
                    {r!.powerBackupHours && <li>⚡ Power backup: <span className="text-navy font-medium">{r!.powerBackupHours}</span></li>}
                    {r!.societyRules && <li className="sm:col-span-2 text-muted-foreground">{r!.societyRules}</li>}
                  </ul>
                </Section>
              )}

              {amenities.length > 0 && (
                <Section title="Amenities">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {amenities.map((a) => (
                      <div key={a.v} className="flex items-center gap-2 rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy">
                        <span className="text-base">{a.icon}</span> {a.label}
                      </div>
                    ))}
                  </div>
                </Section>
              )}
            </div>

            <Sidebar
              listing={listing}
              startingPrice={f?.rentPerMonth}
              seatsText={f?.available != null ? (f.available ? "Currently available" : "Currently not available") : undefined}
            />
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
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
