import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Breadcrumb } from "@/components/staywise/Breadcrumb";
import {
  PhotosBlock, OverviewBlock, Section, Sidebar, NotFoundView,
} from "@/components/staywise/DetailParts";
import { getListing, type Listing } from "@/lib/listings";

export const Route = createFileRoute("/pg/$id")({
  head: () => ({
    meta: [
      { title: "PG Details — StayWise Jaipur" },
      { name: "description", content: "PG details on StayWise — verified listing in Jaipur." },
    ],
  }),
  component: PgDetail,
});

const PG_AMENITY_GRID = [
  { v: "wifi", label: "WiFi", icon: "📶" },
  { v: "ac", label: "AC", icon: "❄️" },
  { v: "geyser", label: "Geyser", icon: "🚿" },
  { v: "laundry", label: "Laundry", icon: "👕" },
  { v: "parking", label: "Parking", icon: "🅿️" },
  { v: "cctv", label: "CCTV", icon: "📷" },
  { v: "power", label: "Power Backup", icon: "⚡" },
  { v: "ro", label: "RO Water", icon: "💧" },
  { v: "study", label: "Study Table", icon: "📚" },
  { v: "attachedBath", label: "Attached Bathroom", icon: "🚪" },
  { v: "bedding", label: "Bedding", icon: "🛏" },
  { v: "meals", label: "Meals", icon: "🍽" },
];

const INCLUDED_OPTIONS = [
  { v: "wifi", label: "WiFi" },
  { v: "water", label: "Water" },
  { v: "electricity", label: "Electricity" },
  { v: "meals", label: "Meals" },
  { v: "cleaning", label: "Cleaning" },
  { v: "bedding", label: "Bedding" },
];

function PgDetail() {
  const { id } = Route.useParams();
  const listing = getListing(id);

  if (!listing || listing.kind !== "pg") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <NotFoundView backTo="/search" backLabel="Browse PGs" />
        </main>
        <Footer />
        <WhatsAppFab />
      </div>
    );
  }

  return <PgDetailView listing={listing} />;
}

function PgDetailView({ listing }: { listing: Listing }) {
  const startingPrice = listing.roomTypes
    ?.map((r) => r.rentPerMonth)
    .filter((n): n is number => typeof n === "number")
    .sort((a, b) => a - b)[0];

  const hasDeposit = listing.roomTypes?.some((r) => typeof r.deposit === "number");
  const includedSelected = INCLUDED_OPTIONS.filter((o) => listing.included?.includes(o.v));
  const amenitiesSelected = PG_AMENITY_GRID.filter((a) => listing.amenities?.includes(a.v));

  const rules = listing.rules;
  const hasRules = !!(rules && (
    rules.gateClosing || rules.noticePeriod || rules.agreementDuration ||
    rules.noSmoking || rules.vegOnly || (rules.custom && rules.custom.length)
  ));

  const ag = listing.agreement;
  const hasAgreement = !!(ag && (ag.minimumStay || ag.noticePeriod || ag.type || ag.depositRefundTimeline));

  const food = listing.food;
  const showFood = listing.included?.includes("meals") && food?.mealsProvided;

  const totalSeats = listing.roomTypes
    ?.map((r) => r.seatsAvailable)
    .filter((n): n is number => typeof n === "number")
    .reduce((a, b) => a + b, 0);
  const seatsText = totalSeats != null
    ? `${totalSeats} seat${totalSeats === 1 ? "" : "s"} available`
    : "Contact for availability";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
          <Breadcrumb
            items={[
              { label: "Home", to: "/" },
              { label: "PG", to: "/search" },
              ...(listing.locality ? [{ label: listing.locality }] : []),
              ...(listing.name ? [{ label: listing.name }] : []),
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6 min-w-0">
              <PhotosBlock listing={listing} />
              <OverviewBlock
                listing={listing}
                kindLabel="PG"
                kindToneClass="bg-indigo/10 text-indigo"
              />

              {listing.roomTypes && listing.roomTypes.length > 0 && (
                <Section title="Room Types & Pricing">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-muted-foreground border-b border-border">
                          <th className="py-2 pr-4 font-medium">Room Type</th>
                          <th className="py-2 pr-4 font-medium">Occupancy</th>
                          <th className="py-2 pr-4 font-medium">Rent/month</th>
                          {hasDeposit && <th className="py-2 pr-4 font-medium">Deposit</th>}
                          <th className="py-2 font-medium">Seats</th>
                        </tr>
                      </thead>
                      <tbody>
                        {listing.roomTypes.map((r, i) => (
                          <tr key={i} className="border-b border-border last:border-0">
                            <td className="py-3 pr-4 text-navy">{r.type ?? "—"}</td>
                            <td className="py-3 pr-4">{r.occupancy ?? "—"}</td>
                            <td className="py-3 pr-4 font-medium text-navy">
                              {r.rentPerMonth != null ? `₹${r.rentPerMonth.toLocaleString("en-IN")}` : "—"}
                            </td>
                            {hasDeposit && (
                              <td className="py-3 pr-4">
                                {r.deposit != null ? `₹${r.deposit.toLocaleString("en-IN")}` : "—"}
                              </td>
                            )}
                            <td className="py-3">
                              {r.seatsAvailable != null ? r.seatsAvailable : "Contact for availability"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Section>
              )}

              {(includedSelected.length > 0 || (listing.extraCharges?.length ?? 0) > 0) && (
                <Section title="What is Included">
                  {includedSelected.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {includedSelected.map((o) => (
                        <span key={o.v} className="inline-flex items-center gap-1.5 rounded-full bg-mint/10 text-mint px-3 py-1.5 text-sm font-medium ring-1 ring-mint/20">
                          ✓ {o.label}
                        </span>
                      ))}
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

              {hasRules && (
                <Section title="PG Rules & Conditions">
                  <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                    {rules!.gateClosing && <li>🕙 Gate closing: <span className="text-navy font-medium">{rules!.gateClosing}</span></li>}
                    {rules!.noticePeriod && <li>📦 Notice period: <span className="text-navy font-medium">{rules!.noticePeriod}</span></li>}
                    {rules!.agreementDuration && <li>📝 Agreement: <span className="text-navy font-medium">{rules!.agreementDuration}</span></li>}
                    {rules!.noSmoking && <li>🚭 No smoking</li>}
                    {rules!.vegOnly && <li>🥗 Veg only</li>}
                    {rules!.custom?.map((c, i) => <li key={i}>• {c}</li>)}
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

              {amenitiesSelected.length > 0 && (
                <Section title="Amenities">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {amenitiesSelected.map((a) => (
                      <div key={a.v} className="flex items-center gap-2 rounded-lg ring-1 ring-border px-3 py-2.5 text-sm text-navy">
                        <span className="text-base">{a.icon}</span> {a.label}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {showFood && (
                <Section title="Food">
                  <div className="space-y-4">
                    {food!.mealType && (
                      <div className="text-sm"><span className="text-muted-foreground">Meal type: </span>
                        <span className="text-navy font-medium capitalize">{food!.mealType}</span>
                      </div>
                    )}
                    {(food!.meals?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {food!.meals!.map((m) => (
                          <span key={m} className="inline-flex items-center rounded-full bg-orange/10 text-orange px-3 py-1 text-xs font-medium capitalize">
                            {m}
                          </span>
                        ))}
                      </div>
                    )}
                    {food!.weeklyMenu && food!.weeklyMenu.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-muted-foreground border-b border-border">
                              <th className="py-2 pr-4 font-medium">Day</th>
                              <th className="py-2 pr-4 font-medium">Breakfast</th>
                              <th className="py-2 pr-4 font-medium">Lunch</th>
                              <th className="py-2 font-medium">Dinner</th>
                            </tr>
                          </thead>
                          <tbody>
                            {food!.weeklyMenu.map((m, i) => (
                              <tr key={i} className="border-b border-border last:border-0">
                                <td className="py-2 pr-4 text-navy font-medium">{m.day}</td>
                                <td className="py-2 pr-4">{m.breakfast ?? "—"}</td>
                                <td className="py-2 pr-4">{m.lunch ?? "—"}</td>
                                <td className="py-2">{m.dinner ?? "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground italic">Menu not provided yet</div>
                    )}
                    {food!.foodPhotos && food!.foodPhotos.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {food!.foodPhotos.map((p, i) => (
                          <img key={i} src={p} alt="" className="w-full h-24 object-cover rounded-lg" />
                        ))}
                      </div>
                    )}
                  </div>
                </Section>
              )}
            </div>

            <Sidebar listing={listing} startingPrice={startingPrice} seatsText={seatsText} />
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
