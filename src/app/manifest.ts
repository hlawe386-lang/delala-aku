import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Delala — Axum Labor & Job Brokerage",
    short_name: "Delala",
    description:
      "Connect workers with employers in Axum. Find jobs, hire talent, sign secure contracts and get paid.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0e4532",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
