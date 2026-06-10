import { Shield, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";

export function Footer() {
  const { isOwnerOrBroker, isAdmin } = useAuth();
  const canList = isOwnerOrBroker || isAdmin;
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-indigo flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold">StayWise</span>
          </div>
          <p className="mt-3 text-sm text-white/70">StayWise — Only for Jaipur</p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80 md:justify-center">
          <Link to="/" className="hover:text-white">Home</Link>
          <Link to="/search" className="hover:text-white">Browse</Link>
          {canList && (
            <Link to={"/list-property" as any} className="hover:text-white">List Property</Link>
          )}
          {isAdmin && (
            <Link to={"/admin" as any} className="hover:text-white">Admin</Link>
          )}
        </nav>

        <div className="md:text-right">
          <a
            href="mailto:chandoliajatin08@gmail.com"
            className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            <MessageCircle className="w-4 h-4" />
            Contact Support
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 text-xs text-white/60">
          © 2024 StayWise. Jaipur.
        </div>
      </div>
    </footer>
  );
}
