import { AMAZON_TAG } from "@/content/amazon";

export function AmazonLink({
  query,
  label,
}: {
  query: string;
  label: string;
}) {
  const href = `https://www.amazon.fr/s?${new URLSearchParams({
    k: query,
    tag: AMAZON_TAG,
  }).toString()}`;

  return (
    <a href={href} rel="sponsored nofollow noopener" target="_blank">
      {label}
    </a>
  );
}
