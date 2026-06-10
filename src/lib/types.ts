// Domain types mirroring the listings table for typed client use.

export type PropertyKind = "pg" | "owners-house" | "flat" | "room";
export type ListedByKind = "owner" | "broker";
export type ListingStatus = "pending" | "verified" | "rejected";
export type Audience = "boys" | "girls" | "any";

export interface OccupancyTier {
  people?: number;
  rentPerMonth?: number;
}

export interface BhkPricing {
  bhk?: string;
  negotiable?: boolean;
  deposit?: number;
  tiers?: OccupancyTier[];
}

export interface FlatDetails {
  bhk?: string;
  floorNumber?: number;
  totalFloors?: number;
  lift?: boolean;
  facing?: string;
  balcony?: boolean;
  carpetArea?: number;
  furnishing?: string;
  rentPerMonth?: number;
  deposit?: number;
  available?: boolean;
  pricingTiers?: OccupancyTier[];
  bhkPricing?: BhkPricing[];
}

export interface RoomTypeRow {
  type?: string;
  occupancy?: string;
  rentPerMonth?: number;
  deposit?: number;
  countOfRooms?: number;
  seatsAvailable?: number;
}

export interface OwnerSpaceRow {
  spaceType?: string;
  rentPerMonth?: number;
  deposit?: number;
  available?: boolean;
}

export interface ListingRules {
  gateClosing?: string;
  noticePeriod?: string;
  agreementDuration?: string;
  noSmoking?: boolean;
  vegOnly?: boolean;
  visitorsAllowed?: boolean;
  smokingAllowed?: boolean;
  alcoholAllowed?: boolean;
  petsAllowed?: boolean;
  guestsOvernight?: boolean;
  societyRules?: string;
  parkingType?: string;
  custom?: string[];
}

export interface ListingFood {
  mealsProvided?: boolean;
  mealType?: "veg" | "non-veg" | "both";
  meals?: string[];
  notes?: string;
}

export interface ListingPhoto {
  id: string;
  storage_path: string;
  sort_order: number;
  signed_url?: string;
  category?: string | null;
}

export interface ListingVideo {
  id: string;
  storage_path: string;
  signed_url?: string;
}

export interface Listing {
  id: string;
  owner_id: string;
  kind: PropertyKind;
  listed_by_kind: ListedByKind;
  name: string | null;
  address: string | null;
  locality: string | null;
  pincode: string | null;
  audience: Audience | null;
  maps_url: string | null;
  status: ListingStatus;
  starting_price: number | null;
  agency_name: string | null;
  rera: string | null;
  owner_lives_here: boolean | null;
  flat: FlatDetails | null;
  room_types: RoomTypeRow[] | null;
  owner_spaces: OwnerSpaceRow[] | null;
  included: string[] | null;
  extra_charges: string[] | null;
  available_spaces: string[] | null;
  amenities: string[] | null;
  amenity_details: Record<string, unknown> | null;
  rules: ListingRules | null;
  agreement: Record<string, unknown> | null;
  food: ListingFood | null;
  created_at: string;
  updated_at: string;
  photos?: ListingPhoto[];
  videos?: ListingVideo[];
  owner_display_name?: string | null;
}

export const KIND_LABELS: Record<PropertyKind, string> = {
  pg: "PG",
  "owners-house": "Owner's House",
  flat: "Flat",
  room: "Room with Kitchen",
};

export const KIND_PATHS: Record<PropertyKind, string> = {
  pg: "/pg",
  "owners-house": "/owners-house",
  flat: "/flat",
  room: "/flat",
};
