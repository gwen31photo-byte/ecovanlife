const DEFAULT_SUPPORT_EMAIL = "contact@ecovanlife.fr";

const PLACEHOLDER_PATTERNS = [
  "replace_me",
  "replace_with",
  "changeme",
  "your_",
  "example",
  "xxx",
];

export function isPlaceholderSecret(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return true;
  return PLACEHOLDER_PATTERNS.some((pattern) => normalized.includes(pattern));
}

export function getSupportEmail(): string {
  return process.env.SHOP_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
}

export type LegalVendorInfo = {
  vendorName: string;
  siret: string | null;
  address: string | null;
};

/**
 * Permet de renseigner les informations légales du site (SIRET, adresse)
 * par variables d’environnement dès leur réception, sans jamais rien inventer.
 */
export function getLegalVendorInfo(): LegalVendorInfo {
  const clean = (value?: string) => {
    const trimmed = value?.trim();
    return trimmed && !isPlaceholderSecret(trimmed) ? trimmed : null;
  };
  return {
    vendorName: clean(process.env.SHOP_VENDOR_NAME) ?? "EcoVanLife",
    siret: clean(process.env.SHOP_SIRET),
    address: clean(process.env.SHOP_VENDOR_ADDRESS),
  };
}
