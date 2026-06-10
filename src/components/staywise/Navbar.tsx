import { Link, useNavigate } from "@tanstack/react-router";
import { Shield, LogOut, LayoutDashboard, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, signOut, isOwnerOrBroker } = useAuth();
  const navigate = useNavigate();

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
          {isOwnerOrBroker && (
            <Link to={"/dashboard" as any} className="hover:text-indigo transition-colors">Dashboard</Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <UserIcon className="w-4 h-4" />
                  <span className="hidden sm:inline truncate max-w-[120px]">
                    {user.email ?? user.phone ?? "Account"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" as any })}>
                  <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={async () => { await signOut(); navigate({ to: "/" }); }}>
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" className="text-navy hidden sm:inline-flex"
                onClick={() => navigate({ to: "/auth" as any })}>Login</Button>
              <Button className="bg-indigo hover:bg-indigo/90 text-white"
                onClick={() => navigate({ to: "/auth" as any })}>Sign Up</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
