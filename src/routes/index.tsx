import { createFileRoute, Link } from "@tanstack/react-router";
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
  IndianRupee,
  Handshake,
  ClipboardList,
  BadgeCheck,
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
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StayWise — Find Your Stay in Jaipur" },
      { name: "description", content: "Verified PGs, flats and rooms in Jaipur from owners and brokers. Real photos, Deal-ID protected contact." },
      { property: "og:title", content: "StayWise — Find Your Stay in Jaipur" },
      { property: "og:description", content: "Verified PGs, flats and rooms in Jaipur from owners and brokers." },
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
        <ForOwnersBrokers />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function Hero() {
  const [budget, setBudget] = useState<number>(15000);
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-indigo text-white">
      <div className="absolute inset-0 opacity-20 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 0, transparent 40%), radial-gradient(circle at 80% 60%, white 0, transparent 35%)" }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-mint" /> Only for Jaipur
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Find Your PG, Flat or Room in Jaipur
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 max-w-2xl">
            Verified listings from owners and brokers. Real photos, real details, Deal-ID protected contact.
          </p>
        </div>

        {/* Search card */}
        <div className="mt-10 rounded-2xl bg-white text-foreground shadow-2xl p-4 sm:p-5 grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label className="text-xs font-medium text-muted-foreground">Locality</label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search locality in Jaipur..." className="pl-9 h-11" />
            </div>
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-muted-foreground">Type</label>
            <Select>
              <SelectTrigger className="h-11 mt-1">
                <SelectValue placeholder="PG / Flat / Room-Kitchen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pg">PG</SelectItem>
                <SelectItem value="flat">Flat</SelectItem>
                <SelectItem value="room">Room-Kitchen</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Budget</label>
              <span className="text-xs font-semibold text-navy">₹{budget.toLocaleString("en-IN")}</span>
            </div>
            <Slider
              value={[budget]}
              max={50000}
              step={500}
              onValueChange={(v) => setBudget(v[0])}
              className="mt-3"
            />
          </div>
          <div className="md:col-span-2">
            <Link to="/search" className="block">
              <Button className="w-full h-11 bg-orange hover:bg-orange/90 text-white font-semibold">
                <Search className="w-4 h-4 mr-2" /> Search
              </Button>
            </Link>
          </div>
        </div>

        {/* Trust pills */}
        <div className="mt-8 flex flex-wrap gap-3">
          {[
            { icon: ShieldCheck, label: "Verified Photos" },
            { icon: Video, label: "Video Tours" },
            { icon: KeyRound, label: "Deal-ID Protected" },
            { icon: Users, label: "Owner & Broker Listings" },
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
    { icon: Camera, title: "Explore", desc: "See real photos and videos uploaded by the owner or broker directly." },
    { icon: Lock, title: "Connect Safely", desc: "Request contact and get a Deal ID — every connection is logged and traceable." },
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
    {
      icon: Home,
      tone: "bg-indigo/10 text-indigo",
      title: "PG",
      desc: "Managed paying guest accommodation. Meals, rules and care included.",
      cta: "Browse PGs",
    },
    {
      icon: Users,
      tone: "bg-mint/10 text-mint",
      title: "Owner's House",
      desc: "Live in a portion or room inside an owner's home. Family environment.",
      cta: "Browse Owner's Houses",
    },
    {
      icon: Building2,
      tone: "bg-orange/10 text-orange",
      title: "Flat",
      desc: "Independent flat. Full privacy, your own space.",
      cta: "Browse Flats",
    },
    {
      icon: ChefHat,
      tone: "bg-navy/10 text-navy",
      title: "Room with Kitchen",
      desc: "Single room with attached or shared kitchen access.",
      cta: "Browse Rooms",
    },
  ];
  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">What Are You Looking For?</h2>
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
              <Link to="/search" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo hover:gap-2.5 transition-all">
                {t.cta} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ForOwnersBrokers() {
  return (
    <section id="list" className="py-20 sm:py-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-10 lg:grid-cols-2 lg:gap-16 items-start">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight">
            Owner or Broker? List Here.
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl">
            Both are welcome. Upload your property details, photos and video. We connect you with genuine tenants in Jaipur.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl bg-white ring-1 ring-border p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-mint/10 text-mint px-3 py-1 text-xs font-semibold">
                <Home className="w-3.5 h-3.5" /> FOR OWNERS
              </div>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex gap-2.5"><Home className="w-4 h-4 text-mint mt-0.5" /> List your property directly</li>
                <li className="flex gap-2.5"><Camera className="w-4 h-4 text-mint mt-0.5" /> Upload photos and video</li>
                <li className="flex gap-2.5"><IndianRupee className="w-4 h-4 text-mint mt-0.5" /> Free to list</li>
                <li className="flex gap-2.5"><Lock className="w-4 h-4 text-mint mt-0.5" /> ₹2,000 only when tenant joins</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white ring-1 ring-border p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo/10 text-indigo px-3 py-1 text-xs font-semibold">
                <Handshake className="w-3.5 h-3.5" /> FOR BROKERS
              </div>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex gap-2.5"><Handshake className="w-4 h-4 text-indigo mt-0.5" /> List multiple properties</li>
                <li className="flex gap-2.5"><ClipboardList className="w-4 h-4 text-indigo mt-0.5" /> One dashboard for all leads</li>
                <li className="flex gap-2.5"><IndianRupee className="w-4 h-4 text-indigo mt-0.5" /> ₹2,000 per successful join</li>
                <li className="flex gap-2.5"><BadgeCheck className="w-4 h-4 text-indigo mt-0.5" /> Verified Broker badge with RERA</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/list-property"><Button className="bg-orange hover:bg-orange/90 text-white">List as Owner</Button></Link>
            <Link to="/list-property"><Button variant="outline" className="border-navy text-navy hover:bg-navy hover:text-white">List as Broker</Button></Link>
          </div>
        </div>

        <div className="rounded-3xl bg-navy text-white p-8 sm:p-10 shadow-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
            <KeyRound className="w-3.5 h-3.5 text-mint" /> Deal-ID Protected
          </div>
          <h3 className="mt-5 text-2xl font-bold">Commission is simple</h3>
          <ol className="mt-6 space-y-4">
            {[
              "List for free",
              "Tenant contacts via StayWise",
              "Deal ID is generated",
              "Tenant joins → you pay ₹2,000",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo text-white text-sm font-semibold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-white/90 pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-xl bg-mint/15 ring-1 ring-mint/30 p-4 text-mint font-semibold text-sm">
            No join = No charge.
          </div>
        </div>
      </div>
    </section>
  );
}
