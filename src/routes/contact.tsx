import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact StayWise — Jaipur Rentals Support" },
      { name: "description", content: "Reach the StayWise team for help with a Deal ID, a listing, or a safety concern in Jaipur." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo/10 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-indigo" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">Contact StayWise</h1>
              <p className="text-sm text-muted-foreground">We're a small team in Jaipur. Expect a reply within a few hours during the day.</p>
            </div>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <a href="mailto:chandoliajatin08@gmail.com" className="rounded-2xl bg-white ring-1 ring-border p-6 hover:ring-indigo transition">
              <Mail className="w-5 h-5 text-indigo" />
              <h2 className="mt-3 font-semibold text-navy">Email support</h2>
              <p className="text-sm text-muted-foreground mt-1">chandoliajatin08@gmail.com</p>
              <p className="text-xs text-muted-foreground mt-2">Best for Deal ID questions, listing changes, refunds.</p>
            </a>
            <a href="/safety" className="rounded-2xl bg-white ring-1 ring-border p-6 hover:ring-mint transition">
              <ShieldCheck className="w-5 h-5 text-mint" />
              <h2 className="mt-3 font-semibold text-navy">Report a safety concern</h2>
              <p className="text-sm text-muted-foreground mt-1">Suspicious listing or unsafe behaviour? Read our safety guide and reach out — we pause the listing while we look into it.</p>
            </a>
          </div>

          <div className="mt-6 rounded-2xl bg-white ring-1 ring-border p-6">
            <h2 className="font-semibold text-navy">When emailing, please include:</h2>
            <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground space-y-1">
              <li>Your Deal ID (if applicable)</li>
              <li>The listing name or URL</li>
              <li>A short description of what's happening</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
