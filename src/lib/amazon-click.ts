export const AMAZON_CLICK_EVENT = "amazon-click";

const ASIN_PATH =
  /\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[/?]|$)/i;

export type AmazonClickPayload = {
  page: string;
  product: string;
};

export function isAmazonHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  return host === "amazon.fr" || host.endsWith(".amazon.fr");
}

export function slugifyProductId(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function amazonProductId(
  href: string,
  explicitId?: string | null,
): string | null {
  const labeled = explicitId?.trim();
  if (labeled) return labeled;

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }

  if (!isAmazonHostname(url.hostname)) return null;

  const asin = url.pathname.match(ASIN_PATH)?.[1];
  if (asin) return asin.toUpperCase();

  const query = url.searchParams.get("k")?.trim();
  if (query) {
    const slug = slugifyProductId(query);
    if (slug) return `search:${slug}`;
  }

  return "amazon";
}

export function amazonClickPayload(
  pathname: string,
  href: string,
  explicitId?: string | null,
): AmazonClickPayload | null {
  const product = amazonProductId(href, explicitId);
  if (!product) return null;

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (!isAmazonHostname(url.hostname)) return null;

  const page = pathname.split("?")[0]?.split("#")[0] || "/";
  return { page, product };
}

type UmamiTracker = {
  track?: (event: string, data?: Record<string, string>) => unknown;
};

export function trackAmazonClick(
  payload: AmazonClickPayload,
  umami: UmamiTracker | undefined = typeof window === "undefined"
    ? undefined
    : window.umami,
): void {
  try {
    umami?.track?.(AMAZON_CLICK_EVENT, payload);
  } catch {
    // Umami absent, bloqué ou en erreur : ne rien faire.
  }
}

export function payloadFromAnchor(
  anchor: Pick<HTMLAnchorElement, "href" | "getAttribute">,
  pathname: string,
): AmazonClickPayload | null {
  return amazonClickPayload(
    pathname,
    anchor.href,
    anchor.getAttribute("data-product"),
  );
}
