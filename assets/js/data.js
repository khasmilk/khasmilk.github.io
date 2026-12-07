/**
 * KHASMILK — Domain Configuration & Mirpurkhas Coverage Data
 * Update `whatsappNumber` once your official business WhatsApp line is active.
 */

export const BRAND_CONFIG = {
  brandName: "KHASMILK",
  city: "Mirpurkhas, Sindh",
  // Replace with your official Pakistan WhatsApp number in international format (no '+' or spaces)
  whatsappNumber: "923403031199",
  supportHours: "Daily, 6:00 AM – 10:00 PM PKT",
};

export const MIRPURKHAS_ZONES = [
  {
    id: "satellite-town",
    name: "Satellite Town (Blocks A–D)",
    routeCode: "MK-01",
    status: "Active Daily Route",
    morningWindow: "6:15 AM – 7:30 AM",
    eveningWindow: "5:30 PM – 6:45 PM",
    notes: "Direct morning dispatch from our Mirpurkhas farm collection route.",
  },
  {
    id: "hirabad",
    name: "Hirabad",
    routeCode: "MK-02",
    status: "Active Daily Route",
    morningWindow: "6:30 AM – 7:45 AM",
    eveningWindow: "5:45 PM – 7:00 PM",
    notes: "Fresh doorstep pour into your clean kitchen vessel every morning.",
  },
  {
    id: "mirwah-road",
    name: "Mirwah Road & Housing Societies",
    routeCode: "MK-03",
    status: "Active Daily Route",
    morningWindow: "6:20 AM – 7:40 AM",
    eveningWindow: "5:30 PM – 6:50 PM",
    notes: "Priority early morning route straight after dawn milking.",
  },
  {
    id: "bagh-e-basheer",
    name: "Bagh-e-Basheer",
    routeCode: "MK-04",
    status: "Active Daily Route",
    morningWindow: "6:45 AM – 8:00 AM",
    eveningWindow: "6:00 PM – 7:15 PM",
    notes: "Daily doorstep delivery in sanitized food-grade stainless-steel cans.",
  },
  {
    id: "umerkot-road",
    name: "Umerkot Road",
    routeCode: "MK-05",
    status: "Active Daily Route",
    morningWindow: "6:30 AM – 8:00 AM",
    eveningWindow: "5:45 PM – 7:15 PM",
    notes: "Covers residential lanes up to Ring Road & adjacent colonies.",
  },
  {
    id: "gharibabad",
    name: "Gharibabad",
    routeCode: "MK-06",
    status: "Active Daily Route",
    morningWindow: "6:50 AM – 8:15 AM",
    eveningWindow: "6:00 PM – 7:30 PM",
    notes: "Fresh morning & evening drops; pause anytime before 9 PM.",
  },
  {
    id: "bhurgari-colony",
    name: "Bhurgari Colony",
    routeCode: "MK-07",
    status: "Active Daily Route",
    morningWindow: "6:40 AM – 8:05 AM",
    eveningWindow: "5:50 PM – 7:10 PM",
    notes: "Covered on our central Mirpurkhas morning delivery loop.",
  },
  {
    id: "other-mirpurkhas",
    name: "Other Mirpurkhas Area (Tando Jan Rd / Gulistan-e-Baldia)",
    routeCode: "MK-EXP",
    status: "Expanding Route — Confirm Pin",
    morningWindow: "7:00 AM – 8:30 AM",
    eveningWindow: "6:15 PM – 7:45 PM",
    notes: "Share your Google Maps pin on WhatsApp and we will confirm morning rider timing.",
  },
];

export const PRODUCTS_CATALOG = {
  milk: {
    id: "milk",
    name: "Pure Farm-Fresh Milk",
    subtitle: "Whole, unskimmed & freshly milked",
    unitLabel: "Litre",
    sizes: ["500 ml", "1 Litre", "2 Litre"],
    defaultSize: "1 Litre",
  },
  yogurt: {
    id: "yogurt",
    name: "Artisanal Set Yogurt / Dahi",
    subtitle: "Slow-cultured, thick creamy top",
    unitLabel: "Pack",
    sizes: ["500 g", "1 kg", "2 kg"],
    defaultSize: "1 kg",
  },
};

export const TIMELINE_STEPS = [
  {
    step: "01",
    time: "4 AM & 4 PM",
    title: "Twice-Daily Milking",
    summary:
      "Clean, low-stress parlor milking from vaccinated, green-fodder-fed cattle across vetted partner farms on the outskirts of Mirpurkhas.",
    metric: "Fresh Twice-Daily Harvest",
  },
  {
    step: "02",
    time: "Instant Check",
    title: "Lactometer & Purity Check",
    summary:
      "Every batch passes digital lactometer, butterfat %, SNF, and adulteration testing right at the farm—guaranteeing zero added water or preservatives.",
    metric: "Lab-Verified Pure",
  },
  {
    step: "03",
    time: "Zero Storage",
    title: "Sanitized Steel Can Dispatch",
    summary:
      "Transferred straight into steam-cleaned, food-grade stainless-steel dairy cans—zero storage tanks and zero middlemen.",
    metric: "Food-Grade Steel",
  },
  {
    step: "04",
    time: "AM & PM Drops",
    title: "Direct Doorstep Pour",
    summary:
      "Delivered straight to Satellite Town, Hirabad, Mirwah Road, Bagh-e-Basheer, and Mirpurkhas homes in both morning and evening slots.",
    metric: "Morning & Evening Routes",
  },
];
