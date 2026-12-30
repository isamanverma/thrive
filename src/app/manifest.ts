import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Thrive — Meal and workout planner",
    short_name: "Thrive",
    description:
      "Log meals in a sentence, track calories and macros, and plan your week of meals and workouts in one place.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#FFF8EE",
    theme_color: "#FFFFFF",
    categories: ["health", "food", "fitness", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
