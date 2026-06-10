import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { FileText } from "lucide-react";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — StayWise" },
      { name: "description", content: "Terms of using StayWise to list or rent stays in Jaipur." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-indigo" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Terms of Use</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: June 2026</p>

          <div className="mt-6 space-y-5 text-sm text-navy leading-relaxed">
            <Block title="1. About StayWise">
              StayWise is a listing platform for verified PGs, flats and rooms in Jaipur. We connect seekers with owners and brokers through a Deal-ID protected contact flow. StayWise is not a party to any rental agreement.
            </Block>
            <Block title="2. Listings">
              Owners and brokers may list properties only after admin grants the relevant role. Listings must be accurate; misrepresentation (fake photos, incorrect rent, fake RERA) leads to removal and a permanent ban.
            </Block>
            <Block title="3. Deal IDs and bookings">
              Every contact request generates a unique Deal ID. Both seekers and owners must confirm a booking in StayWise once a stay is finalised. A StayWise commission of ₹2,000 applies only when a stay is finalised through StayWise.
            </Block>
            <Block title="4. Payments">
              StayWise does not collect rent or deposit on your behalf. Pay the owner directly after visiting and signing the agreement. StayWise is not responsible for offline disputes.
            </Block>
            <Block title="5. Prohibited behaviour">
              No scraping, no spam, no harassment, no attempting to bypass the Deal-ID flow to avoid commission. We reserve the right to remove listings and suspend accounts that violate these rules.
            </Block>
            <Block title="6. Liability">
              StayWise verifies listings on a best-effort basis but provides the platform "as is". We are not liable for any loss arising from the relationship between seeker and owner.
            </Block>
            <Block title="7. Contact">
              For questions about these terms, email <a className="text-indigo hover:underline" href="mailto:chandoliajatin08@gmail.com">chandoliajatin08@gmail.com</a>.
            </Block>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold text-navy">{title}</h2>
      <p className="mt-1 text-muted-foreground">{children}</p>
    </div>
  );
}
