import type { MetadataRoute } from "next";
import { siteUrl, navigation } from "@/content/site";
import { simulators } from "./guides/simulators";
import { practicalGuides } from "@/content/guides-pratiques";
import { photographs } from "./photos/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...navigation.map(({ href }) => href).filter((href) => href.startsWith("/")),
    "/equipement",
    "/partenaires",
    "/voyages/de-toulouse-a-l-italie",
    "/voyages/la-grande-boucle-de-l-ouest",
    "/voyages/chypre-un-voyage-inattendu",
    "/voyages/circuit-3-jours-correze-cledat-suc-au-may",
    ...Object.values(simulators).map(({ href }) => href),
    ...practicalGuides.map(({ href }) => href),
  ]
    .filter((path, index, paths) => paths.indexOf(path) === index)
    .map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly",
      priority: path === "/" ? 1 : 0.7,
      ...(path === "/photos"
        ? { images: photographs.map((photo) => new URL(photo.src, siteUrl).href) }
        : {}),
    }));
}
