import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync, readdirSync, createWriteStream, existsSync } from "node:fs";
import { mkdir, rename, rm, stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { renderStaticPageHead } from "./src/lib/staticPageHead";
import { buildAiKnowledge } from "./src/lib/aiKnowledge";

// Serve repository copies directly; only oversized MP4s need the asset fallback.
function schoolActivityMedia(): Plugin {
  const folder = path.resolve(__dirname, "src/assets/activity-videos");
  const videos = readdirSync(folder).filter(name => name.endsWith(".mp4.asset.json") &&
    !existsSync(path.resolve(__dirname, "public/videos", name.replace(".asset.json", "")))).map(name => {
    const pointer = JSON.parse(readFileSync(path.join(folder, name), "utf8"));
    return { file: name.replace(".asset.json", ""), size: pointer.size as number,
      url: new URL(pointer.url, "https://nethavidhyalayam.lovable.app").href };
  });
  let output = "";
  return {
    name: "school-activity-media",
    configResolved(config) { if (config.command === "build") output = path.resolve(config.root, config.build.outDir, "videos"); },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = (request.url ?? "").split("?")[0];
        const video = videos.find(item => pathname === `/videos/${item.file}`);
        if (!video) return next();
        response.writeHead(307, { Location: video.url, "Cache-Control": "no-store" });
        response.end();
      });
    },
    async closeBundle() {
      if (!output) return;
      await mkdir(output, { recursive: true });
      for (const video of videos) {
        const target = path.join(output, video.file);
        const temporary = `${target}.download`;
        try {
          const response = await fetch(video.url, { signal: AbortSignal.timeout(180000) });
          if (!response.ok || !response.body) throw new Error(`Video download failed: ${video.file}`);
          await pipeline(Readable.fromWeb(response.body as any), createWriteStream(temporary));
          if ((await stat(temporary)).size !== video.size) throw new Error(`Incomplete video: ${video.file}`);
          await rename(temporary, target);
        } catch (error) {
          await rm(temporary, { force: true });
          throw error;
        }
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    schoolActivityMedia(),
    mode === "development" && componentTagger(),
    {
      name: "school-static-page-heads",
      apply: "build",
      enforce: "post",
      generateBundle(_options, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset" || typeof index.source !== "string") return;
        const shell = index.source;
        const sitemap = readFileSync(path.resolve(__dirname, "public/sitemap.xml"), "utf8");
        const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
        index.source = renderStaticPageHead(shell, "/");
        this.emitFile({ type: "asset", fileName: "ai-knowledge.json", source: JSON.stringify(buildAiKnowledge(routes)) });
        for (const route of routes) {
          if (route === "/") continue;
          this.emitFile({ type: "asset", fileName: `${route.replace(/^\/+|\/+$/g, "")}/index.html`, source: renderStaticPageHead(shell, route) });
        }
      },
    } satisfies Plugin,
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "logo.png", "nethaji_logo_print.webp"],
      manifest: {
        name: "Nethaji Vidhyalayam",
        short_name: "Nethaji",
        description: "Nethaji Vidhyalayam — School tools: Spoken English Practice, Worksheet Maker & FeeDesk",
        theme_color: "#1a365d",
        background_color: "#f0fdf4",
        display: "standalone",
        orientation: "any",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        shortcuts: [
          {
            name: "Spoken English Practice",
            short_name: "Speak English",
            description: "AI-powered Spoken English practice for kids",
            url: "/spoken-english",
            icons: [{ src: "/pwa-192x192.png", sizes: "192x192" }],
          },
          {
            name: "Worksheet Maker",
            short_name: "Worksheets",
            description: "Generate Samacheer & Merry Birds worksheets",
            url: "/worksheet-maker",
            icons: [{ src: "/pwa-192x192.png", sizes: "192x192" }],
          },
          {
            name: "FeeDesk",
            short_name: "FeeDesk",
            description: "Offline fee management portal",
            url: "/feedesk",
            icons: [{ src: "/pwa-192x192.png", sizes: "192x192" }],
          },
          {
            name: "Question Paper Creator",
            short_name: "Q.Paper",
            description: "AI-powered question paper generator",
            url: "/question-paper",
            icons: [{ src: "/pwa-192x192.png", sizes: "192x192" }],
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024, // Covers current school photos up to 18MB
        globPatterns: ["**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff,woff2}"],

        // Offline fallback: navigate to /offline.html when no cache available
        navigateFallback: "/offline.html",
        navigateFallbackDenylist: [/^\/~oauth/, /^\/api\//],

        // Additional assets to always pre-cache
        additionalManifestEntries: [
          { url: "/offline.html", revision: "1" },
          { url: "/worksheet-maker", revision: null },
          { url: "/spoken-english", revision: null },
          { url: "/feedesk", revision: null },
          { url: "/question-paper", revision: null },
        ],

        runtimeCaching: [
          {
            // Supabase REST API – NetworkFirst (fresh data when online)
            urlPattern: /^https:\/\/ytqqkadcaihfzichukvw\.supabase\.co\/rest\/v1\/.*/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "supabase-api-cache",
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              networkTimeoutSeconds: 5,
            },
          },
          {
            // ElevenLabs TTS audio – CacheFirst 30 days for offline replay
            urlPattern: /\/functions\/v1\/elevenlabs-tts/i,
            handler: "CacheFirst",
            options: {
              cacheName: "spoken-english-tts-cache",
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            // Worksheet + Spoken English + Question Paper feedback edge functions – NetworkFirst
            urlPattern: /\/functions\/v1\/(generate-worksheet|spoken-english-feedback|generate-question-paper)/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "edge-functions-cache",
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
              networkTimeoutSeconds: 10,
            },
          },
          {
            // AI chat edge function – NetworkFirst with short cache
            urlPattern: /\/functions\/v1\/school-chat/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "school-chat-cache",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 },
              networkTimeoutSeconds: 8,
            },
          },
          {
            // Supabase Auth – NetworkFirst so tokens refresh properly
            urlPattern: /^https:\/\/ytqqkadcaihfzichukvw\.supabase\.co\/auth\/.*/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "supabase-auth-cache",
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 },
            },
          },
          {
            // Google Fonts stylesheet
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-cache" },
          },
          {
            // Google Fonts files
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-files-cache",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            // School photos and images – CacheFirst 7 days
            urlPattern: /\/photos\/.*\.(jpg|jpeg|png|webp)/i,
            handler: "CacheFirst",
            options: {
              cacheName: "school-photos-cache",
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ].filter(Boolean),
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
