import { AMAZON_TAG } from "@/content/amazon";

type AmazonLinkProps =
  | { asin: string; query?: never; label: string }
  | { query: string; asin?: never; label: string };

export function AmazonLink({ asin, query, label }: AmazonLinkProps) {
  const href = asin
    ? `https://www.amazon.fr/dp/${encodeURIComponent(asin)}?tag=${encodeURIComponent(AMAZON_TAG)}`
    : `https://www.amazon.fr/s?${new URLSearchParams({
        k: query ?? "",
        tag: AMAZON_TAG,
      }).toString()}`;

  return (
    <a href={href} rel="sponsored nofollow noopener" target="_blank">
      {label}
    </a>
  );
}
