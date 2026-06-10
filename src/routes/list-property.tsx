import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Home, Handshake, ArrowLeft, ArrowRight, Plus, Trash2, Check, Upload,
  Building2, Users, ImagePlus, Video, CheckCircle2, FileText,
} from "lucide-react";
import { Navbar } from "@/components/staywise/Navbar";
import { Footer } from "@/components/staywise/Footer";
import { WhatsAppFab } from "@/components/staywise/WhatsAppFab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  saveListing, generateListingId, type Listing, type PropertyKind, type ListedByKind,
  type RoomTypeRow,
} from "@/lib/listings";

export const Route = createFileRoute("/list-property")({
  head: () => ({
    meta: [
      { title: "List Your Property — StayWise Jaipur" },
      { name: "description", content: "List your PG, Owner's House or Flat on StayWise. Free to list — only ₹2,000 when a tenant joins." },
    ],
  }),
  component: ListPropertyPage,
});

const JAIPUR_LOCALITIES = [
  "Vaishali Nagar", "Mansarovar", "Malviya Nagar", "C-Scheme",
  "Raja Park", "Sodala", "Jagatpura", "Pratap Nagar",
  "Shyam Nagar", "Tonk Road", "Ajmer Road", "Other",
];

interface FormState {
  // Step 1
  role: ListedByKind | null;
  fullName: string;
  agency: string;
  phone: string;
  email: string;
  rera: string;
  // Step 2
  kind: PropertyKind | null;
  // Step 3
  name: string;
  address: string;
  locality: string;
  pincode: string;
  audience: "boys" | "girls" | "any" | "";
  // Step 4
  roomTypes: RoomTypeRow[];
  flat: {
    bhk: string; rentPerMonth: string; deposit: string; available: "" | "yes" | "no";
  };
  included: string[];
  extraCharges: string;
  // Step 5
  rules: {
    gateClosing: string;
    visitorsAllowed: "" | "yes" | "no";
    smokingAllowed: "" | "yes" | "no";
    alcoholAllowed: "" | "yes" | "no";
    petsAllowed: "" | "yes" | "no";
    foodPreference: "" | "veg" | "any";
    customRules: string;
    flatPets: "" | "yes" | "no";
    flatGuests: "" | "yes" | "no";
    societyRules: string;
  };
  agreement: {
    minimumStay: string;
    noticePeriod: string;
    type: string;
    depositRefundTimeline: string;
  };
  // Step 6
  amenities: string[];
  wifiSpeed: string;
  parkingType: string;
  laundryType: string;
  // Step 7
  food: {
    mealType: "" | "veg" | "non-veg" | "both";
    meals: string[];
    menu: { day: string; breakfast: string; lunch: string; dinner: string }[];
    photos: string[];
  };
  // Step 8
  photos: { url: string; category: string }[];
  videoUrl: string;
  // Step 9
  commissionAgreed: boolean;
}

const initialForm: FormState = {
  role: null, fullName: "", agency: "", phone: "", email: "", rera: "",
  kind: null,
  name: "", address: "", locality: "", pincode: "", audience: "",
  roomTypes: [{}],
  flat: { bhk: "", rentPerMonth: "", deposit: "", available: "" },
  included: [], extraCharges: "",
  rules: {
    gateClosing: "", visitorsAllowed: "", smokingAllowed: "", alcoholAllowed: "",
    petsAllowed: "", foodPreference: "", customRules: "",
    flatPets: "", flatGuests: "", societyRules: "",
  },
  agreement: { minimumStay: "", noticePeriod: "", type: "", depositRefundTimeline: "" },
  amenities: [], wifiSpeed: "", parkingType: "", laundryType: "",
  food: {
    mealType: "", meals: [],
    menu: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => ({ day: d, breakfast: "", lunch: "", dinner: "" })),
    photos: [],
  },
  photos: [],
  videoUrl: "",
  commissionAgreed: false,
};

function ListPropertyPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [step, setStep] = useState(1);
  const [published, setPublished] = useState<string | null>(null);

  const hasMeals = form.included.includes("meals");
  // Step 7 (food) only when meals selected and not Flat
  const steps = useMemo(() => {
    const base = [
      { n: 1, title: "Who You Are" },
      { n: 2, title: "Property Type" },
      { n: 3, title: "Basic Details" },
      { n: 4, title: "Pricing" },
      { n: 5, title: "Rules" },
      { n: 6, title: "Amenities" },
    ];
    if (hasMeals && form.kind !== "flat") base.push({ n: 7, title: "Food" });
    base.push({ n: 8, title: "Photos" });
    base.push({ n: 9, title: "Review" });
    return base;
  }, [hasMeals, form.kind]);

  const currentIdx = steps.findIndex((s) => s.n === step);

  const goNext = () => {
    const next = steps[currentIdx + 1];
    if (next) setStep(next.n);
  };
  const goBack = () => {
    const prev = steps[currentIdx - 1];
    if (prev) setStep(prev.n);
  };

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const canNext = useMemo(() => {
    switch (step) {
      case 1: return !!form.role && form.fullName.trim() && form.phone.trim() &&
        (form.role === "owner" || form.agency.trim());
      case 2: return !!form.kind && !(form.kind === "owners-house" && form.role === "broker");
      case 3: return form.name.trim() && form.address.trim() && form.locality && form.pincode.trim();
      default: return true;
    }
  }, [step, form]);

  const publish = () => {
    if (!form.commissionAgreed || !form.kind || !form.role) return;
    const id = generateListingId();
    const listing: Listing = {
      id,
      kind: form.kind,
      name: form.name || undefined,
      address: form.address || undefined,
      locality: form.locality || undefined,
      pincode: form.pincode || undefined,
      audience: form.audience || undefined,
      status: "pending",
      createdAt: new Date().toISOString(),
      photosUploadedAt: form.photos.length ? new Date().toISOString() : undefined,
      photos: form.photos.length ? form.photos.map((p) => p.url) : undefined,
      photoMeta: form.photos.length ? form.photos : undefined,
      videoUrl: form.videoUrl || undefined,
      listedBy: {
        kind: form.role,
        name: form.fullName || undefined,
        agency: form.role === "broker" ? form.agency || undefined : undefined,
        rera: form.role === "broker" && form.rera ? form.rera : undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
        ownerLivesHere: form.kind === "owners-house" || undefined,
        memberSince: new Date().toISOString(),
      },
      included: form.included.length ? form.included : undefined,
      extraCharges: form.extraCharges ? [form.extraCharges] : undefined,
      amenities: form.amenities.length ? form.amenities : undefined,
      amenityDetails: (form.wifiSpeed || form.parkingType || form.laundryType) ? {
        wifiSpeed: form.wifiSpeed || undefined,
        parkingType: form.parkingType || undefined,
        laundry: form.laundryType || undefined,
      } : undefined,
      agreement: agreementOrUndef(form.agreement),
    };

    if (form.kind === "pg" || form.kind === "owners-house") {
      const cleaned = form.roomTypes
        .map(cleanRoomRow)
        .filter((r) => Object.keys(r).length > 0);
      if (cleaned.length) listing.roomTypes = cleaned;
      listing.rules = {
        gateClosing: form.rules.gateClosing || undefined,
        visitorsAllowed: yn(form.rules.visitorsAllowed),
        smokingAllowed: yn(form.rules.smokingAllowed),
        alcoholAllowed: yn(form.rules.alcoholAllowed),
        petsAllowed: yn(form.rules.petsAllowed),
        vegOnly: form.rules.foodPreference === "veg" || undefined,
        custom: form.rules.customRules ? [form.rules.customRules] : undefined,
      };
    } else if (form.kind === "flat") {
      listing.flat = {
        bhk: form.flat.bhk || undefined,
        rentPerMonth: numOrUndef(form.flat.rentPerMonth),
        deposit: numOrUndef(form.flat.deposit),
        available: form.flat.available === "" ? undefined : form.flat.available === "yes",
      };
      listing.rules = {
        petsAllowed: yn(form.rules.flatPets),
        guestsOvernight: yn(form.rules.flatGuests),
        societyRules: form.rules.societyRules || undefined,
      };
    }

    if (hasMeals && form.kind !== "flat") {
      const menu = form.food.menu.filter((m) => m.breakfast || m.lunch || m.dinner);
      listing.food = {
        mealsProvided: true,
        mealType: form.food.mealType || undefined,
        meals: form.food.meals.length ? form.food.meals : undefined,
        weeklyMenu: menu.length ? menu : undefined,
        foodPhotos: form.food.photos.length ? form.food.photos : undefined,
      };
    }

    // Trim empty rules object
    if (listing.rules && Object.values(listing.rules).every((v) => v == null || (Array.isArray(v) && !v.length))) {
      listing.rules = undefined;
    }

    saveListing(listing);
    setPublished(id);
  };

  if (published) {
    return (
      <Shell>
        <SuccessScreen id={published} onAnother={() => { setForm(initialForm); setStep(1); setPublished(null); }} onGo={() => navigate({ to: "/search" })} />
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <ProgressBar steps={steps} current={step} />

        <div className="mt-8 rounded-2xl bg-white ring-1 ring-border p-6 sm:p-8">
          {step === 1 && <Step1 form={form} set={set} />}
          {step === 2 && <Step2 form={form} set={set} />}
          {step === 3 && <Step3 form={form} set={set} />}
          {step === 4 && <Step4 form={form} set={set} />}
          {step === 5 && <Step5 form={form} set={set} />}
          {step === 6 && <Step6 form={form} set={set} />}
          {step === 7 && <Step7 form={form} set={set} />}
          {step === 8 && <Step8 form={form} set={set} />}
          {step === 9 && <Step9 form={form} set={set} onJump={setStep} />}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
            <Button
              variant="ghost" onClick={goBack} disabled={currentIdx === 0}
              className="text-navy"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            {step === 9 ? (
              <Button
                onClick={publish}
                disabled={!form.commissionAgreed}
                className="bg-orange hover:bg-orange/90 text-white"
              >
                Publish Listing <Check className="w-4 h-4 ml-1.5" />
              </Button>
            ) : (
              <Button
                onClick={goNext}
                disabled={!canNext}
                className="bg-indigo hover:bg-indigo/90 text-white"
              >
                Next <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function ProgressBar({ steps, current }: { steps: { n: number; title: string }[]; current: number }) {
  const currentIdx = steps.findIndex((s) => s.n === current);
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Step {currentIdx + 1} of {steps.length}</span>
        <span className="font-medium text-navy">{steps[currentIdx]?.title}</span>
      </div>
      <div className="mt-3 flex items-center">
        {steps.map((s, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <div key={s.n} className="flex items-center flex-1 last:flex-none">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                done ? "bg-mint text-white" : active ? "bg-indigo text-white" : "bg-secondary text-muted-foreground"
              }`}>
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${i < currentIdx ? "bg-mint" : "bg-border"}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Steps ----------------

function StepHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl sm:text-2xl font-bold text-navy">{title}</h2>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

type SetFn = <K extends keyof FormState>(k: K, v: FormState[K]) => void;

function Step1({ form, set }: { form: FormState; set: SetFn }) {
  return (
    <div>
      <StepHeader title="Who are you?" sub="Tell us a bit about yourself so we can list your property." />
      <div className="grid sm:grid-cols-2 gap-4">
        <RoleCard
          icon={Home} title="I am the Owner"
          desc="I own this property and want to list it directly."
          active={form.role === "owner"}
          onClick={() => set("role", "owner")}
          tone="mint"
        />
        <RoleCard
          icon={Handshake} title="I am a Broker"
          desc="I list properties on behalf of owners."
          active={form.role === "broker"}
          onClick={() => set("role", "broker")}
          tone="indigo"
        />
      </div>

      {form.role && (
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          <Field label="Full name" required>
            <Input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
          </Field>
          {form.role === "broker" && (
            <Field label="Agency / firm name" required>
              <Input value={form.agency} onChange={(e) => set("agency", e.target.value)} />
            </Field>
          )}
          <Field label="Phone number (OTP verify)" required>
            <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="Email (optional)">
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          {form.role === "broker" && (
            <Field label="RERA number (optional)" hint="Adding RERA gives you Verified Broker badge on your listings." full>
              <Input value={form.rera} onChange={(e) => set("rera", e.target.value)} />
            </Field>
          )}
        </div>
      )}
    </div>
  );
}

function Step2({ form, set }: { form: FormState; set: SetFn }) {
  const isBroker = form.role === "broker";
  return (
    <div>
      <StepHeader title="What are you listing?" />
      <div className="grid sm:grid-cols-3 gap-4">
        <KindCard
          icon={Building2} title="PG" emoji="🏨"
          desc="Managed accommodation, multiple rooms, common areas."
          active={form.kind === "pg"}
          onClick={() => set("kind", "pg")}
        />
        <KindCard
          icon={Home} title="Owner's House" emoji="🏠"
          desc="You live here and are renting out a room or portion of your home."
          active={form.kind === "owners-house"}
          onClick={() => !isBroker && set("kind", "owners-house")}
          disabled={isBroker}
          disabledNote="Only owners can list Owner's House properties"
        />
        <KindCard
          icon={Building2} title="Flat" emoji="🏢"
          desc="Independent flat or room with kitchen — you don't live here."
          active={form.kind === "flat"}
          onClick={() => set("kind", "flat")}
        />
      </div>
    </div>
  );
}

function Step3({ form, set }: { form: FormState; set: SetFn }) {
  return (
    <div>
      <StepHeader title="Basic Details" />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Property name or title" required full>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Sunrise PG / Sharma Residency" />
        </Field>
        <Field label="Full address" required full>
          <Textarea value={form.address} onChange={(e) => set("address", e.target.value)} rows={2} />
        </Field>
        <Field label="Locality in Jaipur" required>
          <Select value={form.locality} onValueChange={(v) => set("locality", v)}>
            <SelectTrigger><SelectValue placeholder="Select locality" /></SelectTrigger>
            <SelectContent>
              {JAIPUR_LOCALITIES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Pincode" required>
          <Input value={form.pincode} onChange={(e) => set("pincode", e.target.value)} maxLength={6} />
        </Field>
        <Field label="For whom" full>
          <Chips
            value={form.audience}
            onChange={(v) => set("audience", v as FormState["audience"])}
            options={[{ v: "boys", label: "Boys" }, { v: "girls", label: "Girls" }, { v: "any", label: "Any" }]}
          />
        </Field>
      </div>
    </div>
  );
}

function Step4({ form, set }: { form: FormState; set: SetFn }) {
  const isFlat = form.kind === "flat";
  const showMeals = !isFlat;

  const updateRoom = (idx: number, patch: Partial<RoomTypeRow>) => {
    const next = [...form.roomTypes];
    next[idx] = { ...next[idx], ...patch };
    set("roomTypes", next);
  };
  const addRoom = () => set("roomTypes", [...form.roomTypes, {}]);
  const removeRoom = (idx: number) => set("roomTypes", form.roomTypes.filter((_, i) => i !== idx));

  return (
    <div>
      <StepHeader title="Pricing & Availability" />
      {isFlat ? (
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="BHK type">
            <Select value={form.flat.bhk} onValueChange={(v) => set("flat", { ...form.flat, bhk: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["Single Room","1RK","1BHK","2BHK","3BHK","4BHK+"].map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Currently available">
            <Chips
              value={form.flat.available}
              onChange={(v) => set("flat", { ...form.flat, available: v as "yes" | "no" })}
              options={[{ v: "yes", label: "Yes" }, { v: "no", label: "No" }]}
            />
          </Field>
          <Field label="Monthly rent (₹)">
            <Input type="number" value={form.flat.rentPerMonth} onChange={(e) => set("flat", { ...form.flat, rentPerMonth: e.target.value })} />
          </Field>
          <Field label="Security deposit (₹)">
            <Input type="number" value={form.flat.deposit} onChange={(e) => set("flat", { ...form.flat, deposit: e.target.value })} />
          </Field>
        </div>
      ) : (
        <div className="space-y-3">
          {form.roomTypes.map((r, i) => (
            <div key={i} className="rounded-xl ring-1 ring-border p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-navy">Room type {i + 1}</div>
                {form.roomTypes.length > 1 && (
                  <button onClick={() => removeRoom(i)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Room type name">
                  <Input value={r.type ?? ""} onChange={(e) => updateRoom(i, { type: e.target.value })} placeholder="e.g. Deluxe AC Room" />
                </Field>
                <Field label="Occupancy">
                  <Select value={r.occupancy ?? ""} onValueChange={(v) => updateRoom(i, { occupancy: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {["Single","Double","Triple"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Monthly rent (₹)">
                  <Input type="number" value={r.rentPerMonth ?? ""} onChange={(e) => updateRoom(i, { rentPerMonth: e.target.value ? +e.target.value : undefined })} />
                </Field>
                <Field label="Security deposit (₹)">
                  <Input type="number" value={r.deposit ?? ""} onChange={(e) => updateRoom(i, { deposit: e.target.value ? +e.target.value : undefined })} />
                </Field>
                <Field label="Number of such rooms">
                  <Input type="number" value={r.countOfRooms ?? ""} onChange={(e) => updateRoom(i, { countOfRooms: e.target.value ? +e.target.value : undefined })} />
                </Field>
                <Field label="Currently available seats">
                  <Input type="number" value={r.seatsAvailable ?? ""} onChange={(e) => updateRoom(i, { seatsAvailable: e.target.value ? +e.target.value : undefined })} />
                </Field>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addRoom} className="w-full">
            <Plus className="w-4 h-4 mr-1.5" /> Add another room type
          </Button>
        </div>
      )}

      <div className="mt-6">
        <Label className="text-sm font-medium text-navy">What is included in rent</Label>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {[
            { v: "wifi", label: "WiFi" }, { v: "water", label: "Water" }, { v: "electricity", label: "Electricity" },
            ...(showMeals ? [{ v: "meals", label: "Meals" }] : []),
            { v: "cleaning", label: "Cleaning" }, { v: "bedding", label: "Bedding" },
          ].map((o) => (
            <CheckChip key={o.v} label={o.label}
              checked={form.included.includes(o.v)}
              onChange={(c) => set("included", c ? [...form.included, o.v] : form.included.filter((x) => x !== o.v))}
            />
          ))}
        </div>
      </div>

      <Field label="Extra charges (optional)" full className="mt-6">
        <Input value={form.extraCharges} onChange={(e) => set("extraCharges", e.target.value)} placeholder="Anything charged separately" />
      </Field>
    </div>
  );
}

function Step5({ form, set }: { form: FormState; set: SetFn }) {
  const isFlat = form.kind === "flat";
  const r = form.rules;
  const updR = (patch: Partial<typeof r>) => set("rules", { ...r, ...patch });
  const ag = form.agreement;
  const updA = (patch: Partial<typeof ag>) => set("agreement", { ...ag, ...patch });

  return (
    <div>
      <StepHeader title="Rules & Agreement" />
      {!isFlat ? (
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Gate closing time">
            <Input type="time" value={r.gateClosing} onChange={(e) => updR({ gateClosing: e.target.value })} />
          </Field>
          <YesNo label="Visitors allowed" value={r.visitorsAllowed} onChange={(v) => updR({ visitorsAllowed: v })} />
          <YesNo label="Smoking" value={r.smokingAllowed} onChange={(v) => updR({ smokingAllowed: v })} yes="Allowed" no="Not allowed" />
          <YesNo label="Alcohol" value={r.alcoholAllowed} onChange={(v) => updR({ alcoholAllowed: v })} yes="Allowed" no="Not allowed" />
          <YesNo label="Pets" value={r.petsAllowed} onChange={(v) => updR({ petsAllowed: v })} yes="Allowed" no="Not allowed" />
          <Field label="Food preference">
            <Chips
              value={r.foodPreference}
              onChange={(v) => updR({ foodPreference: v as "veg" | "any" })}
              options={[{ v: "veg", label: "Veg only" }, { v: "any", label: "No restriction" }]}
            />
          </Field>
          <Field label="Custom rules" full>
            <Textarea rows={3} value={r.customRules} onChange={(e) => updR({ customRules: e.target.value })} />
          </Field>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          <YesNo label="Pets" value={r.flatPets} onChange={(v) => updR({ flatPets: v })} />
          <YesNo label="Guests overnight" value={r.flatGuests} onChange={(v) => updR({ flatGuests: v })} />
          <Field label="Society rules (optional)" full>
            <Textarea rows={3} value={r.societyRules} onChange={(e) => updR({ societyRules: e.target.value })} />
          </Field>
        </div>
      )}

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="text-sm font-semibold text-navy mb-4">Agreement</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Minimum stay">
            <Select value={ag.minimumStay} onValueChange={(v) => updA({ minimumStay: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["1 month","3 months","6 months","11 months","No minimum"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Notice period">
            <Select value={ag.noticePeriod} onValueChange={(v) => updA({ noticePeriod: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["15 days","1 month","2 months"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Agreement type">
            <Select value={ag.type} onValueChange={(v) => updA({ type: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["Notarized","Rent receipt","Digital","Verbal"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Deposit refund timeline">
            <Select value={ag.depositRefundTimeline} onValueChange={(v) => updA({ depositRefundTimeline: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["15 days","30 days","60 days"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </div>
    </div>
  );
}

function Step6({ form, set }: { form: FormState; set: SetFn }) {
  const isFlat = form.kind === "flat";
  const base = [
    { v: "wifi", label: "WiFi", icon: "📶" },
    { v: "ac", label: "AC", icon: "❄️" },
    { v: "geyser", label: "Geyser", icon: "🚿" },
    { v: "parking", label: "Parking", icon: "🅿️" },
    { v: "cctv", label: "CCTV", icon: "📷" },
    { v: "power", label: "Power Backup", icon: "⚡" },
    { v: "ro", label: "RO Water", icon: "💧" },
    { v: "laundry", label: "Laundry", icon: "👕" },
  ];
  const pgExtras = [
    { v: "study", label: "Study Table", icon: "📚" },
    { v: "bedding", label: "Bedding", icon: "🛏" },
    { v: "attachedBath", label: "Attached Bathroom", icon: "🚪" },
    { v: "tv", label: "TV in common area", icon: "📺" },
  ];
  const flatExtras = [
    { v: "gym", label: "Gym", icon: "🏋️" },
    { v: "lift", label: "Lift", icon: "🛗" },
    { v: "modular", label: "Modular Kitchen", icon: "🍳" },
    { v: "balcony", label: "Balcony", icon: "🌿" },
  ];
  const list = [...base, ...(isFlat ? flatExtras : pgExtras)];

  const toggle = (v: string) => {
    const has = form.amenities.includes(v);
    set("amenities", has ? form.amenities.filter((x) => x !== v) : [...form.amenities, v]);
  };

  return (
    <div>
      <StepHeader title="Amenities" sub="Select what is available at this property." />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {list.map((a) => {
          const active = form.amenities.includes(a.v);
          return (
            <button key={a.v} type="button" onClick={() => toggle(a.v)}
              className={`flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-left ring-1 ${
                active ? "bg-indigo/10 ring-indigo text-indigo" : "bg-white ring-border text-navy hover:ring-indigo"
              }`}>
              <span className="text-base">{a.icon}</span> {a.label}
              {active && <Check className="w-4 h-4 ml-auto" />}
            </button>
          );
        })}
      </div>
      <div className="mt-6 grid sm:grid-cols-3 gap-4">
        {form.amenities.includes("wifi") && (
          <Field label="WiFi speed">
            <Input value={form.wifiSpeed} onChange={(e) => set("wifiSpeed", e.target.value)} placeholder="e.g. 100 Mbps" />
          </Field>
        )}
        {form.amenities.includes("parking") && (
          <Field label="Parking type">
            <Select value={form.parkingType} onValueChange={(v) => set("parkingType", v)}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["2-wheeler","4-wheeler","Both"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}
        {form.amenities.includes("laundry") && (
          <Field label="Laundry">
            <Select value={form.laundryType} onValueChange={(v) => set("laundryType", v)}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {["In-house","Outside","None"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}
      </div>
    </div>
  );
}

function Step7({ form, set }: { form: FormState; set: SetFn }) {
  const f = form.food;
  const upd = (patch: Partial<typeof f>) => set("food", { ...f, ...patch });
  const toggleMeal = (m: string) => {
    upd({ meals: f.meals.includes(m) ? f.meals.filter((x) => x !== m) : [...f.meals, m] });
  };
  const updMenuRow = (i: number, patch: Partial<typeof f.menu[number]>) => {
    const next = [...f.menu];
    next[i] = { ...next[i], ...patch };
    upd({ menu: next });
  };
  const onPhotos = async (files: FileList | null) => {
    if (!files) return;
    const urls = await Promise.all(Array.from(files).map(fileToDataUrl));
    upd({ photos: [...f.photos, ...urls] });
  };
  return (
    <div>
      <StepHeader title="Food Details" />
      <Field label="Meal type">
        <Chips
          value={f.mealType}
          onChange={(v) => upd({ mealType: v as "veg" | "non-veg" | "both" })}
          options={[
            { v: "veg", label: "Veg" }, { v: "non-veg", label: "Non-veg" }, { v: "both", label: "Both" },
          ]}
        />
      </Field>
      <div className="mt-6">
        <Label className="text-sm font-medium text-navy">Which meals provided</Label>
        <div className="mt-3 flex flex-wrap gap-2">
          {["breakfast","lunch","dinner"].map((m) => (
            <CheckChip key={m} label={m.charAt(0).toUpperCase() + m.slice(1)}
              checked={f.meals.includes(m)} onChange={() => toggleMeal(m)} />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <Label className="text-sm font-medium text-navy">Sample weekly menu (optional)</Label>
        <p className="text-xs text-muted-foreground mt-1">Fill what you can, leave rest empty.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm min-w-[520px]">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 pr-2 font-medium">Day</th>
                <th className="py-2 pr-2 font-medium">Breakfast</th>
                <th className="py-2 pr-2 font-medium">Lunch</th>
                <th className="py-2 font-medium">Dinner</th>
              </tr>
            </thead>
            <tbody>
              {f.menu.map((m, i) => (
                <tr key={m.day}>
                  <td className="py-1 pr-2 text-navy font-medium">{m.day}</td>
                  <td className="py-1 pr-2"><Input className="h-9" value={m.breakfast} onChange={(e) => updMenuRow(i, { breakfast: e.target.value })} /></td>
                  <td className="py-1 pr-2"><Input className="h-9" value={m.lunch} onChange={(e) => updMenuRow(i, { lunch: e.target.value })} /></td>
                  <td className="py-1"><Input className="h-9" value={m.dinner} onChange={(e) => updMenuRow(i, { dinner: e.target.value })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6">
        <Label className="text-sm font-medium text-navy">Food photos (optional)</Label>
        <UploadArea onFiles={onPhotos} hint="Upload photos of the food you serve." />
        {f.photos.length > 0 && (
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
            {f.photos.map((p, i) => <img key={i} src={p} alt="" className="w-full h-20 object-cover rounded-lg" />)}
          </div>
        )}
      </div>
    </div>
  );
}

function Step8({ form, set }: { form: FormState; set: SetFn }) {
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    const urls = await Promise.all(Array.from(files).map(fileToDataUrl));
    set("photos", [...form.photos, ...urls.map((url) => ({ url, category: "Room" }))]);
  };
  const setCategory = (i: number, category: string) => {
    const next = [...form.photos];
    next[i] = { ...next[i], category };
    set("photos", next);
  };
  const remove = (i: number) => set("photos", form.photos.filter((_, idx) => idx !== i));

  return (
    <div>
      <StepHeader title="Photos & Video" />
      <div className="rounded-xl bg-indigo/5 ring-1 ring-indigo/20 p-4 text-sm space-y-1">
        <div className="font-medium text-navy">Minimum 5 photos required to get the Verified badge.</div>
        <div className="text-muted-foreground">Photos will be timestamped automatically on upload.</div>
      </div>

      <div className="mt-5">
        <UploadArea onFiles={onFiles} hint="Drag and drop or click to upload" icon={ImagePlus} />
        {form.photos.length > 0 && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {form.photos.map((p, i) => (
              <div key={i} className="rounded-lg overflow-hidden ring-1 ring-border bg-white">
                <img src={p.url} alt="" className="w-full h-32 object-cover" />
                <div className="p-2 flex items-center gap-2">
                  <Select value={p.category} onValueChange={(v) => setCategory(i, v)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Room","Bathroom","Kitchen","Common Area","Building","Other"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <button onClick={() => remove(i)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <Field label="Video tour link (YouTube / Drive)" full>
          <div className="relative">
            <Video className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9" value={form.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://..." />
          </div>
        </Field>
      </div>
    </div>
  );
}

function Step9({ form, set, onJump }: { form: FormState; set: SetFn; onJump: (n: number) => void }) {
  const Section = ({ title, step, children }: { title: string; step: number; children: React.ReactNode }) => (
    <div className="rounded-xl ring-1 ring-border p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-navy">{title}</h3>
        <button onClick={() => onJump(step)} className="text-xs text-indigo font-medium hover:underline">Edit</button>
      </div>
      <div className="text-sm text-muted-foreground space-y-1">{children}</div>
    </div>
  );

  return (
    <div>
      <StepHeader title="Review & Publish" sub="Confirm the details below. You can edit any section." />
      <div className="grid sm:grid-cols-2 gap-3">
        <Section title="You" step={1}>
          <div>{form.role === "owner" ? "Owner" : "Broker"} — {form.fullName}</div>
          {form.agency && <div>{form.agency}</div>}
          <div>{form.phone}</div>
          {form.rera && <div>RERA: {form.rera}</div>}
        </Section>
        <Section title="Property" step={2}>
          <div>{labelKind(form.kind)}</div>
        </Section>
        <Section title="Basic" step={3}>
          <div>{form.name}</div>
          <div>{form.address}, {form.locality}, {form.pincode}</div>
          {form.audience && <div>For: {form.audience}</div>}
        </Section>
        <Section title="Pricing" step={4}>
          {form.kind === "flat" ? (
            <div>{form.flat.bhk} • ₹{form.flat.rentPerMonth || "—"}/mo</div>
          ) : (
            <div>{form.roomTypes.length} room type{form.roomTypes.length === 1 ? "" : "s"}</div>
          )}
          {form.included.length > 0 && <div>Included: {form.included.join(", ")}</div>}
        </Section>
        <Section title="Rules & Agreement" step={5}>
          <div>{form.agreement.minimumStay} min • {form.agreement.noticePeriod} notice</div>
        </Section>
        <Section title="Amenities" step={6}>
          <div>{form.amenities.length} selected</div>
        </Section>
        {form.included.includes("meals") && form.kind !== "flat" && (
          <Section title="Food" step={7}>
            <div>{form.food.mealType} • {form.food.meals.join(", ")}</div>
          </Section>
        )}
        <Section title="Photos" step={8}>
          <div>{form.photos.length} photo{form.photos.length === 1 ? "" : "s"}{form.videoUrl ? " • Video provided" : ""}</div>
        </Section>
      </div>

      <label className="mt-6 flex items-start gap-3 rounded-xl bg-orange/5 ring-1 ring-orange/20 p-4 text-sm">
        <Checkbox checked={form.commissionAgreed} onCheckedChange={(c) => set("commissionAgreed", !!c)} className="mt-0.5" />
        <span className="text-navy">
          I agree StayWise charges ₹2,000 when a tenant joins through this platform.
          I will not ask tenants to contact me outside StayWise to bypass this.
          Deal IDs are binding proof of lead.
        </span>
      </label>
    </div>
  );
}

function SuccessScreen({ id, onAnother, onGo }: { id: string; onAnother: () => void; onGo: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-mint/10 flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-mint" />
      </div>
      <h1 className="mt-6 text-2xl sm:text-3xl font-bold text-navy">Your listing has been submitted</h1>
      <p className="mt-3 text-muted-foreground">
        Our team will verify your photos and details within 24 hours.
        You will receive a call for confirmation.
      </p>
      <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange/10 text-orange px-4 py-2 text-sm font-medium">
        <FileText className="w-4 h-4" /> Listing ID: {id}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Until verified your listing shows as <span className="font-semibold text-navy">PENDING</span> to searchers.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={onGo} className="bg-navy hover:bg-navy/90 text-white">Go to Listings</Button>
        <Button variant="outline" onClick={onAnother}>List Another Property</Button>
      </div>
    </div>
  );
}

// ---------------- Small UI helpers ----------------

function Field({ label, required, hint, children, full, className }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode; full?: boolean; className?: string;
}) {
  return (
    <div className={`${full ? "sm:col-span-2" : ""} ${className ?? ""}`}>
      <Label className="text-sm font-medium text-navy">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function RoleCard({ icon: Icon, title, desc, active, onClick, tone }: {
  icon: typeof Home; title: string; desc: string; active: boolean; onClick: () => void; tone: "mint" | "indigo";
}) {
  return (
    <button type="button" onClick={onClick}
      className={`text-left rounded-2xl p-6 ring-2 transition-colors ${
        active ? (tone === "mint" ? "ring-mint bg-mint/5" : "ring-indigo bg-indigo/5") : "ring-border bg-white hover:ring-indigo/40"
      }`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tone === "mint" ? "bg-mint text-white" : "bg-indigo text-white"}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="mt-4 text-lg font-semibold text-navy">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
    </button>
  );
}

function KindCard({ icon: Icon, title, emoji, desc, active, onClick, disabled, disabledNote }: {
  icon: typeof Home; title: string; emoji: string; desc: string; active: boolean; onClick: () => void;
  disabled?: boolean; disabledNote?: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`text-left rounded-2xl p-5 ring-2 transition-colors ${
        disabled ? "ring-border bg-secondary/40 cursor-not-allowed opacity-60" :
        active ? "ring-indigo bg-indigo/5" : "ring-border bg-white hover:ring-indigo/40"
      }`}>
      <div className="text-2xl">{emoji}</div>
      <div className="mt-3 text-base font-semibold text-navy flex items-center gap-2">
        <Icon className="w-4 h-4 text-indigo" /> {title}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{desc}</div>
      {disabled && disabledNote && <div className="mt-2 text-xs text-destructive">{disabledNote}</div>}
    </button>
  );
}

function Chips<T extends string>({ value, onChange, options }: {
  value: T | ""; onChange: (v: T) => void; options: { v: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.v;
        return (
          <button key={o.v} type="button" onClick={() => onChange(o.v)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium ring-1 ${
              active ? "bg-indigo text-white ring-indigo" : "bg-white text-navy ring-border hover:ring-indigo"
            }`}>{o.label}</button>
        );
      })}
    </div>
  );
}

function CheckChip({ label, checked, onChange }: { label: string; checked: boolean; onChange: (c: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ring-1 ${
        checked ? "bg-mint/10 ring-mint text-mint" : "bg-white ring-border text-navy hover:ring-indigo"
      }`}>
      {checked ? <Check className="w-4 h-4" /> : <span className="w-4 h-4 inline-block" />} {label}
    </button>
  );
}

function YesNo({ label, value, onChange, yes = "Yes", no = "No" }: {
  label: string; value: "" | "yes" | "no"; onChange: (v: "yes" | "no") => void; yes?: string; no?: string;
}) {
  return (
    <Field label={label}>
      <Chips value={value} onChange={(v) => onChange(v as "yes" | "no")}
        options={[{ v: "yes", label: yes }, { v: "no", label: no }]} />
    </Field>
  );
}

function UploadArea({ onFiles, hint, icon: Icon = Upload }: {
  onFiles: (files: FileList | null) => void; hint?: string; icon?: typeof Upload;
}) {
  return (
    <label className="mt-2 flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-border bg-background hover:ring-indigo/50 cursor-pointer p-8 text-center">
      <Icon className="w-7 h-7 text-indigo" />
      <div className="mt-2 text-sm font-medium text-navy">Click to upload</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
}

// ---------------- helpers ----------------

function labelKind(k: PropertyKind | null) {
  if (k === "pg") return "PG";
  if (k === "owners-house") return "Owner's House";
  if (k === "flat") return "Flat";
  return "—";
}

function yn(v: "" | "yes" | "no"): boolean | undefined {
  if (v === "") return undefined;
  return v === "yes";
}

function numOrUndef(v: string): number | undefined {
  if (!v.trim()) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function cleanRoomRow(r: RoomTypeRow): RoomTypeRow {
  const out: RoomTypeRow = {};
  if (r.type) out.type = r.type;
  if (r.occupancy) out.occupancy = r.occupancy;
  if (typeof r.rentPerMonth === "number") out.rentPerMonth = r.rentPerMonth;
  if (typeof r.deposit === "number") out.deposit = r.deposit;
  if (typeof r.countOfRooms === "number") out.countOfRooms = r.countOfRooms;
  if (typeof r.seatsAvailable === "number") out.seatsAvailable = r.seatsAvailable;
  return out;
}

function agreementOrUndef(a: FormState["agreement"]) {
  if (!a.minimumStay && !a.noticePeriod && !a.type && !a.depositRefundTimeline) return undefined;
  return {
    minimumStay: a.minimumStay || undefined,
    noticePeriod: a.noticePeriod || undefined,
    type: a.type || undefined,
    depositRefundTimeline: a.depositRefundTimeline || undefined,
  };
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
