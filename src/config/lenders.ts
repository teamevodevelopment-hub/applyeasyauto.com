import type { Locale } from "@/i18n/config";

/**
 * Lenders shown on the Rates page. Logos live in public/lenders/ (symbol marks,
 * sourced from myloan.ca). Keep this list to lenders you actually work with.
 */
export type Lender = { id: string; logo: string; name: Record<Locale, string> };

const l = (id: string, en: string, fr: string, logo = id): Lender => ({ id, logo: `/lenders/${logo}.webp`, name: { en, fr } });

export const LENDERS: Lender[] = [
  l("autocapital", "AutoCapital Canada", "AutoCapital Canada"),
  l("cibc", "CIBC Auto Finance", "CIBC Financement auto"),
  l("desjardins", "Desjardins Auto Financing", "Desjardins Financement auto"),
  l("eden-park", "Eden Park", "Eden Park"),
  l("ia", "iA Auto Finance", "iA Financement auto"),
  l("iceberg", "Iceberg Finance", "Iceberg Finance"),
  l("national-bank", "National Bank", "Banque Nationale"),
  l("northern-credit-union", "Northern Credit Union", "Northern Credit Union"),
  l("northlake", "Northlake Financial", "Northlake Financial"),
  l("rbc", "RBC Automotive Finance", "RBC Financement automobile"),
  l("rifco", "Rifco National Auto Finance", "Rifco National Auto Finance"),
  l("santander", "Santander Consumer Bank", "Santander Consumer Bank"),
  l("scotiabank", "Scotiabank Auto Finance", "Banque Scotia Financement auto"),
  l("sda", "SDA (Scotia Dealer Advantage)", "SDA (Scotia Dealer Advantage)", "scotiabank"),
  l("td", "TD Auto Finance", "TD Financement auto"),
];
