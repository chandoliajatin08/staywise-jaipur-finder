import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const toggleWishlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ listing_id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: existing } = await context.supabase
      .from("wishlist")
      .select("id")
      .eq("user_id", context.userId)
      .eq("listing_id", data.listing_id)
      .maybeSingle();
    if (existing) {
      const { error } = await context.supabase.from("wishlist").delete().eq("id", existing.id);
      if (error) throw new Error(error.message);
      return { saved: false };
    }
    const { error } = await context.supabase
      .from("wishlist")
      .insert({ user_id: context.userId, listing_id: data.listing_id });
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const isInWishlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ listing_id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase
      .from("wishlist")
      .select("id")
      .eq("user_id", context.userId)
      .eq("listing_id", data.listing_id)
      .maybeSingle();
    return { saved: !!row };
  });

export const getMyWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: rows, error } = await context.supabase
      .from("wishlist")
      .select("created_at, listing_id")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const ids = (rows ?? []).map((r) => r.listing_id);
    if (!ids.length) return [];

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: listings } = await supabaseAdmin
      .from("listings")
      .select("id, kind, name, locality, starting_price, status")
      .in("id", ids);
    const listingMap = new Map((listings ?? []).map((l) => [l.id, l]));

    const { data: photos } = await supabaseAdmin
      .from("listing_photos")
      .select("listing_id, storage_path, sort_order")
      .in("listing_id", ids)
      .order("sort_order");
    const firstPath = new Map<string, string>();
    (photos ?? []).forEach((p) => { if (!firstPath.has(p.listing_id)) firstPath.set(p.listing_id, p.storage_path); });

    const paths = Array.from(firstPath.values());
    let signed: Record<string, string> = {};
    if (paths.length) {
      const { data } = await supabaseAdmin.storage.from("listing-media").createSignedUrls(paths, 3600);
      (data ?? []).forEach((s, i) => { if (s.signedUrl) signed[paths[i]] = s.signedUrl; });
    }

    return (rows ?? []).map((r) => {
      const l = listingMap.get(r.listing_id);
      const path = firstPath.get(r.listing_id);
      return {
        listing_id: r.listing_id,
        saved_at: r.created_at,
        kind: l?.kind ?? null,
        name: l?.name ?? null,
        locality: l?.locality ?? null,
        starting_price: l?.starting_price ?? null,
        status: l?.status ?? null,
        cover_url: path ? signed[path] ?? null : null,
      };
    });
  });

// ---------- My deals (seeker side) ----------
export const getMyDeals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("leads")
      .select("id, deal_id, status, admin_verified_at, requester_confirmed_booking, owner_confirmed_booking, booking_confirmed_at, message, created_at, listing_id, listings(name, kind, locality)")
      .eq("requester_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });
