/**
 * Partner logos for the homepage "Our partners" band. Files live in public/partners/.
 * width/height are the file's pixel size (for the aspect ratio); `display` is the
 * height in px on desktop, tuned so every logo looks the same visual size
 * (phones use 80% of it).
 */
export type Partner = { id: string; name: string; logo: string; width: number; height: number; display: number };

export const PARTNERS: Partner[] = [
  { id: "mycar", name: "mycar", logo: "/partners/mycar.webp", width: 356, height: 120, display: 42 },
  { id: "myloan", name: "myloan.ca", logo: "/partners/myloan.webp", width: 356, height: 85, display: 34 },
  { id: "trucktown", name: "Trucktown", logo: "/partners/trucktown.webp", width: 498, height: 112, display: 32 },
  { id: "autocorp", name: "Autocorp.ai", logo: "/partners/autocorp.webp", width: 360, height: 61, display: 27 },
  { id: "equifax", name: "Equifax", logo: "/partners/equifax.webp", width: 511, height: 96, display: 28 },
  { id: "transunion", name: "TransUnion", logo: "/partners/transunion.webp", width: 614, height: 160, display: 40 },
];

/** Headline numbers shown beside the logos (supplied by easyAuto). */
export const PARTNER_STATS = { cars: "600+", lenders: "15+" } as const;
