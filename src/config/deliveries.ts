/**
 * Real deliveries shown on the homepage. Photos come from easyAuto's own
 * Instagram posts (source list: EasyAuto-Deliveries/deliveries.csv); vehicle
 * names are taken from each post's caption. Files live in public/deliveries/
 * as {id}-480.webp, {id}-720.webp and {id}-960.webp.
 *
 * Order matters: the first 12 show first on desktop, then "Show more" adds
 * DELIVERIES_STEP at a time. Keep neighbours varied (body type, colour, season).
 *
 * CONFIRM before launch: the CSV marks website reuse as "unconfirmed" for every
 * photo. Make sure the customers pictured agreed to appear on the website.
 */
export type Delivery = {
  id: string; // Instagram post ID, also the file name
  year: number;
  vehicle: string; // make and model, without the year
  width: number; // original photo size, for the aspect ratio
  height: number;
  focus?: string; // CSS object-position when the subject isn't centred
};

const d = (id: string, year: number, vehicle: string, width: number, height: number, focus?: string): Delivery => ({ id, year, vehicle, width, height, focus });

export const DELIVERIES: Delivery[] = [
  d("DXk78v3jFrO", 2020, "Nissan Qashqai", 1080, 1440),
  d("DZZCVpollsN", 2023, "GMC Sierra Denali", 1440, 1440),
  d("DXqEAQUlpkW", 2021, "Lexus IS 300", 1152, 1440),
  d("DXk2LHKjDN4", 2024, "Ford Escape", 1080, 1440),
  d("DZ36XXilgjk", 2024, "BMW 330e PHEV", 1152, 1440),
  d("DXk2s4IjJ4C", 2017, "Jeep Cherokee", 1087, 1440),
  d("DYqmdVHFvY7", 2018, "Volvo XC90", 1080, 1350),
  d("DXk3CQ9DBV1", 2020, "Hyundai Kona", 1080, 1440),
  d("DZRCfhWFqhx", 2022, "Audi Q3", 1152, 1440),
  d("DXk4Do7DIcp", 2021, "Ram 1500 Classic", 1080, 1440),
  d("DXk00YNDLB6", 2019, "Honda Civic", 1080, 1440),
  d("DZ36d10FgoK", 2022, "Subaru Legacy Touring", 1152, 1440, "40% 60%"),
  d("Dc9pcrJOwrb", 2026, "Toyota Corolla", 1440, 1440),
  d("DZ35v3hljFE", 2023, "Nissan Rogue Platinum", 1080, 1080),
  d("DXk1XxrDKuk", 2024, "GMC Sierra 1500", 1440, 1440),
  d("DY7v0-OFCT9", 2019, "Audi Q5", 1152, 1440),
  d("DZ3507AFuLc", 2026, "Toyota Camry XSE Hybrid", 1080, 1350),
  d("DXk21kQDLCr", 2022, "GMC Terrain SLE", 1080, 1440),
  d("DYlMvVCliQQ", 2024, "Mercedes-Benz GLB 250", 1152, 1440),
  d("DZRND32Funj", 2024, "Ford Bronco", 1080, 1350),
  d("DYqF75OFpsI", 2023, "Mercedes-Benz GLA 250", 1152, 1440),
  d("DXk0tqyjPwP", 2023, "GMC Terrain Denali", 1080, 1440),
  d("DZobQcKlvBY", 2024, "Honda Civic EX", 1152, 1440),
  d("DXk0OP5DJWn", 2022, "Hyundai Elantra Preferred", 1080, 1440),
  d("DZ355vQlki6", 2024, "Mitsubishi Outlander PHEV", 896, 1080),
  d("DY88PBNlP-z", 2019, "Acura TLX", 1152, 1440),
  d("DXk4tZEDPdd", 2023, "Toyota RAV4 XLE Hybrid", 1080, 1440),
  d("DXk1vCPjPed", 2024, "Mitsubishi Outlander", 1080, 1440),
  d("DZRNYJrFhnL", 2017, "Lexus IS 300", 1080, 1350),
  d("DYPOUaokrCq", 2021, "Lexus NX 300", 1152, 1440),
  d("Dc9piqbOzRn", 2024, "Honda Civic Sport", 1440, 1440),
  d("DXk2wfsDLj4", 2023, "Nissan Rogue", 1080, 1440),
  d("DY7vu4jFMyX", 2024, "Kia Seltos EX", 1152, 1440),
  d("DXk0Ws_DMxW", 2019, "Hyundai Sonata Limited", 1080, 1440),
  d("DXk3LCpDLz4", 2020, "Toyota Highlander", 1080, 1440),
  d("DZRF0tTFtvg", 2024, "Volkswagen Taos", 1152, 1440),
  d("DYlNMVlllUw", 2025, "Hyundai Tucson", 1152, 1440),
  d("DYlM1IvFrMq", 2024, "Nissan Kicks SV", 1152, 1440),
  d("DZobJuSljZi", 2026, "Honda Civic Sport Hybrid", 896, 1080),
  d("DXqD6AWligW", 2023, "Nissan Rogue", 1152, 1440),
  d("DZ35opqEpiD", 2026, "Honda Civic Touring", 1080, 1080),
  d("DXk4ja5jKrq", 2024, "Audi Q3", 1080, 1440),
  d("DYlQB8tlstI", 2023, "Honda Civic Touring", 1080, 1350),
  d("DZ36NewlrJ-", 2023, "Toyota Corolla SE", 1152, 1440),
];

export const DELIVERIES_STEP = 12;

export const INSTAGRAM_URL = "https://www.instagram.com/easyauto.ca/";
export const postUrl = (id: string) => `https://www.instagram.com/easyauto.ca/p/${id}/`;

/** "2023 GMC Sierra Denali" in English, "GMC Sierra Denali 2023" in French. */
export const vehicleName = (x: Delivery, locale: "en" | "fr") => (locale === "fr" ? `${x.vehicle} ${x.year}` : `${x.year} ${x.vehicle}`);
