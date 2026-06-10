import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function makeDealId() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SW-${part()}-${part()}`;
}

export const submitLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      listing_id: z.string().uuid(),
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile"),
      message: z.string().trim().max(1000).optional(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await context.supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("requester_id", context.userId)
      .gte("created_at", tenMinAgo);
    if ((count ?? 0) >= 5) throw new Error("Too many requests. Try again in a few minutes.");

    const deal_id = makeDealId();
    const { error } = await context.supabase.from("leads").insert({
      listing_id: data.listing_id,
      requester_id: context.userId,
      name: data.name,
      phone: data.phone,
      message: data.message || null,
      deal_id,
    });
    if (error) throw new Error(error.message);
    return { deal_id };
  });

export type MyLeadStatus = {
  lead: null | {
    id: string;
    deal_id: string;
    status: string;
    admin_verified_at: string | null;
    requester_confirmed_booking: boolean;
    owner_confirmed_booking: boolean;
    booking_confirmed_at: string | null;
    created_at: string;
  };
  reveal: null | {
    address: string | null;
    maps_url: string | null;
    pincode: string | null;
    owner_phone: string | null;
    owner_name: string | null;
  };
};

export const getMyLeadForListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ listing_id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }): Promise<MyLeadStatus> => {
    const { data: leads, error } = await context.supabase
      .from("leads")
      .select("id, deal_id, status, admin_verified_at, requester_confirmed_booking, owner_confirmed_booking, booking_confirmed_at, created_at")
      .eq("listing_id", data.listing_id)
      .eq("requester_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(error.message);
    const lead = leads?.[0] ?? null;
    if (!lead || !lead.admin_verified_at) return { lead, reveal: null };

    // Reveal details using admin client (bypasses RLS for the trusted lookup)
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: listing } = await supabaseAdmin
      .from("listings")
      .select("address, maps_url, pincode, owner_id")
      .eq("id", data.listing_id)
      .maybeSingle();
    let owner_phone: string | null = null;
    let owner_name: string | null = null;
    if (listing?.owner_id) {
      const { data: prof } = await supabaseAdmin
        .from("profiles")
        .select("display_name, phone")
        .eq("id", listing.owner_id)
        .maybeSingle();
      owner_phone = prof?.phone ?? null;
      owner_name = prof?.display_name ?? null;
    }
    return {
      lead,
      reveal: {
        address: listing?.address ?? null,
        maps_url: listing?.maps_url ?? null,
        pincode: listing?.pincode ?? null,
        owner_phone,
        owner_name,
      },
    };
  });

export const confirmBookingByRequester = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ lead_id: z.string().uuid(), confirmed: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("leads")
      .update({ requester_confirmed_booking: data.confirmed })
      .eq("id", data.lead_id)
      .eq("requester_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const confirmBookingByOwner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ lead_id: z.string().uuid(), confirmed: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    // RLS owner policy enforces auth.uid() matches listing.owner_id
    const { error } = await context.supabase
      .from("leads")
      .update({ owner_confirmed_booking: data.confirmed })
      .eq("id", data.lead_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
