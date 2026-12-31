import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon-192.svg", "icons/icon-512.svg", "icons/icon-180.png"],
      manifest: {
        name: "Songster",
        short_name: "Songster",
        description: "A party game for one phone. Hear a song, guess when it came out.",
        theme_color: "#ffc933",
        background_color: "#ffc933",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        id: "/",
        start_url: "/#/play",
        icons: [
          {
            src: "/icons/icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any maskable"
          },
          {
            src: "/icons/icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.spotify\.com\/.*/i,
            handler: "NetworkOnly",
            options: { cacheName: "spotify-api-network-only" }
          },
          {
            urlPattern: /^https:\/\/sdk\.scdn\.co\/.*/i,
            handler: "NetworkOnly",
            options: { cacheName: "spotify-sdk-network-only" }
          }
        ]
      }
    })
  ]
});
