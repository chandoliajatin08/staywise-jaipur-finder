import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-indigo flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold text-navy tracking-tight">StayWise</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-navy">
          <Link to="/search" className="hover:text-indigo transition-colors">Browse</Link>
          <Link to="/list-property" className="hover:text-indigo transition-colors">List Property</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" className="text-navy hidden sm:inline-flex">Login</Button>
          <Button className="bg-indigo hover:bg-indigo/90 text-white">Sign Up</Button>
        </div>
      </div>
    </header>
  );
}
