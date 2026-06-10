import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Shield, LogOut, LayoutDashboard, User as UserIcon, ShieldCheck, ArrowLeft, Heart, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, signOut, isOwnerOrBroker, isAdmin } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const canListProperty = isOwnerOrBroker || isAdmin;
  const showBack = pathname !== "/";

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
    } else {
      navigate({ to: "/" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {showBack && (
            <Button variant="outline" size="sm" onClick={goBack} className="gap-1.5 shrink-0" aria-label="Go back">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
          )}
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-indigo flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold text-navy tracking-tight truncate">StayWise</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-navy">
          <Link to="/search" className="hover:text-indigo transition-colors">Browse</Link>
          {canListProperty && (
            <Link to="/list-property" className="hover:text-indigo transition-colors">List Property</Link>
          )}
          {(isOwnerOrBroker || isAdmin) && (
            <Link to={"/dashboard" as any} className="hover:text-indigo transition-colors">Dashboard</Link>
          )}
          {isAdmin && (
            <Link to={"/admin" as any} className="hover:text-indigo transition-colors inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Admin
            </Link>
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
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => navigate({ to: "/my-deals" as any })}>
                  <Handshake className="w-4 h-4 mr-2" /> My Deals
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/wishlist" as any })}>
                  <Heart className="w-4 h-4 mr-2" /> Wishlist
                </DropdownMenuItem>
                {(isOwnerOrBroker || isAdmin) && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" as any })}>
                    <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                  </DropdownMenuItem>
                )}
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin" as any })}>
                    <ShieldCheck className="w-4 h-4 mr-2" /> Admin
                  </DropdownMenuItem>
                )}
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

