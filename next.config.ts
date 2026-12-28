import type { NextConfig } from "next";
import { shopProducts, shopUrl } from "./src/content/ebooks";
import { vanlifeEnabled } from "./src/content/features";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/budget-vanlife", destination: "/guides/budget-vanlife", permanent: true },
      { source: "/boutique", destination: shopUrl, permanent: true },
      ...shopProducts.map(({ slug, href }) => ({
        source: `/boutique/${slug}`,
        destination: href,
        permanent: true,
      })),
      ...(vanlifeEnabled
        ? []
        : [{ source: "/vanlife", destination: "/", permanent: false }]),
    ];
  },
};

export default config;
