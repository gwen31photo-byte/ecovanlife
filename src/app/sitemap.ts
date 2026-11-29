import type { MetadataRoute } from "next";
import { siteUrl, navigation, adventures } from "@/content/site";
import { shopProducts } from "@/content/ebooks";
import { simulators } from "./guides/simulators";
import { photographs } from "./photos/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...navigation.map((n) => n.href),
    ...shopProducts.map((product) => `/boutique/${product.slug}`),
    ...adventures
      .filter((a) => !["dolomites", "cote-sauvage", "norvege"].includes(a.slug))
      .map((a) => `/voyages/${a.slug}`),
    "/voyages/de-toulouse-a-l-italie",
    "/voyages/la-grande-boucle-de-l-ouest",
    "/voyages/chypre-un-voyage-inattendu",
    ...Object.values(simulators).map(({ href }) => href),
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
    ...(path === "/photos"
      ? { images: photographs.map((photo) => new URL(photo.src, siteUrl).href) }
      : {}),
  }));
}
