import { Shield, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";

export function Footer() {
  const { user, isOwnerOrBroker, isAdmin } = useAuth();
  const canList = isOwnerOrBroker || isAdmin;
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-indigo flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold">StayWise</span>
          </div>
          <p className="mt-3 text-sm text-white/70">Verified flats, rooms and owner's houses — only for Jaipur.</p>
        </div>

        <nav className="text-sm text-white/80 space-y-2">
          <div className="text-white text-xs uppercase tracking-wider font-semibold">Explore</div>
          <Link to="/" className="block hover:text-white">Home</Link>
          <Link to="/search" className="block hover:text-white">Browse</Link>
          {user && <Link to={"/my-deals" as any} className="block hover:text-white">My Deals</Link>}
          {user && <Link to={"/wishlist" as any} className="block hover:text-white">Wishlist</Link>}
          {canList && <Link to={"/list-property" as any} className="block hover:text-white">List Property</Link>}
          {isAdmin && <Link to={"/admin" as any} className="block hover:text-white">Admin</Link>}
        </nav>

        <nav className="text-sm text-white/80 space-y-2">
          <div className="text-white text-xs uppercase tracking-wider font-semibold">Trust & info</div>
          <Link to={"/about" as any} className="block hover:text-white">About StayWise</Link>
          <Link to={"/safety" as any} className="block hover:text-white">Safety & Anti-Scam</Link>
          <Link to={"/terms" as any} className="block hover:text-white">Terms of Use</Link>
          <Link to={"/privacy" as any} className="block hover:text-white">Privacy Policy</Link>
        </nav>

        <div>
          <div className="text-white text-xs uppercase tracking-wider font-semibold mb-3">Support</div>
          <Link to={"/contact" as any}
            className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            <MessageCircle className="w-4 h-4" />
            Contact Support
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 text-xs text-white/60 flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 StayWise. Made in Jaipur.</span>
          <span>Deal-ID protected · Admin verified</span>
        </div>
      </div>
    </footer>
  );
}
