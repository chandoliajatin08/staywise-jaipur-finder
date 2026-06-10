// Central listings store. No dummy data — real uploads only.
// Persisted to localStorage so user-uploaded listings survive refresh.

export type PropertyKind = "pg" | "owners-house" | "flat" | "room";
export type ListedByKind = "owner" | "broker";

export interface ListedBy {
  kind: ListedByKind;
  name?: string;
  agency?: string;
  rera?: string;
  phone?: string;
  email?: string;
  ownerLivesHere?: boolean;
  memberSince?: string;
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
}

export interface UploadedPhoto {
  url: string;
  category?: string;
}

export interface Listing {
  id: string;
  kind: PropertyKind;
  name?: string;
  address?: string;
  locality?: string;
  pincode?: string;
  audience?: "boys" | "girls" | "any";
  mapsUrl?: string;
  photos?: string[];
  photoMeta?: UploadedPhoto[];
  photosUploadedAt?: string;
  videoUrl?: string;
  status?: "pending" | "verified";
  createdAt?: string;

  listedBy?: ListedBy;

  // PG
  roomTypes?: RoomTypeRow[];
  included?: string[];
  extraCharges?: string[];

  // Owner's House
  availableSpaces?: string[];
  ownerSpaces?: OwnerSpaceRow[];

  // Flat
  flat?: FlatDetails;

  rules?: {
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
    powerBackupHours?: string;
    familyNote?: string;
    kitchenSharing?: string;
    custom?: string[];
  };

  agreement?: {
    minimumStay?: string;
    noticePeriod?: string;
    type?: string;
    depositRefundTimeline?: string;
  };

  amenities?: string[];
  amenityDetails?: {
    wifiSpeed?: string;
    parkingType?: string;
    laundry?: string;
  };

  food?: {
    mealsProvided?: boolean;
    mealType?: "veg" | "non-veg" | "both";
    meals?: string[];
    weeklyMenu?: { day: string; breakfast?: string; lunch?: string; dinner?: string }[];
    foodPhotos?: string[];
    notes?: string;
  };
}

const STORAGE_KEY = "staywise.listings.v1";

function load(): Listing[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Listing[]) : [];
  } catch {
    return [];
  }
}

function save(list: Listing[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

export function getListings(): Listing[] {
  return load();
}

export function getListing(id: string): Listing | undefined {
  return load().find((l) => l.id === id);
}

export function saveListing(listing: Listing): Listing {
  const list = load();
  const idx = list.findIndex((l) => l.id === listing.id);
  if (idx >= 0) list[idx] = listing;
  else list.push(listing);
  save(list);
  return listing;
}

export function generateListingId(): string {
  return `L-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}
