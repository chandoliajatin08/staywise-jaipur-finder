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
    // Rate limit: max 5 leads per requester in 10 min
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await context.supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("requester_id", context.userId)
      .gte("created_at", tenMinAgo);
    if ((count ?? 0) >= 5) {
      throw new Error("Too many requests. Try again in a few minutes.");
    }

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
