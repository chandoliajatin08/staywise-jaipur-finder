import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Shield, Users, Camera, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About StayWise — Verified Stays in Jaipur" },
      { name: "description", content: "StayWise is Jaipur's verified-only rental platform. Every PG, flat and room is reviewed and contact happens only through a Deal ID protected by an admin." },
      { property: "og:title", content: "About StayWise" },
      { property: "og:description", content: "Verified rentals in Jaipur with Deal-ID protected contact." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-indigo/5 to-mint/5">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 text-center">
            <div className="mx-auto w-14 h-14 rounded-xl bg-indigo flex items-center justify-center">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-navy">Jaipur deserves a rental platform you can trust.</h1>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              StayWise lists only verified PGs, flats and rooms in Jaipur. No fake photos, no surprise brokerages, no random strangers asking for advance.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 sm:px-6 py-12 grid gap-6 sm:grid-cols-3">
          <Card icon={<Camera className="w-5 h-5" />} title="Real photos & details" body="Every listing goes through an admin review before it appears. What you see online is what you'll see in person." />
          <Card icon={<KeyRound className="w-5 h-5" />} title="Deal-ID protected contact" body="You don't see the owner's number directly. You request contact, get a Deal ID, and admin connects you — no spam, no scams." />
          <Card icon={<Users className="w-5 h-5" />} title="Two-sided booking" body="Once you finalise a stay, both you and the owner confirm in StayWise. This protects everyone and keeps records clean." />
        </section>

        <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-16 text-center">
          <h2 className="text-2xl font-bold text-navy">Built for Jaipur, only Jaipur.</h2>
          <p className="mt-3 text-muted-foreground">We focus on one city so verification stays tight and visits happen quickly. New here? Browse a few listings and request contact when you find your match.</p>
          <Link to="/search" className="inline-flex mt-6">
            <Button className="bg-orange hover:bg-orange/90 text-white">Browse listings</Button>
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Card({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-white ring-1 ring-border p-6">
      <div className="w-10 h-10 rounded-lg bg-indigo/10 text-indigo flex items-center justify-center">{icon}</div>
      <h3 className="mt-3 font-semibold text-navy">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
