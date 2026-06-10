// Central listings store. No dummy data — real uploads only.
// When upload flow is added, listings get pushed here (or fetched from backend).

export type PropertyKind = "pg" | "owners-house" | "flat" | "room";
export type ListedByKind = "owner" | "broker";

export interface ListedBy {
  kind: ListedByKind;
  name?: string;
  agency?: string;
  rera?: string;
  ownerLivesHere?: boolean;
  memberSince?: string; // ISO date
}

export interface RoomTypeRow {
  type?: string;
  occupancy?: string;
  rentPerMonth?: number;
  deposit?: number;
  seatsAvailable?: number;
}

export interface OwnerSpaceRow {
  spaceType?: string;
  rentPerMonth?: number;
  deposit?: number;
  available?: boolean;
}

export interface Listing {
  id: string;
  kind: PropertyKind;
  name?: string;
  address?: string;
  locality?: string;
  mapsUrl?: string;
  photos?: string[];
  photosUploadedAt?: string;
  videoUrl?: string;

  listedBy?: ListedBy;

  // PG
  roomTypes?: RoomTypeRow[];
  included?: string[]; // wifi water electricity meals cleaning bedding
  extraCharges?: string[];

  // Owner's House
  availableSpaces?: string[]; // private-room, furnished-room, kitchen-access, portion, attached-bath, shared-bath
  ownerSpaces?: OwnerSpaceRow[];

  // Common rules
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

  amenities?: string[]; // wifi ac geyser laundry parking cctv power ro study attachedBath bedding meals kitchen tv

  food?: {
    mealsProvided?: boolean;
    mealType?: "veg" | "non-veg" | "both";
    meals?: string[]; // breakfast, lunch, dinner
    weeklyMenu?: { day: string; items: string }[];
    foodPhotos?: string[];
    notes?: string;
  };
}

const listings: Listing[] = [];

export function getListing(id: string): Listing | undefined {
  return listings.find((l) => l.id === id);
}
