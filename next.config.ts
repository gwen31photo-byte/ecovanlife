import type { NextConfig } from "next";
import { vanlifeEnabled } from "./src/content/features";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["stripe", "nodemailer"],
  async redirects() {
    return vanlifeEnabled
      ? []
      : [{ source: "/vanlife", destination: "/", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/boutique/merci",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, no-cache, must-revalidate",
          },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default config;
