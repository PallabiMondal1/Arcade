import type { MetadataRoute } from "next";

const SITE_URL = "https://my-arcade.arcadespark.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
    },
    {
      url: `${SITE_URL}/play/dodger`,
    },
    {
      url: `${SITE_URL}/play/snake`,
    },
  ];
}
