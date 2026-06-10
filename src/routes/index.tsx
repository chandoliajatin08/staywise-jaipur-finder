import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  ShieldCheck,
  Video,
  KeyRound,
  Users,
  Home,
  Building2,
  ChefHat,
  ArrowRight,
  Camera,
  Lock,
  MapPin,
} from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StayWise — Verified PGs, Flats & Rooms in Jaipur" },
      { name: "description", content: "Browse verified PGs, flats and rooms in Jaipur. Real photos, real details, Deal-ID protected contact." },
      { property: "og:title", content: "StayWise — Verified Stays in Jaipur" },
      { property: "og:description", content: "Verified PGs, flats and rooms in Jaipur." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <PropertyTypes />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

const KIND_TABS = [
  { id: "all", label: "All" },
  { id: "pg", label: "PG" },
  { id: "flat", label: "Flat" },
  { id: "owners-house", label: "Owner's House" },
  { id: "room", label: "Room-Kitchen" },
] as const;

const BUDGET_OPTIONS = [
  { value: "5000", label: "Up to ₹5,000" },
  { value: "10000", label: "Up to ₹10,000" },
  { value: "15000", label: "Up to ₹15,000" },
  { value: "25000", label: "Up to ₹25,000" },
  { value: "50000", label: "Up to ₹50,000" },
];

function Hero() {
  const navigate = useNavigate();
  const [kind, setKind] = useState<(typeof KIND_TABS)[number]["id"]>("all");
  const [locality, setLocality] = useState("");
  const [budget, setBudget] = useState("");

  const submit = () => {
    const params = new URLSearchParams();
    if (kind !== "all") params.set("kind", kind);
    if (locality.trim()) params.set("q", locality.trim());
    if (budget) params.set("maxBudget", budget);
    navigate({ to: "/search", search: Object.fromEntries(params) as any });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-indigo text-white">
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 22%, white 0, transparent 38%), radial-gradient(circle at 82% 65%, white 0, transparent 32%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-28 sm:pt-24 sm:pb-36">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-mint" /> Only for Jaipur
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Find your next stay in Jaipur
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 max-w-2xl">
            Every listing is hand-verified. Browse genuine PGs, flats and rooms with real photos and Deal-ID protected contact.
          </p>
        </div>

        {/* 99acres-style tabbed search card */}
        <div className="mt-10 max-w-5xl">
          <div className="flex flex-wrap gap-1 px-2">
            {KIND_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setKind(t.id)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors ${
                  kind === t.id
                    ? "bg-white text-navy"
                    : "bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl rounded-tl-none bg-white text-foreground shadow-2xl p-4 sm:p-5 grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <label className="text-xs font-medium text-muted-foreground">Locality / area</label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder='Try "Vaishali Nagar", "Malviya Nagar"...'
                  className="pl-9 h-12 text-base"
                  onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
                />
              </div>
            </div>
            <div className="md:col-span-3">
              <label className="text-xs font-medium text-muted-foreground">Max budget</label>
              <Select value={budget} onValueChange={setBudget}>
                <SelectTrigger className="h-12 mt-1">
                  <SelectValue placeholder="Any budget" />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_OPTIONS.map((b) => (
                    <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-3">
              <Button
                onClick={submit}
                className="w-full h-12 bg-orange hover:bg-orange/90 text-white font-semibold text-base"
              >
                <Search className="w-4 h-4 mr-2" /> Search
              </Button>
            </div>
          </div>
        </div>

        {/* Trust pills */}
        <div className="mt-8 flex flex-wrap gap-3">
          {[
            { icon: ShieldCheck, label: "Admin-verified listings" },
            { icon: Video, label: "Real photos & video" },
            { icon: KeyRound, label: "Deal-ID protected" },
            { icon: Users, label: "Owners & verified brokers" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm ring-1 ring-white/15">
              <Icon className="w-4 h-4 text-mint" /> {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Search, title: "Search", desc: "Pick locality, budget and property type." },
    { icon: Camera, title: "Explore", desc: "See real photos and videos of every verified listing." },
    { icon: Lock, title: "Connect Safely", desc: "Get a Deal ID — every contact is logged and traceable." },
  ];
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">How StayWise Works</h2>
          <p className="mt-3 text-muted-foreground">Three simple steps to your next stay in Jaipur.</p>
        </div>

        <div className="relative mt-14 grid gap-10 md:grid-cols-3">
          <div className="hidden md:block absolute top-8 left-[16.66%] right-[16.66%] border-t-2 border-dashed border-indigo/30" />
          {steps.map((s, i) => (
            <div key={s.title} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-white shadow-md ring-1 ring-border flex items-center justify-center">
                <s.icon className="w-7 h-7 text-indigo" />
              </div>
              <div className="mt-4 text-xs font-semibold text-indigo">STEP {i + 1}</div>
              <h3 className="mt-1 text-lg font-semibold text-navy">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-xs">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PropertyTypes() {
  const types = [
    { kind: "pg", icon: Home, tone: "bg-indigo/10 text-indigo", title: "PG", desc: "Managed paying guest accommodation. Meals, rules and care included.", cta: "Browse PGs" },
    { kind: "owners-house", icon: Users, tone: "bg-mint/10 text-mint", title: "Owner's House", desc: "Live in a portion or room inside an owner's home. Family environment.", cta: "Browse Owner's Houses" },
    { kind: "flat", icon: Building2, tone: "bg-orange/10 text-orange", title: "Flat", desc: "Independent flat. Full privacy, your own space.", cta: "Browse Flats" },
    { kind: "room", icon: ChefHat, tone: "bg-navy/10 text-navy", title: "Room with Kitchen", desc: "Single room with attached or shared kitchen access.", cta: "Browse Rooms" },
  ] as const;
  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">What are you looking for?</h2>
          <p className="mt-3 text-muted-foreground">Four property types. All in Jaipur.</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((t) => (
            <div key={t.title} className="group rounded-2xl bg-background ring-1 ring-border p-7 flex flex-col">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${t.tone}`}>
                <t.icon className="w-6 h-6" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-navy">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground flex-1">{t.desc}</p>
              <Link to="/search" search={{ kind: t.kind } as any} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo hover:gap-2.5 transition-all">
                {t.cta} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

