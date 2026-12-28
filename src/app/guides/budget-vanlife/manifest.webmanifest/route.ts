import { NextResponse } from "next/server";

const manifest = {
  id: "/guides/budget-vanlife",
  name: "Budget vanlife — EcoVanLife",
  short_name: "Budget van",
  description:
    "Combien coûte vraiment votre vanlife ? Ordres de grandeur sourcés, hors ligne.",
  lang: "fr",
  dir: "ltr",
  start_url: "/guides/budget-vanlife?source=pwa",
  scope: "/guides/budget-vanlife",
  display: "standalone",
  orientation: "portrait",
  background_color: "#f7f6f2",
  theme_color: "#263c32",
  categories: ["travel", "finance", "lifestyle"],
  icons: [
    {
      src: "/images/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/images/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/images/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "maskable",
    },
    {
      src: "/images/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
};

export function GET() {
  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
