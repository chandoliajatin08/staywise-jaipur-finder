import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Lock } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — StayWise" },
      { name: "description", content: "How StayWise collects, stores and uses data of seekers, owners and brokers." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mint/10 flex items-center justify-center">
              <Lock className="w-6 h-6 text-mint" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Privacy Policy</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: June 2026</p>

          <div className="mt-6 space-y-5 text-sm text-navy leading-relaxed">
            <Block title="What we collect">
              Your name, email or phone, and profile details when you sign up. Listing details, photos, and pricing when you list a property. The name, phone and message you submit with a Deal-ID contact request.
            </Block>
            <Block title="How we use it">
              To verify listings, route Deal-ID contact requests between seekers and owners, prevent fraud, and improve the platform. We do not sell your data.
            </Block>
            <Block title="Who can see what">
              Public listing pages show locality and listing details — never the exact address, owner phone, or your personal data. Owner contact and exact address are revealed to a seeker only after admin verifies their Deal ID.
            </Block>
            <Block title="Storage">
              Data is stored securely with Lovable Cloud. Photos and videos use signed URLs that expire on a rotating basis.
            </Block>
            <Block title="Your choices">
              You can edit your profile, delete listings, remove items from your wishlist, or request account deletion by emailing <a className="text-indigo hover:underline" href="mailto:chandoliajatin08@gmail.com">chandoliajatin08@gmail.com</a>.
            </Block>
            <Block title="Cookies">
              We use only essential cookies for session and authentication. No third-party advertising or tracking cookies.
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
