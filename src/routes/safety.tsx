import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { ShieldCheck, AlertTriangle, CreditCard, KeyRound, MapPin, Phone } from "lucide-react";

export const Route = createFileRoute("/safety")({
  head: () => ({
    meta: [
      { title: "Safety & Anti-Scam Guide — StayWise" },
      { name: "description", content: "How StayWise protects seekers, owners and brokers. Deal IDs, hidden addresses, two-sided confirmations, and red flags to watch out for." },
      { property: "og:title", content: "Stay Safe on StayWise" },
      { property: "og:description", content: "Deal IDs, hidden addresses, admin-verified contact." },
    ],
  }),
  component: SafetyPage,
});

function SafetyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mint/10 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-mint" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">Stay Safe on StayWise</h1>
              <p className="text-sm text-muted-foreground">How we keep seekers, owners and brokers protected.</p>
            </div>
          </div>

          <Section icon={<KeyRound className="w-4 h-4" />} title="Deal-ID protected contact">
            You never see the owner's phone directly on a listing. When you request contact, StayWise generates a unique Deal ID and routes your request through an admin. The owner's contact and the exact address unlock only after the admin verifies your Deal ID.
          </Section>

          <Section icon={<MapPin className="w-4 h-4" />} title="Hidden exact address">
            Listings show only the locality (neighbourhood) and "Jaipur" publicly. The exact address and map link are hidden so people can't show up unannounced or skip the booking process.
          </Section>

          <Section icon={<ShieldCheck className="w-4 h-4" />} title="Two-sided booking confirmation">
            When a stay is finalised, both the seeker and the owner must confirm in StayWise. A booking is only marked as closed when both sides confirm. This protects both parties and prevents anyone from quietly cutting StayWise out.
          </Section>

          <Section icon={<AlertTriangle className="w-4 h-4" />} title="Red flags — walk away if you see these">
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-navy">
              <li>Anyone asking for advance payment <strong>before</strong> you've visited and signed an agreement.</li>
              <li>Someone refusing to give a Deal ID or asking you to "deal outside StayWise".</li>
              <li>Photos that don't match what you see in person — leave and report it.</li>
              <li>Pressure to pay in cash with no receipt, or to send money to a personal UPI before signing.</li>
            </ul>
          </Section>

          <Section icon={<CreditCard className="w-4 h-4" />} title="Payment guidance">
            StayWise does not collect rent or deposit on your behalf. Pay the owner directly only after you've visited, signed the agreement, and confirmed the booking on StayWise.
          </Section>

          <Section icon={<Phone className="w-4 h-4" />} title="Something feels off?">
            Email <a className="text-indigo hover:underline" href="mailto:chandoliajatin08@gmail.com">chandoliajatin08@gmail.com</a> with your Deal ID. Admin will pause the listing while we look into it.
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 rounded-2xl bg-white ring-1 ring-border p-6">
      <h2 className="font-semibold text-navy flex items-center gap-2"><span className="text-indigo">{icon}</span>{title}</h2>
      <div className="mt-2 text-sm text-muted-foreground leading-relaxed">{children}</div>
    </section>
  );
}
