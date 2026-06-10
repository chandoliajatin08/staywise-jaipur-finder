import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Breadcrumb } from "@/components/staywise/Breadcrumb";
import {
  PhotosBlock, OverviewBlock, Section, Sidebar, NotFoundView,
} from "@/components/staywise/DetailParts";
import { getListing, type Listing } from "@/lib/listings";

export const Route = createFileRoute("/owners-house/$id")({
  head: () => ({
    meta: [
      { title: "Owner's House — StayWise Jaipur" },
      { name: "description", content: "Owner's House listing — live with the owner in Jaipur." },
    ],
  }),
  component: OwnersHouseDetail,
});

const SPACE_OPTIONS = [
  { v: "private-room", label: "Private Room", icon: "🚪" },
  { v: "furnished-room", label: "Furnished Room", icon: "🛋" },
  { v: "kitchen-access", label: "Room with Kitchen Access", icon: "🍳" },
  { v: "portion", label: "Portion of House", icon: "🏠" },
  { v: "attached-bath", label: "Attached Bathroom", icon: "🛁" },
  { v: "shared-bath", label: "Shared Bathroom", icon: "🤝" },
];

const OH_AMENITY_GRID = [
  { v: "wifi", label: "WiFi", icon: "📶" },
  { v: "geyser", label: "Geyser", icon: "🚿" },
  { v: "ac", label: "AC", icon: "❄️" },
  { v: "parking", label: "Parking", icon: "🅿️" },
  { v: "cctv", label: "CCTV", icon: "📷" },
  { v: "power", label: "Power Backup", icon: "⚡" },
  { v: "ro", label: "RO Water", icon: "💧" },
  { v: "kitchen", label: "Kitchen Access", icon: "🍳" },
  { v: "laundry", label: "Laundry Access", icon: "🧺" },
  { v: "tv", label: "TV in Room", icon: "📺" },
];

function OwnersHouseDetail() {
  const { id } = Route.useParams();
  const listing = getListing(id);

  if (!listing || listing.kind !== "owners-house") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <NotFoundView backTo="/search" backLabel="Browse Owner's Houses" />
        </main>
        <Footer />
        <WhatsAppFab />
      </div>
    );
  }

  return <View listing={listing} />;
}

function View({ listing }: { listing: Listing }) {
  // Force owner-only display
  const safeListing: Listing = {
    ...listing,
    listedBy: listing.listedBy
      ? { ...listing.listedBy, kind: "owner", ownerLivesHere: true }
      : { kind: "owner", ownerLivesHere: true },
  };

  const startingPrice = safeListing.ownerSpaces
    ?.map((s) => s.rentPerMonth)
    .filter((n): n is number => typeof n === "number")
    .sort((a, b) => a - b)[0];

  const hasDeposit = safeListing.ownerSpaces?.some((s) => typeof s.deposit === "number");
  const hasAvailable = safeListing.ownerSpaces?.some((s) => typeof s.available === "boolean");

  const spaceOptions = SPACE_OPTIONS.filter((o) => safeListing.availableSpaces?.includes(o.v));
  const amenities = OH_AMENITY_GRID.filter((a) => safeListing.amenities?.includes(a.v));

  const r = safeListing.rules;
  const hasRules = !!(r && (
    r.gateClosing || r.visitorsAllowed != null || r.smokingAllowed != null ||
    r.alcoholAllowed != null || r.petsAllowed != null || r.familyNote ||
    r.kitchenSharing || (r.custom && r.custom.length)
  ));

  const ag = safeListing.agreement;
  const hasAgreement = !!(ag && (ag.minimumStay || ag.noticePeriod || ag.type || ag.depositRefundTimeline));

  const food = safeListing.food;
  const showFood = food?.mealsProvided;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
          <Breadcrumb
            items={[
              { label: "Home", to: "/" },
              { label: "Owner's House", to: "/search" },
              ...(safeListing.locality ? [{ label: safeListing.locality }] : []),
              ...(safeListing.name ? [{ label: safeListing.name }] : []),
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6 min-w-0">
              <PhotosBlock listing={safeListing} />
              <OverviewBlock
                listing={safeListing}
                kindLabel="Owner's House"
                kindToneClass="bg-mint/10 text-mint"
              />

              {spaceOptions.length > 0 && (
                <Section title="What is Available to Rent">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {spaceOptions.map((s) => (
                      <div key={s.v} className="flex items-center gap-2 rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy">
                        <span className="text-base">{s.icon}</span> {s.label}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {safeListing.ownerSpaces && safeListing.ownerSpaces.length > 0 && (
                <Section title="Spaces Offered">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-muted-foreground border-b border-border">
                          <th className="py-2 pr-4 font-medium">Space</th>
                          <th className="py-2 pr-4 font-medium">Rent/month</th>
                          {hasDeposit && <th className="py-2 pr-4 font-medium">Deposit</th>}
                          {hasAvailable && <th className="py-2 font-medium">Available</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {safeListing.ownerSpaces.map((s, i) => (
                          <tr key={i} className="border-b border-border last:border-0">
                            <td className="py-3 pr-4 text-navy">{s.spaceType ?? "—"}</td>
                            <td className="py-3 pr-4 font-medium text-navy">
                              {s.rentPerMonth != null ? `₹${s.rentPerMonth.toLocaleString("en-IN")}` : "—"}
                            </td>
                            {hasDeposit && (
                              <td className="py-3 pr-4">
                                {s.deposit != null ? `₹${s.deposit.toLocaleString("en-IN")}` : "—"}
                              </td>
                            )}
                            {hasAvailable && (
                              <td className="py-3">
                                {s.available == null ? "—" : s.available ? (
                                  <span className="text-mint font-medium">Yes</span>
                                ) : (
                                  <span className="text-muted-foreground">No</span>
                                )}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Section>
              )}

              {hasRules && (
                <Section title="House Rules">
                  <p className="text-xs text-muted-foreground mb-4">
                    Owner lives here — please respect the household.
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                    {r!.gateClosing && <li>🕙 Entry timing: <span className="text-navy font-medium">{r!.gateClosing}</span></li>}
                    {r!.visitorsAllowed != null && <li>👥 Visitors: <span className="text-navy font-medium">{r!.visitorsAllowed ? "Allowed" : "Not allowed"}</span></li>}
                    {r!.smokingAllowed != null && <li>🚭 Smoking: <span className="text-navy font-medium">{r!.smokingAllowed ? "Allowed" : "Not allowed"}</span></li>}
                    {r!.alcoholAllowed != null && <li>🍺 Alcohol: <span className="text-navy font-medium">{r!.alcoholAllowed ? "Allowed" : "Not allowed"}</span></li>}
                    {r!.petsAllowed != null && <li>🐾 Pets: <span className="text-navy font-medium">{r!.petsAllowed ? "Allowed" : "Not allowed"}</span></li>}
                    {r!.familyNote && <li className="sm:col-span-2">👨‍👩‍👧 {r!.familyNote}</li>}
                    {r!.kitchenSharing && <li className="sm:col-span-2">🥗 Kitchen: {r!.kitchenSharing}</li>}
                    {r!.custom?.map((c, i) => <li key={i} className="sm:col-span-2">• {c}</li>)}
                  </ul>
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

              {showFood && (
                <Section title="Meals">
                  <div className="space-y-3 text-sm">
                    {(food!.meals?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {food!.meals!.map((m) => (
                          <span key={m} className="inline-flex items-center rounded-full bg-orange/10 text-orange px-3 py-1 text-xs font-medium capitalize">
                            {m}
                          </span>
                        ))}
                      </div>
                    )}
                    {food!.mealType && (
                      <div><span className="text-muted-foreground">Meal type: </span>
                        <span className="text-navy font-medium capitalize">{food!.mealType}</span>
                      </div>
                    )}
                    {food!.notes && <p className="text-muted-foreground">{food!.notes}</p>}
                  </div>
                </Section>
              )}
            </div>

            <Sidebar listing={safeListing} startingPrice={startingPrice} />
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
