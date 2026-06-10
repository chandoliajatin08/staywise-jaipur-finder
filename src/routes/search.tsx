import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search as SearchIcon, SlidersHorizontal, Grid3x3, List as ListIcon, Home, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Browse Stays in Jaipur — StayWise" },
      { name: "description", content: "Browse verified PGs, flats and rooms in Jaipur. Filter by locality, budget, amenities and more." },
      { property: "og:title", content: "Browse Stays in Jaipur — StayWise" },
      { property: "og:description", content: "Verified listings from owners and brokers in Jaipur." },
    ],
  }),
  component: SearchPage,
});

type PropertyType = "pg" | "owners-house" | "flat" | "room";

interface FilterState {
  type: PropertyType | null;
  audience: "boys" | "girls" | "any" | null;
  budgetTouched: boolean;
  budget: number;
  occupancy: "single" | "double" | "triple" | null;
  food: "yes" | "no" | "any";
  furnishing: "full" | "semi" | "un" | null;
  amenities: string[];
  availableOnly: boolean;
}

const defaultFilters: FilterState = {
  type: null,
  audience: null,
  budgetTouched: false,
  budget: 50000,
  occupancy: null,
  food: "any",
  furnishing: null,
  amenities: [],
  availableOnly: false,
};

function SearchPage() {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState("newest");

  // No listings exist yet — empty platform state
  const listings: unknown[] = [];
  const total = listings.length;

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.type) n++;
    if (filters.audience) n++;
    if (filters.budgetTouched) n++;
    if (filters.occupancy) n++;
    if (filters.food !== "any") n++;
    if (filters.furnishing) n++;
    n += filters.amenities.length;
    if (filters.availableOnly) n++;
    return n;
  }, [filters]);

  const reset = () => setFilters(defaultFilters);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 lg:py-8">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h1 className="text-lg sm:text-xl font-semibold text-navy">
              Showing {total} result{total === 1 ? "" : "s"} in Jaipur
            </h1>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters {activeFilterCount > 0 && <span className="ml-1 text-indigo">({activeFilterCount})</span>}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-4">
                    <FiltersPanel filters={filters} setFilters={setFilters} onReset={reset} />
                  </div>
                </SheetContent>
              </Sheet>

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="asc">Price ↑</SelectItem>
                  <SelectItem value="desc">Price ↓</SelectItem>
                </SelectContent>
              </Select>

              <div className="hidden sm:flex items-center rounded-md border border-border bg-white">
                <button
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`p-2 ${view === "grid" ? "text-indigo" : "text-muted-foreground"}`}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`p-2 ${view === "list" ? "text-indigo" : "text-muted-foreground"}`}
                >
                  <ListIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
            {/* Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-20 rounded-2xl bg-white ring-1 ring-border p-5">
                <FiltersPanel filters={filters} setFilters={setFilters} onReset={reset} />
              </div>
            </aside>

            {/* Results */}
            <section>
              {total === 0 ? (
                <EmptyState filtered={activeFilterCount > 0} onReset={reset} />
              ) : null}
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function FiltersPanel({
  filters,
  setFilters,
  onReset,
}: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onReset: () => void;
}) {
  const toggleAmenity = (a: string) =>
    setFilters((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-navy">Filters</h2>
        <button onClick={onReset} className="text-xs font-medium text-indigo hover:underline">
          Reset All
        </button>
      </div>

      <Group title="Property Type">
        <Chips
          options={[
            { v: "pg", label: "PG" },
            { v: "owners-house", label: "Owner's House" },
            { v: "flat", label: "Flat" },
            { v: "room", label: "Room-Kitchen" },
          ]}
          value={filters.type}
          onChange={(v) => setFilters((f) => ({ ...f, type: v as PropertyType }))}
        />
      </Group>

      <Group title="For">
        <Chips
          options={[
            { v: "boys", label: "Boys" },
            { v: "girls", label: "Girls" },
            { v: "any", label: "Any" },
          ]}
          value={filters.audience}
          onChange={(v) => setFilters((f) => ({ ...f, audience: v as FilterState["audience"] }))}
        />
      </Group>

      <Group title="Budget ₹/month">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>₹0</span>
          <span className="font-semibold text-navy">
            {filters.budgetTouched ? `Up to ₹${filters.budget.toLocaleString("en-IN")}` : "Any"}
          </span>
          <span>₹50,000</span>
        </div>
        <Slider
          className="mt-3"
          value={[filters.budget]}
          max={50000}
          step={500}
          onValueChange={(v) => setFilters((f) => ({ ...f, budget: v[0], budgetTouched: true }))}
        />
      </Group>

      {(filters.type === "pg" || filters.type === "room" || filters.type === null) && (
        <Group title="Occupancy">
          <Chips
            options={[
              { v: "single", label: "Single" },
              { v: "double", label: "Double" },
              { v: "triple", label: "Triple" },
            ]}
            value={filters.occupancy}
            onChange={(v) => setFilters((f) => ({ ...f, occupancy: v as FilterState["occupancy"] }))}
          />
        </Group>
      )}

      {(filters.type === "pg" || filters.type === null) && (
        <Group title="Food Included">
          <Chips
            options={[
              { v: "yes", label: "Yes" },
              { v: "no", label: "No" },
              { v: "any", label: "Doesn't matter" },
            ]}
            value={filters.food}
            onChange={(v) => setFilters((f) => ({ ...f, food: v as FilterState["food"] }))}
          />
        </Group>
      )}

      {(filters.type === "flat" || filters.type === null) && (
        <Group title="Furnishing">
          <Chips
            options={[
              { v: "full", label: "Fully Furnished" },
              { v: "semi", label: "Semi" },
              { v: "un", label: "Unfurnished" },
            ]}
            value={filters.furnishing}
            onChange={(v) => setFilters((f) => ({ ...f, furnishing: v as FilterState["furnishing"] }))}
          />
        </Group>
      )}

      <Group title="Amenities">
        <div className="flex flex-wrap gap-2">
          {[
            { v: "wifi", label: "📶 WiFi" },
            { v: "ac", label: "❄️ AC" },
            { v: "geyser", label: "🚿 Geyser" },
            { v: "parking", label: "🅿️ Parking" },
            { v: "cctv", label: "📷 CCTV" },
            { v: "power", label: "⚡ Power Backup" },
          ].map((a) => {
            const active = filters.amenities.includes(a.v);
            return (
              <button
                key={a.v}
                onClick={() => toggleAmenity(a.v)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 transition-colors ${
                  active
                    ? "bg-indigo text-white ring-indigo"
                    : "bg-white text-navy ring-border hover:ring-indigo"
                }`}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Availability">
        <label className="flex items-center justify-between text-sm">
          <span className="text-navy">Show available only</span>
          <Switch
            checked={filters.availableOnly}
            onCheckedChange={(c) => setFilters((f) => ({ ...f, availableOnly: c }))}
          />
        </label>
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { v: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.v;
        return (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 transition-colors ${
              active
                ? "bg-indigo text-white ring-indigo"
                : "bg-white text-navy ring-border hover:ring-indigo"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  if (filtered) {
    return (
      <div className="rounded-2xl bg-white ring-1 ring-border p-12 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-indigo/10 flex items-center justify-center">
          <SearchIcon className="w-7 h-7 text-indigo" />
        </div>
        <h2 className="mt-5 text-xl font-semibold text-navy">No results for these filters</h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          Try removing some filters to see more listings.
        </p>
        <button onClick={onReset} className="mt-5 text-sm font-semibold text-indigo hover:underline">
          Clear all filters
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white ring-1 ring-border p-12 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-orange/10 flex items-center justify-center">
        <Home className="w-7 h-7 text-orange" />
      </div>
      <h2 className="mt-5 text-2xl font-semibold text-navy">No listings yet in Jaipur</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
        Be the first to list your property and reach students and professionals looking for a stay.
      </p>
      <Link to="/" hash="list" className="inline-flex mt-6">
        <Button className="bg-orange hover:bg-orange/90 text-white">
          List Your Property <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </Link>
    </div>
  );
}
