import type { MetadataRoute } from "next";

import { SITE_DESCRIPTION_EN, SITE_NAME, THEME_COLOR } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Global Population Growth Dashboard`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION_EN,
    start_url: "/",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
