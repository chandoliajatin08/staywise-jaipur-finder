import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SIGNED_URL_TTL = 3600; // 1 hour

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function signPhotos(admin: Awaited<ReturnType<typeof adminClient>>, paths: string[]) {
  if (paths.length === 0) return {} as Record<string, string>;
  const { data } = await admin.storage.from("listing-media").createSignedUrls(paths, SIGNED_URL_TTL);
  const map: Record<string, string> = {};
  (data ?? []).forEach((d) => { if (d.path && d.signedUrl) map[d.path] = d.signedUrl; });
  return map;
}

// ---------- Public: list verified listings with filters ----------
const FiltersSchema = z.object({
  kind: z.enum(["owners-house", "flat", "room"]).optional(),
  audience: z.enum(["boys", "girls", "any"]).optional(),
  localities: z.array(z.string()).optional(),
  maxBudget: z.number().int().positive().optional(),
  minBudget: z.number().int().positive().optional(),
  bhk: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).default("newest"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(48).default(12),
});

export const browseListings = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => FiltersSchema.parse(data))
  .handler(async ({ data }) => {
    const admin = await adminClient();
    let q = admin
      .from("listings")
      .select("id, kind, listed_by_kind, name, locality, address, audience, starting_price, amenities, status, created_at, flat", { count: "exact" })
      .eq("status", "verified")
      .neq("kind", "pg"); // PG section discontinued

    if (data.kind) q = q.eq("kind", data.kind);
    if (data.audience && data.audience !== "any") q = q.eq("audience", data.audience);
    if (data.localities?.length) q = q.in("locality", data.localities);
    if (data.maxBudget) q = q.lte("starting_price", data.maxBudget);
    if (data.minBudget) q = q.gte("starting_price", data.minBudget);
    if (data.amenities?.length) q = q.contains("amenities", data.amenities);

    if (data.sort === "newest") q = q.order("created_at", { ascending: false });
    if (data.sort === "price-asc") q = q.order("starting_price", { ascending: true, nullsFirst: false });
    if (data.sort === "price-desc") q = q.order("starting_price", { ascending: false, nullsFirst: false });

    const from = (data.page - 1) * data.pageSize;
    q = q.range(from, from + data.pageSize - 1);

    const { data: rows, count, error } = await q;
    if (error) throw new Error(error.message);

    // Filter BHK in memory (jsonb)
    let filtered = rows ?? [];
    if (data.bhk?.length) {
      filtered = filtered.filter((r) => {
        const bhk = (r.flat as { bhk?: string } | null)?.bhk;
        return bhk && data.bhk!.includes(bhk);
      });
    }

    // Get first photo per listing
    const ids = filtered.map((r) => r.id);
    let photosMap: Record<string, string> = {};
    if (ids.length) {
      const { data: photos } = await admin
        .from("listing_photos")
        .select("listing_id, storage_path, sort_order")
        .in("listing_id", ids)
        .order("sort_order", { ascending: true });
      const firstByListing = new Map<string, string>();
      (photos ?? []).forEach((p) => {
        if (!firstByListing.has(p.listing_id)) firstByListing.set(p.listing_id, p.storage_path);
      });
      const paths = Array.from(firstByListing.values());
      const signed = await signPhotos(admin, paths);
      filtered.forEach((r) => {
        const path = firstByListing.get(r.id);
        if (path && signed[path]) photosMap[r.id] = signed[path];
      });
    }

    return {
      total: count ?? 0,
      page: data.page,
      pageSize: data.pageSize,
      results: filtered.map((r) => ({
        ...r,
        cover_url: photosMap[r.id] ?? null,
      })),
    };
  });

// ---------- Public: distinct localities for filter UI ----------
export const getLocalities = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await adminClient();
  const { data } = await admin.from("listings").select("locality").eq("status", "verified").not("locality", "is", null);
  const set = new Set<string>();
  (data ?? []).forEach((r) => { if (r.locality) set.add(r.locality); });
  return Array.from(set).sort();
});

// ---------- Public: full listing by id (only if verified, unless owner) ----------
export const getListing = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const admin = await adminClient();
    const { data: row, error } = await admin
      .from("listings")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;
    if (row.status !== "verified") return null;

    const [photosRes, videosRes, profileRes] = await Promise.all([
      admin.from("listing_photos").select("id, storage_path, sort_order, category").eq("listing_id", row.id).order("sort_order"),
      admin.from("listing_videos").select("id, storage_path").eq("listing_id", row.id),
      admin.from("profiles").select("display_name").eq("id", row.owner_id).maybeSingle(),
    ]);

    const allPaths = [
      ...(photosRes.data ?? []).map((p) => p.storage_path),
      ...(videosRes.data ?? []).map((v) => v.storage_path),
    ];
    const signed = await signPhotos(admin, allPaths);

    // Mask exact location for the public detail view. Address, maps_url and pincode
    // are revealed only via getMyLeadForListing after an admin verifies the Deal ID.
    return {
      ...row,
      address: null as string | null,
      maps_url: null as string | null,
      pincode: null as string | null,
      owner_display_name: profileRes.data?.display_name ?? null,
      photos: (photosRes.data ?? []).map((p) => ({ ...p, signed_url: signed[p.storage_path] })),
      videos: (videosRes.data ?? []).map((v) => ({ ...v, signed_url: signed[v.storage_path] })),
    };
  });

// ---------- Authenticated: my listings ----------
export const getMyListings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("listings")
      .select("id, kind, name, locality, status, starting_price, created_at, listed_by_kind")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const ids = (data ?? []).map((l) => l.id);
    let coverMap: Record<string, string> = {};
    let leadsMap: Record<string, number> = {};
    if (ids.length) {
      const admin = await adminClient();
      const [photosRes, leadsRes] = await Promise.all([
        admin.from("listing_photos").select("listing_id, storage_path, sort_order").in("listing_id", ids).order("sort_order"),
        admin.from("leads").select("listing_id").in("listing_id", ids),
      ]);
      const first = new Map<string, string>();
      (photosRes.data ?? []).forEach((p) => { if (!first.has(p.listing_id)) first.set(p.listing_id, p.storage_path); });
      const signed = await signPhotos(admin, Array.from(first.values()));
      first.forEach((path, lid) => { if (signed[path]) coverMap[lid] = signed[path]; });
      (leadsRes.data ?? []).forEach((l) => { leadsMap[l.listing_id] = (leadsMap[l.listing_id] ?? 0) + 1; });
    }

    return (data ?? []).map((l) => ({
      ...l,
      cover_url: coverMap[l.id] ?? null,
      leads_count: leadsMap[l.id] ?? 0,
    }));
  });

// ---------- Authenticated: my leads ----------
export const getMyIncomingLeads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("leads")
      .select("id, deal_id, name, phone, message, status, admin_verified_at, requester_confirmed_booking, owner_confirmed_booking, booking_confirmed_at, created_at, listing_id, listings!inner(name, owner_id)")
      .eq("listings.owner_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

// ---------- Authenticated: delete my listing ----------
export const deleteMyListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("listings").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Authenticated: claim owner/broker role ----------
export const claimRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ role: z.enum(["owner", "broker"]) }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("user_roles")
      .insert({ user_id: context.userId, role: data.role });
    // Ignore duplicate
    if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Authenticated: create listing draft (then upload media client-side) ----------
const CreateListingSchema = z.object({
  kind: z.enum(["owners-house", "flat", "room"]),
  listed_by_kind: z.enum(["owner", "broker"]),
  name: z.string().trim().min(2).max(120),
  address: z.string().trim().max(300).optional().nullable(),
  locality: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/).optional().nullable(),
  audience: z.enum(["boys", "girls", "any"]).optional().nullable(),
  maps_url: z.string().url().max(500).optional().nullable(),
  starting_price: z.number().int().positive().max(10000000).optional().nullable(),
  agency_name: z.string().trim().max(120).optional().nullable(),
  rera: z.string().trim().max(80).optional().nullable(),
  owner_lives_here: z.boolean().optional().nullable(),
  flat: z.record(z.string(), z.unknown()).optional().nullable(),
  room_types: z.array(z.record(z.string(), z.unknown())).optional().nullable(),
  owner_spaces: z.array(z.record(z.string(), z.unknown())).optional().nullable(),
  included: z.array(z.string()).optional().nullable(),
  extra_charges: z.array(z.string()).optional().nullable(),
  available_spaces: z.array(z.string()).optional().nullable(),
  amenities: z.array(z.string()).optional().nullable(),
  rules: z.record(z.string(), z.unknown()).optional().nullable(),
  food: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const createListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => CreateListingSchema.parse(data))
  .handler(async ({ data, context }) => {
    // Brokers cannot list owner's house
    if (data.kind === "owners-house" && data.listed_by_kind === "broker") {
      throw new Error("Brokers cannot list an Owner's House.");
    }
    // Ensure role exists
    await context.supabase
      .from("user_roles")
      .insert({ user_id: context.userId, role: data.listed_by_kind })
      .then(() => {}, () => {}); // ignore dup

    const { data: row, error } = await context.supabase
      .from("listings")
      .insert({
        owner_id: context.userId,
        kind: data.kind,
        listed_by_kind: data.listed_by_kind,
        name: data.name,
        address: data.address,
        locality: data.locality,
        pincode: data.pincode,
        audience: data.audience,
        maps_url: data.maps_url,
        starting_price: data.starting_price,
        agency_name: data.agency_name,
        rera: data.rera,
        owner_lives_here: data.owner_lives_here ?? false,
        flat: (data.flat ?? null) as any,
        room_types: (data.room_types ?? null) as any,
        owner_spaces: (data.owner_spaces ?? null) as any,
        included: data.included ?? null,
        extra_charges: data.extra_charges ?? null,
        available_spaces: data.available_spaces ?? null,
        amenities: data.amenities ?? null,
        rules: (data.rules ?? null) as any,
        food: (data.food ?? null) as any,
        status: "pending",
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

// ---------- Authenticated: register uploaded photo/video paths ----------
export const registerPhotos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      listing_id: z.string().uuid(),
      paths: z.array(z.string().min(1)).min(4).max(15),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    // RLS will reject if listing isn't owned by user
    const rows = data.paths.map((p, i) => ({
      listing_id: data.listing_id,
      storage_path: p,
      sort_order: i,
    }));
    const { error } = await context.supabase.from("listing_photos").insert(rows);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const registerVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ listing_id: z.string().uuid(), path: z.string().min(1) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("listing_videos")
      .insert({ listing_id: data.listing_id, storage_path: data.path });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Admin: assert admin role ----------
async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

async function findUserByEmail(
  admin: Awaited<ReturnType<typeof adminClient>>,
  email: string,
) {
  const target = email.trim().toLowerCase();
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(error.message);
    const hit = data.users.find((u) => (u.email ?? "").toLowerCase() === target);
    if (hit) return hit;
    if (data.users.length < 200) break;
  }
  return null;
}

// ---------- Admin: list every listing (with optional status filter) ----------
export const adminListListings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ status: z.enum(["pending", "verified", "rejected", "all"]).default("pending") }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    let q = admin
      .from("listings")
      .select("id, kind, listed_by_kind, name, locality, address, audience, starting_price, status, created_at, owner_id, agency_name, rera")
      .order("created_at", { ascending: false });
    if (data.status !== "all") q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);

    const ids = (rows ?? []).map((r) => r.id);
    const ownerIds = Array.from(new Set((rows ?? []).map((r) => r.owner_id).filter(Boolean)));
    let coverMap: Record<string, string> = {};
    let profMap: Record<string, { display_name: string | null; phone: string | null }> = {};
    if (ids.length) {
      const { data: photos } = await admin
        .from("listing_photos").select("listing_id, storage_path, sort_order")
        .in("listing_id", ids).order("sort_order");
      const first = new Map<string, string>();
      (photos ?? []).forEach((p) => { if (!first.has(p.listing_id)) first.set(p.listing_id, p.storage_path); });
      const signed = await signPhotos(admin, Array.from(first.values()));
      first.forEach((path, lid) => { if (signed[path]) coverMap[lid] = signed[path]; });
    }
    if (ownerIds.length) {
      const { data: profs } = await admin
        .from("profiles").select("id, display_name, phone").in("id", ownerIds);
      (profs ?? []).forEach((p) => { profMap[p.id] = { display_name: p.display_name, phone: p.phone }; });
    }
    return (rows ?? []).map((r) => ({
      ...r,
      cover_url: coverMap[r.id] ?? null,
      owner_name: profMap[r.owner_id]?.display_name ?? null,
      owner_phone: profMap[r.owner_id]?.phone ?? null,
    }));
  });

// ---------- Admin: set listing status (verify / reject / pending) ----------
export const adminSetListingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "verified", "rejected"]),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("listings").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Admin: delete any listing ----------
export const adminDeleteListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const { error } = await admin.from("listings").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Admin: grant role to user by email ----------
export const adminGrantRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      email: z.string().email(),
      role: z.enum(["owner", "broker", "admin"]),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const match = await findUserByEmail(admin, data.email);
    if (!match) throw new Error(`No account exists for ${data.email}. Ask them to sign in with Google once at /auth, then grant the role.`);
    const { error } = await admin.from("user_roles")
      .insert({ user_id: match.id, role: data.role });
    if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    return { ok: true, userId: match.id };
  });


// ---------- Admin: revoke role from user by email ----------
export const adminRevokeRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      email: z.string().email(),
      role: z.enum(["owner", "broker", "admin"]),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    // Never let admin revoke their own admin role accidentally
    if (data.role === "admin" && data.email.toLowerCase() === "chandoliajatin08@gmail.com") {
      throw new Error("Cannot revoke the primary admin's role.");
    }
    const admin = await adminClient();
    const match = await findUserByEmail(admin, data.email);
    if (!match) throw new Error(`No account exists for ${data.email}.`);

    const { error } = await admin.from("user_roles")
      .delete().eq("user_id", match.id).eq("role", data.role);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Admin: list users with their roles ----------
export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const all: Array<{ id: string; email: string | undefined; created_at: string | undefined }> = [];
    for (let page = 1; page <= 50; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw new Error(error.message);
      all.push(...data.users.map((u) => ({ id: u.id, email: u.email, created_at: u.created_at })));
      if (data.users.length < 200) break;
    }
    const ids = all.map((u) => u.id);
    const { data: roles } = await admin.from("user_roles").select("user_id, role").in("user_id", ids);
    const rolesByUser = new Map<string, string[]>();
    (roles ?? []).forEach((r) => {
      if (!rolesByUser.has(r.user_id)) rolesByUser.set(r.user_id, []);
      rolesByUser.get(r.user_id)!.push(r.role);
    });
    return all
      .filter((u) => u.email)
      .map((u) => ({
        id: u.id,
        email: u.email!,
        created_at: u.created_at,
        roles: rolesByUser.get(u.id) ?? [],
      }))
      .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
  });

// ---------- Admin: list all leads with listing + status ----------
export const adminListLeads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      status: z.enum(["pending", "admin_verified", "visited", "booked", "cancelled", "closed", "all"]).optional().default("pending"),
    }).parse(data ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    let q = admin
      .from("leads")
      .select("id, deal_id, name, phone, message, status, admin_verified_at, requester_confirmed_booking, owner_confirmed_booking, booking_confirmed_at, admin_notes, created_at, listing_id, requester_id, listings!inner(name, kind, locality, owner_id)")
      .order("created_at", { ascending: false });
    if (data.status !== "all") q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);

    const ownerIds = Array.from(new Set((rows ?? []).map((r: any) => r.listings?.owner_id).filter(Boolean)));
    let ownerMap: Record<string, { name: string | null; phone: string | null }> = {};
    if (ownerIds.length) {
      const { data: profs } = await admin.from("profiles").select("id, display_name, phone").in("id", ownerIds);
      (profs ?? []).forEach((p) => { ownerMap[p.id] = { name: p.display_name ?? null, phone: p.phone ?? null }; });
    }
    return (rows ?? []).map((r: any) => ({
      ...r,
      owner_name: r.listings?.owner_id ? ownerMap[r.listings.owner_id]?.name ?? null : null,
      owner_phone: r.listings?.owner_id ? ownerMap[r.listings.owner_id]?.phone ?? null : null,
    }));
  });

// ---------- Admin: update a lead's status / verification / notes ----------
export const adminUpdateLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      id: z.string().uuid(),
      action: z.enum(["verify", "unverify", "mark_visited", "mark_closed", "cancel", "reopen"]),
      admin_notes: z.string().max(1000).optional(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const patch: {
      status?: string;
      admin_verified_at?: string | null;
      admin_notes?: string;
    } = {};
    switch (data.action) {
      case "verify":
        patch.status = "admin_verified";
        patch.admin_verified_at = new Date().toISOString();
        break;
      case "unverify":
        patch.status = "pending";
        patch.admin_verified_at = null;
        break;
      case "mark_visited":
        patch.status = "visited";
        break;
      case "mark_closed":
        patch.status = "closed";
        break;
      case "cancel":
        patch.status = "cancelled";
        break;
      case "reopen":
        patch.status = "pending";
        break;
    }
    if (data.admin_notes !== undefined) patch.admin_notes = data.admin_notes;
    const { error } = await admin.from("leads").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
