import { Shield, MessageCircle } from "lucide-react";

export function Footer() {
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
          <a href="#" className="hover:text-white">About</a>
          <a href="#" className="hover:text-white">List Property</a>
          <a href="#" className="hover:text-white">Contact</a>
          <a href="#" className="hover:text-white">Privacy</a>
        </nav>

        <div className="md:text-right">
          <a
            href="https://wa.me/910000000000"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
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
