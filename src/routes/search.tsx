import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { SlidersHorizontal, Home, Loader2, MapPin } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { browseListings, getLocalities } from "@/lib/listings.functions";
import { KIND_LABELS, KIND_PATHS, type PropertyKind } from "@/lib/types";

const SearchParamsSchema = z.object({
  kind: z.enum(["pg", "owners-house", "flat", "room"]).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  maxBudget: z.coerce.number().int().positive().optional().catch(undefined),
});

export const Route = createFileRoute("/search")({
  validateSearch: (s) => SearchParamsSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Browse Stays in Jaipur — StayWise" },
      { name: "description", content: "Browse verified PGs, flats and rooms in Jaipur." },
    ],
  }),
  component: SearchPage,
});

const AMENITY_OPTIONS = [
  { v: "wifi", label: "WiFi" }, { v: "ac", label: "AC" }, { v: "geyser", label: "Geyser" },
  { v: "parking", label: "Parking" }, { v: "cctv", label: "CCTV" }, { v: "power", label: "Power Backup" },
];
const FURNISHING_OPTIONS = ["Fully Furnished", "Semi", "Unfurnished"];
const BHK_OPTIONS = ["1RK", "1BHK", "2BHK", "3BHK", "4BHK+"];
const FOOD_OPTIONS = [{ v: "yes", label: "Yes" }, { v: "no", label: "No" }, { v: "any", label: "Any" }];

interface FilterState {
  kind: PropertyKind | null;
  audience: "boys" | "girls" | "any" | null;
  budgetTouched: boolean;
  budget: number;
  bhk: string[];
  furnishing: string | null;
  amenities: string[];
  food: "yes" | "no" | "any";
  localities: string[];
}

const defaults: FilterState = {
  kind: null, audience: null, budgetTouched: false, budget: 50000,
  bhk: [], furnishing: null, amenities: [], food: "any", localities: [],
};

function SearchPage() {
  const urlSearch = Route.useSearch();
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...defaults,
    kind: urlSearch.kind ?? null,
    budget: urlSearch.maxBudget ?? defaults.budget,
    budgetTouched: urlSearch.maxBudget != null,
  }));
  const [q, setQ] = useState<string>(urlSearch.q ?? "");
  const [sort, setSort] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const browse = useServerFn(browseListings);
  const fetchLocalities = useServerFn(getLocalities);

  // Keep state in sync when URL search params change (home tabs/category links)
  useEffect(() => {
    setFilters((f) => ({
      ...f,
      kind: urlSearch.kind ?? null,
      budget: urlSearch.maxBudget ?? f.budget,
      budgetTouched: urlSearch.maxBudget != null ? true : f.budgetTouched,
    }));
    setQ(urlSearch.q ?? "");
  }, [urlSearch.kind, urlSearch.maxBudget, urlSearch.q]);

  const queryArgs = useMemo(() => ({
    kind: filters.kind ?? undefined,
    audience: filters.audience ?? undefined,
    localities: filters.localities.length ? filters.localities : undefined,
    maxBudget: filters.budgetTouched ? filters.budget : undefined,
    bhk: filters.bhk.length ? filters.bhk : undefined,
    amenities: filters.amenities.length ? filters.amenities : undefined,
    sort, page: 1, pageSize: 24,
  }), [filters, sort]);

  const { data, isLoading } = useQuery({
    queryKey: ["browse", queryArgs],
    queryFn: () => browse({ data: queryArgs }),
  });
  const { data: localities } = useQuery({ queryKey: ["localities"], queryFn: () => fetchLocalities() });

  const allResults = data?.results ?? [];
  const qNorm = q.trim().toLowerCase();
  const results = qNorm
    ? allResults.filter((r: any) =>
        (r.locality ?? "").toLowerCase().includes(qNorm) ||
        (r.name ?? "").toLowerCase().includes(qNorm) ||
        (r.address ?? "").toLowerCase().includes(qNorm),
      )
    : allResults;
  const total = qNorm ? results.length : (data?.total ?? 0);
  const activeCount = useMemo(() => {
    let n = 0;
    if (filters.kind) n++;
    if (filters.audience) n++;
    if (filters.budgetTouched) n++;
    n += filters.bhk.length + filters.amenities.length + filters.localities.length;
    if (filters.furnishing) n++;
    if (filters.food !== "any") n++;
    return n;
  }, [filters]);

  const reset = () => setFilters(defaults);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 lg:py-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-lg sm:text-xl font-semibold text-navy">
              {isLoading ? "Loading…" : `${total} verified result${total === 1 ? "" : "s"} in Jaipur`}
              {filters.kind && <span className="ml-2 text-sm text-muted-foreground font-normal">· {filters.kind === "owners-house" ? "Owner's House" : filters.kind.toUpperCase()}</span>}
            </h1>
            <div className="flex-1 sm:max-w-xs">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search locality, name…"
                className="w-full h-10 px-3 rounded-lg ring-1 ring-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo"
              />
            </div>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
                    {activeCount > 0 && <span className="ml-1 text-indigo">({activeCount})</span>}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                  <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                  <div className="mt-4">
                    <FiltersPanel filters={filters} setFilters={setFilters} localities={localities ?? []} onReset={reset} />
                  </div>
                </SheetContent>
              </Sheet>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-asc">Price ↑</SelectItem>
                  <SelectItem value="price-desc">Price ↓</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="hidden lg:block">
              <div className="sticky top-20 rounded-2xl bg-white ring-1 ring-border p-5 max-h-[calc(100vh-6rem)] overflow-y-auto">
                <FiltersPanel filters={filters} setFilters={setFilters} localities={localities ?? []} onReset={reset} />
              </div>
            </aside>
            <section>
              {isLoading ? (
                <div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading…</div>
              ) : results.length === 0 ? (
                <EmptyState filtered={activeCount > 0} onReset={reset} />
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {results.map((r: any) => (
                    <Link
                      key={r.id}
                      to={`${KIND_PATHS[r.kind as PropertyKind]}/$id` as any}
                      params={{ id: r.id } as any}
                      className="rounded-2xl bg-white ring-1 ring-border overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="aspect-[4/3] bg-muted">
                        {r.cover_url ? (
                          <img src={r.cover_url} alt={r.name ?? ""} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No photo</div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-navy truncate">{r.name ?? "Untitled"}</div>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo/10 text-indigo font-medium shrink-0">{KIND_LABELS[r.kind as PropertyKind]}</span>
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {r.locality ?? "Jaipur"}</div>
                        {r.starting_price && (
                          <div className="mt-2 text-base font-bold text-navy">₹{r.starting_price.toLocaleString("en-IN")}<span className="text-xs font-normal text-muted-foreground">/mo</span></div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function FiltersPanel({ filters, setFilters, localities, onReset }: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  localities: string[];
  onReset: () => void;
}) {
  const toggle = (key: "amenities" | "bhk" | "localities", v: string) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-navy">Filters</h2>
        <button onClick={onReset} className="text-xs font-medium text-indigo hover:underline">Reset All</button>
      </div>
      <Group title="Property Type">
        <Chips
          options={[
            { v: "pg", label: "PG" }, { v: "owners-house", label: "Owner's House" },
            { v: "flat", label: "Flat" }, { v: "room", label: "Room-Kitchen" },
          ]}
          value={filters.kind}
          onChange={(v) => setFilters((f) => ({ ...f, kind: v as PropertyKind | null }))}
        />
      </Group>
      <Group title="Budget ₹/month">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>₹0</span>
          <span className="font-semibold text-navy">{filters.budgetTouched ? `Up to ₹${filters.budget.toLocaleString("en-IN")}` : "Any"}</span>
          <span>₹50k</span>
        </div>
        <Slider className="mt-3" value={[filters.budget]} max={50000} step={500}
          onValueChange={(v) => setFilters((f) => ({ ...f, budget: v[0], budgetTouched: true }))} />
      </Group>
      <Group title="BHK">
        <div className="flex flex-wrap gap-2">
          {BHK_OPTIONS.map((b) => {
            const active = filters.bhk.includes(b);
            return (
              <button key={b} onClick={() => toggle("bhk", b)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border"}`}>
                {b}
              </button>
            );
          })}
        </div>
      </Group>
      <Group title="For">
        <Chips
          options={[{ v: "boys", label: "Boys" }, { v: "girls", label: "Girls" }, { v: "any", label: "Any" }]}
          value={filters.audience}
          onChange={(v) => setFilters((f) => ({ ...f, audience: v as any }))}
        />
      </Group>
      <Group title="Furnishing">
        <Chips
          options={FURNISHING_OPTIONS.map((f) => ({ v: f, label: f }))}
          value={filters.furnishing}
          onChange={(v) => setFilters((f) => ({ ...f, furnishing: v }))}
        />
      </Group>
      <Group title="Food Included">
        <Chips
          options={FOOD_OPTIONS}
          value={filters.food}
          onChange={(v) => setFilters((f) => ({ ...f, food: (v ?? "any") as any }))}
        />
      </Group>
      <Group title="Amenities">
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => {
            const active = filters.amenities.includes(a.v);
            return (
              <button key={a.v} onClick={() => toggle("amenities", a.v)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border"}`}>
                {a.label}
              </button>
            );
          })}
        </div>
      </Group>
      {localities.length > 0 && (
        <Group title="Locality">
          <div className="flex flex-wrap gap-2">
            {localities.map((l) => {
              const active = filters.localities.includes(l);
              return (
                <button key={l} onClick={() => toggle("localities", l)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border"}`}>
                  {l}
                </button>
              );
            })}
          </div>
        </Group>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-sm font-semibold text-navy mb-2">{title}</div>
      {children}
    </div>
  );
}

function Chips({ options, value, onChange }: {
  options: { v: string; label: string }[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.v;
        return (
          <button key={o.v} onClick={() => onChange(active ? null : o.v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ring-1 ${active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border"}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  return (
    <div className="rounded-2xl bg-white ring-1 ring-border p-10 text-center">
      <Home className="w-10 h-10 mx-auto text-indigo" />
      <h3 className="mt-3 font-semibold text-navy">{filtered ? "No matches for your filters" : "No verified listings yet"}</h3>
      <p className="text-sm text-muted-foreground mt-1">{filtered ? "Try removing some filters." : "Listings appear here once verified."}</p>
      {filtered && <Button onClick={onReset} variant="outline" className="mt-4">Reset Filters</Button>}
    </div>
  );
}
