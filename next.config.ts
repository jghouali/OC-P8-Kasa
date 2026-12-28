import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/** URL de l'API : même variable et même valeur par défaut que dans app/lib/api.ts */
const apiUrl = process.env.API_URL ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: false,
    serverActions: {
      bodySizeLimit: "11mb",
    },
    proxyClientMaxBodySize: "11mb",
  },
  cacheComponents: true,
  partialPrefetching: true,

  // Ne pas annoncer la technologie du site (en-tête X-Powered-By)
  poweredByHeader: false,
  // Métadonnées toujours dans le <head> (pas de streaming en fin de <body>) :
  // Lighthouse et tous les robots les trouvent, au prix d'une réponse qui attend generateMetadata
  htmlLimitedBots: /.*/,

  /** En-têtes de sécurité envoyés avec chaque réponse */
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        // empêche le sniffing de fichier
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Vers un autre site : seulement l'origine, jamais le chemin (ex. /messages/42)
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // Seulement en production : HSTS et anti-iframe gêneraient le dev local
        ...(isProd ? [
          // Interdit l'affichage dans une iframe (clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          // HTTPS obligatoire pendant 2 ans, sous-domaines compris
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ] : []),
      ],
    }];
  },

  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 60, 75],
    // autorise next/image à lire les photos sur l'API locale (127.0.0.1), en dev comme en production
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      new URL("https://s3-eu-west-1.amazonaws.com/course.oc-static.com/projects/front-end-kasa-project/**"),
      new URL(`${apiUrl}/uploads/**`),
    ],
  },
};

export default nextConfig;