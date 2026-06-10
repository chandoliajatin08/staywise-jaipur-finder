import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Heart, MapPin, Trash2 } from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getMyWishlist, toggleWishlist } from "@/lib/wishlist.functions";
import { KIND_LABELS, KIND_PATHS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/wishlist")({
  head: () => ({ meta: [{ title: "My Wishlist — StayWise" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const fetchList = useServerFn(getMyWishlist);
  const toggle = useServerFn(toggleWishlist);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["my-wishlist"], queryFn: () => fetchList() });
  const removeMut = useMutation({
    mutationFn: (listing_id: string) => toggle({ data: { listing_id } }),
    onSuccess: () => { toast.success("Removed from wishlist"); qc.invalidateQueries({ queryKey: ["my-wishlist"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-orange/10 flex items-center justify-center">
              <Heart className="w-6 h-6 text-orange" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">My Wishlist</h1>
              <p className="text-sm text-muted-foreground">Places you saved for later.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo" /></div>
          ) : !data?.length ? (
            <div className="mt-8 rounded-2xl bg-white ring-1 ring-border p-10 text-center">
              <Heart className="w-10 h-10 mx-auto text-indigo" />
              <h3 className="mt-3 font-semibold text-navy">No saved places yet</h3>
              <p className="text-sm text-muted-foreground mt-1">Tap the heart on any listing to save it here.</p>
              <Link to="/search" className="inline-flex mt-4">
                <Button className="bg-orange hover:bg-orange/90 text-white">Browse listings</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.map((w) => {
                const kind = w.kind as keyof typeof KIND_PATHS;
                const href = kind ? `${KIND_PATHS[kind]}/${w.listing_id}` : `#`;
                return (
                  <div key={w.listing_id} className="rounded-2xl bg-white ring-1 ring-border overflow-hidden">
                    <a href={href} className="block aspect-[4/3] bg-muted">
                      {w.cover_url ? (
                        <img src={w.cover_url} alt={w.name ?? ""} className="w-full h-full object-cover" />
                      ) : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No photo</div>}
                    </a>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-navy truncate">{w.name ?? "Untitled"}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{w.locality ?? "Jaipur"} · {kind ? KIND_LABELS[kind] : ""}</div>
                        </div>
                        <Button size="icon" variant="ghost" onClick={() => removeMut.mutate(w.listing_id)} disabled={removeMut.isPending}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                      {w.starting_price && <div className="mt-2 text-sm font-semibold text-navy">₹{w.starting_price.toLocaleString("en-IN")}/mo</div>}
                      <a href={href} className="mt-3 inline-flex">
                        <Button variant="outline" size="sm">View details</Button>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
